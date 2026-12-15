# Informe de la práctica de la semana 2

Autor o integrantes: David Nicolas Alban Angulo
Fecha: 14 de diciembre de 2026
Versión de Node.js: 24.24.0 (el proyecto exige Node 24; ver `.nvmrc`)
Identificador de entrega o commit: ver `git log -1` (commit "Semana 2: completar las siete tareas y evidencias")

## Arquitectura y alcance

**Participantes:** productor, cooperativa, transportista y exportador autorizan despachos; el consorcio aprueba despliegues. **Componentes:** (1) funciones JavaScript de análisis de riesgo, autorización RPC y validación de dependencias (`src/actividad.mjs`); (2) pasarela HTTP local frente a una EVM Hardhat en memoria (`src/pasarela.mjs`); (3) contratos `ReglasOperativas` (biblioteca), `RegistroV1`/`RegistroV2` (UUPS) y `ProxyRegistro` (ERC1967).

**Límites de confianza.** La EVM local es un único proceso: demuestra lógica de contrato, permisos, gas y estado, pero **no** consenso, independencia de operadores ni finalidad pública. Los escenarios de red (`elevado`, `mitigado`) y la entrada externa (`pruebaValida`, `fuentes`) son **datos preparados**: sirven para aplicar criterios, no prueban que ocurra o no un ataque. El servicio RPC inseguro del inventario nunca se inicia; solo se compara con la configuración objetivo.

**Semana 1 vs. semana 2.** Se conserva la idea de trazabilidad (cada operación emite `OperacionRegistrada` con referencia, emisor, cantidad, total y día). Esta entrega añade controles *alrededor* y *dentro* del registro: autenticación y límites en la interfaz, validación de dependencias, roles y pausa, límites unitario/diario/global y actualización con conservación de estado.

## Aplicación de las siete tareas

| Tarea | Requisito | Implementación | Comprobaciones relacionadas |
|---|---|---|---|
| 1 | Riesgos por recurso, identidad, pares y confirmación | `analizarRiesgos`: agrupa el peso por operador con un `Map` *antes* de calcular la proporción; `POW_MAYORITARIO` solo si `modelo === 'PoW'`, total > 0 y `máximo × 2 > total` (estrictamente > 50 %, sin divisiones ni decimales); `IDENTIDADES_CONCENTRADAS` si hay >1 validador y un único operador; `PARES_SIN_DIVERSIDAD` si hay <2 proveedores; `CONFIRMACION_INSUFICIENTE` si observadas < requeridas. Devuelve los códigos en orden alfabético. | R01 a R04 |
| 2 | Credencial, origen y métodos | `autorizarRPC`: orden fijo credencial (401) → origen (403) → método (403). La credencial se compara con `timingSafeEqual` tras verificar igualdad de longitud. El origen nunca sustituye a la credencial. | P01 a P04 y H01 a H04 |
| 3 | Dependencias y vigencia | `validarDependencia`: exige `redOrigen` igual, `pruebaValida === true` estricto, `nonce` entero seguro `> ultimoNonce`, `edadSegundos` entero seguro en `[0, maxEdad]` (inclusive) y ≥ 2 fuentes distintas, todas en la lista permitida. Devuelve booleano y no persiste el nonce. | D01 a D06 |
| 4 | Validación elemental de operaciones | `ReglasOperativas.validarOperacion`: referencia ≠ `bytes32(0)` → cantidad > 0 → cantidad ≤ límite (errores `ReferenciaVacia`, `CantidadCero`, `LimiteUnitarioExcedido`). Es `internal pure`: no puede tocar estado. | C04 a C07 |
| 5 | Registro, unicidad, límite diario y eventos | `registrar` conserva `onlyRole(OPERADOR) whenNotPaused`. Orden: biblioteca → referencia repetida → día (`block.timestamp / 1 days`) y límite diario → `_comprobarLimiteExtra` → *después* escribe referencia, total y acumulado diario → emite evento. Todas las comprobaciones preceden a las escrituras. | C01 a C13 |
| 6 | Actualización con rol y pausa | `_authorizeUpgrade`: `_checkRole(ACTUALIZADOR)` y después `_requirePaused()`. Se verifica el rol primero para que una cuenta externa reciba el rechazo de permisos y no el de pausa. | U02 a U04 |
| 7 | Límite global y configuración segura | `_comprobarLimiteExtra` en V2: `limiteGlobal == 0` → `ConfiguracionV2Pendiente` (falla cerrado antes de configurar); `totalProcesado + cantidad > limiteGlobal` → `LimiteGlobalExcedido`. `limiteGlobal` se añade al final (slot 5). | U05 a U09 |

## Registro de decisiones

| Decisión | Alternativa | Justificación | Riesgo o limitación |
|---|---|---|---|
| Indicadores de red y confirmaciones | Contar cuentas/nodos; usar un único umbral para todas las redes | Se agrupa por operador porque cuentas e identidades no son independientes (en `elevado`, A suma 30+25 = 55 de 100 pese a figurar en dos entradas; en `mitigado`, el máximo es 40 %). El umbral PoW se limita a `modelo === 'PoW'` (R03) y la mitad exacta no se marca (R04). | Los indicadores son heurísticos sobre datos declarados. Una lista vacía (R02) solo significa "ningún indicador preparado se activó", no seguridad. En PoS o redes permisionadas el recurso escaso es otro (stake, admisión). |
| Métodos permitidos y autenticación RPC | Lista de bloqueo de métodos peligrosos; solo filtrar por origen/IP; token compartido sin límites | Lista **blanca** de métodos de lectura (el inventario recibido mezclaba lectura, administración y escritura). Credencial = *quién llama*; origen = *desde dónde* (útil contra uso desde páginas no previstas, pero falsificable fuera de un navegador); método = *qué puede hacer*. Además cuerpo ≤ 2.048 B y límite de solicitudes por sesión (consumo). | Sin TLS, identidad empresarial ni rate-limit distribuido; un token estático es una credencial compartida y debe rotarse. |
| Verificación y conservación de datos externos | Aceptar la salida del puente/oráculo sin comprobar; una sola fuente | Se rechaza dominio distinto, dato vencido, nonce no creciente y fuentes repetidas, desconocidas o únicas, porque cada una abre un vector distinto (repetición, reutilización entre redes, datos obsoletos, fuente única comprometida). | `pruebaValida` es un booleano preparado; nombres de fuente distintos no prueban independencia; el nonce no se persiste en el ejemplo. Ver reflexión 4. |
| Roles y responsabilidad administrativa | Una cuenta `owner` única; rol de operador con permiso de pausa | Cuatro roles en cuentas distintas (el inicializador lo exige): operador registra, seguridad pausa/reanuda, actualizador cambia implementación, administrador gestiona roles y configura V2. Quien registra no puede frenar el sistema ni actualizarlo (C03, C12, U02). | El administrador puede otorgarse cualquier rol: es una **concentración de poder** que el ejemplo no mitiga (sin multifirma ni timelock). |
| Límites por operación, día y acumulado global | Solo límite unitario; ventana móvil de 24 h | Tres límites con fronteras inclusivas (800 / 1.400 por día UTC / 2.000 global), verificadas en el valor exacto y en la unidad siguiente (C07, C10, U08). El día UTC es simple y auditable. | El día UTC permite concentrar el máximo diario justo antes y después de medianoche (ventana móvil no implementada). `block.timestamp` lo fija el productor del bloque dentro de márgenes. |
| Procedimiento de actualización | Proxy transparente; redesplegar y migrar datos; actualizar sin pausa | UUPS: la lógica de autorización vive en la implementación (`_authorizeUpgrade`) y la dirección y el estado permanecen en el proxy. Se exige pausa previa para que no se registre nada mientras V2 aún no está configurada, y V2 falla cerrado hasta `initializeV2`. | Un error en `_authorizeUpgrade` de la *nueva* implementación podría bloquear o abrir futuras actualizaciones. La comparación de layout cubre solo las variables del caso. |

## Evidencias

Los cuatro archivos de `evidencias/` provienen de **una misma ejecución** de `node scripts/ejecutar.mjs` (40/40 comprobaciones); además `node --test test/*.test.mjs` da 48/48. Direcciones y hashes cambian en cada ejecución; las cantidades, estados y status son deterministas. No hay claves privadas, frases semilla ni tokens en los archivos (las cuentas son efímeras y no se imprimen).

| Requisito | Comando o prueba | Esperado | Obtenido | Archivo y lectura del resultado |
|---|---|---|---|---|
| Consulta y transacción | C01, C02, H04 | La transacción cambia storage y emite evento; `view`/`eth_call` no genera bloque ni escribe | C01: status 1, gas 105.537, 1 evento `OperacionRegistrada`. C02: sin bloque nuevo ni cambio de storage | `resultados.json` (C01, C02); `recibos.json` "registro V1 primera": bloque 4, 1 log |
| Reversión con gas y sin logs | C09, recibo "rechazo del exceso diario" | Status 0, gas > 0, 0 logs, sin cambios en total ni referencia | Status 0, **gas 40.422**, `logs: []`; el total sigue en 1.300 y la referencia no queda marcada | `recibos.json` (bloque 6); `demostracion.json` → `antesActualizacion.total = 1300` |
| Acceso sin rol y pausa | C03, C11, C12, U02 | Rechazo de cuenta externa; el operador no puede registrar en pausa ni pausar | C03: status 0, gas 29.459, 0 logs. Pausa efectiva (recibo "pausa", evento `Paused`) | `resultados.json`; `recibos.json` bloque 7 |
| Fronteras unitarias y diarias | C04 a C07, C10 | 0, vacía y 801 rechazadas; 800 aceptada; 1.400/día exacto aceptado y +1 rechazado | OK | `resultados.json` |
| RPC autorizado y rechazado | P01 a P04, H01 a H03 | Con credencial+origen+método válidos → 200; token malo → 401; origen/método no permitidos → 403; excedido el límite de sesión → rechazo | OK | `resultados.json` (grupos `rpc`) |
| Dependencia no admitida | D03 a D06 | Dominio, nonce repetido, dato vencido y fuentes inválidas → `false` | OK | `resultados.json` (grupo `dependencias`) |
| Preservación del storage y roles | U01, U03, `demostracion.json` | Mismo proxy, mismo código del proxy, mismo total/límites/roles; solo cambia el slot de implementación | Proxy `0x0597…2E76` antes y después; slot de implementación `0x…2d4a…10a4` → `0x…f29b…a326`; slots 0–4 idénticos (total 0x514 = 1.300, 0x320 = 800, 0x578 = 1.400); slot 5 pasa de 0 a 0x7d0 = 2.000 | `demostracion.json` (`antesActualizacion`, `despuesActualizacion`); `almacenamiento.json` (`compatible: true`) |
| Frontera global exacta | U06 a U08, recibos finales | 800 rechazado (2.100 > 2.000); 600 aceptado (1.900); +100 llega a 2.000; +1 rechazado | Recibos: rechazo (status 0, gas 44.877), aceptado (90.891), frontera (73.779), rechazo posterior (status 0, gas 44.865). Total final 2.000 | `recibos.json` (bloques 12 a 15); `demostracion.json` → `final.total = 2000` |

**Interpretación.** (a) Un mensaje de consola no prueba una regla: la prueba es el par *recibo (status, gas, logs) + estado antes/después*. (b) La transacción revertida cuesta gas (≈ 40–45 mil) pero no deja logs ni escrituras; un rechazo por falta de rol cuesta menos (≈ 29 mil) porque falla antes de ejecutar la lógica. (c) La simulación previa (`eth_call`) identifica el motivo del error sin gastar gas ni producir bloque; la transacción enviada con gas explícito es la que genera el recibo de fallo. (d) Conservar la dirección del proxy no equivale a conservar el estado: lo segundo depende de que el *layout* de V2 respete el de V1 (slots 0–4 idénticos) y de que los roles, referencias y acumulados sigan siendo legibles tras el cambio.

**Una prueba positiva y una negativa por capa** (rúbrica):

| Capa | Positiva | Negativa | Qué respalda |
|---|---|---|---|
| Red / confianza | R02 (distribuido → `[]`) | R01 (concentrado → 4 indicadores) | Agrupar por operador distingue los dos escenarios |
| RPC | P01 / H01 (consulta autorizada y `chainId` real) | P02, P03, P04 (401/403) | Credencial, origen y método son controles independientes |
| Dependencias | D01 | D03 a D06 | Cada condición de la política rechaza un vector distinto |
| Contrato V1 | C07 (800 exacto) y C10 (1.400 exacto) | C04, C05, C08, C09 | Las reglas se aplican antes de escribir y revierten por completo |
| Actualización | U03 (estado conservado) | U02 (sin rol o sin pausa) | Solo el actualizador, y solo en pausa, cambia la implementación |
| V2 / regresión | U08 (2.000 exacto) | U05 (V2 sin configurar) y rechazo de la unidad 2.001 | El límite global falla cerrado y no elimina controles previos (U09) |

## Procedimiento de cambio

| Paso | Responsable | Acción y evidencia requerida |
|---|---|---|
| 1. Propuesta | Equipo de desarrollo | Describe V2, el motivo y el diff. Adjunta `npm ci --ignore-scripts`, diagnóstico y resultado de pruebas. |
| 2. Revisión | Seguridad (revisor distinto del autor) | Revisa código y dependencias fijadas; compara el layout (`almacenamiento.json` → `compatible: true`) y verifica que se añade al final. |
| 3. Aprobación | Comité del consorcio | Aprueba por escrito con las evidencias de 40/40 y 48/48. Sin aprobación, no se avanza. |
| 4. Pausa | Seguridad | Ejecuta `pausar()`. Se verifica `pausado = true` y que `registrar` revierte. |
| 5. Actualización | Actualizador | Ejecuta `upgradeToAndCall`. Se comprueba el slot de implementación nuevo y el mismo proxy. |
| 6. Configuración | Administrador | `initializeV2(2000)` durante la pausa (requiere `global ≥ totalProcesado`). |
| 7. Verificación | Seguridad + revisor | Compara total, límites, roles y referencias antes/después; ejecuta regresión (C, U). |
| 8. Reanudación | Seguridad | `reanudar()` solo si el paso 7 es correcto. |

**Detener el procedimiento o mantener la pausa si:** el layout no es compatible; cambia el slot o valor de cualquier variable anterior; `initializeV2` revierte o `limiteGlobal` < total; falla cualquier regresión de roles/unicidad/límites; alguien distinto al actualizador logra autorizar el cambio; o no hay aprobación documentada.

**Sustitución posterior (rollback).** Volver a una implementación anterior **no es automáticamente seguro**: V2 ya escribió `limiteGlobal` en el slot 5, que V1 ignora (y por tanto dejaría de aplicarse el límite global); además, una versión anterior debería seguir siendo compatible con `_authorizeUpgrade` y con el estado acumulado tras V2. Debe tratarse como un nuevo cambio, con las mismas revisiones, comparación de layout y pausa.

## Reflexión crítica

1. **PoW y número de cuentas.** El indicador mide concentración del *recurso escaso* (cómputo). Contar cuentas ignora que una sola entidad controla muchas; en PoS el recurso es la participación y en redes permisionadas, la admisión. Trasladar el 50 % sin cambiar de modelo da conclusiones falsas (R03).
2. **Sybil, eclipse y reorganizaciones.** Sybil se favorece cuando crear identidades es barato y hay un solo operador tras varias (`IDENTIDADES_CONCENTRADAS`). El eclipse se favorece si los pares dependen de un mismo proveedor (`PARES_SIN_DIVERSIDAD`): la aplicación vería solo una versión de la red. Decidir con pocas confirmaciones expone a una reorganización que cambie la historia (`CONFIRMACION_INSUFICIENTE`). Los datos preparados muestran *condiciones*, no que haya ocurrido un ataque.
3. **Credencial vs. origen.** La credencial identifica a quien llama; el origen restringe desde qué sitio web se invoca desde un navegador, pero un cliente que no es navegador puede falsificar cabeceras. Validar solo el origen deja el servicio abierto (el origen no sustituye la credencial).
4. **`pruebaValida` y nombres de fuente.** Es un booleano que alguien ya calculó: no hay verificación criptográfica en el ejemplo. Dos nombres distintos pueden depender del mismo proveedor. En un sistema real, un verificador independiente (cliente ligero o contrato verificador) produciría y comprobaría la prueba; el último nonce válido se guardaría en el estado del contrato (o de un servicio con persistencia) dentro de la misma transacción que consume el mensaje; y el contrato solo debería aceptar la operación si esa verificación está vinculada a la ejecución autorizada (mensaje firmado por un firmante con rol, con límites on-chain que acoten el daño aunque la dependencia se comprometa).
5. **`view` vs. transacción revertida.** Una consulta `view` se ejecuta localmente, no entra en un bloque ni consume gas del usuario. Una transacción enviada que revierte *sí* se incluye, consume gas y genera recibo con status 0, pero no conserva escrituras ni logs (ver bloque 6: gas 40.422, 0 logs).
6. **Qué conservar al actualizar.** La dirección es lo mínimo: también hay que preservar el layout (orden/tipo/offset de variables), los roles, las referencias usadas, los acumulados y los límites, y comprobar que los controles previos siguen activos.
7. **Poder del administrador.** Puede otorgar roles (incluso a sí mismo) y configurar V2: un administrador comprometido o malintencionado puede eludir la separación. Una multifirma exige varias aprobaciones; un timelock agrega una demora visible para detectar y reaccionar antes de que el cambio surta efecto.
8. **48 pruebas ≠ auditoría.** Las pruebas cubren los casos previstos, en una EVM local y con datos preparados. No cubren consenso real, claves, fuzzing/invariantes, comparación completa de layouts (incluidos los espacios de nombres de las bibliotecas) ni la gobernanza de una plataforma.

## Recomendación y mejoras

**Decisión: continuar como piloto con ajustes** (no como operación empresarial). Los controles técnicos demostrados funcionan en la EVM local: permisos, pausa, unicidad, tres límites con fronteras exactas, conservación de estado en la actualización y regresión en V2. Faltan garantías organizacionales y de infraestructura: identidades verificadas, referencias externas confiables, gobierno plural y despliegue distribuido real.

| # | Mejora | Evidencia que la motiva | Responsable | Riesgo que reduce |
|---|---|---|---|---|
| 1 | Sustituir el rol de administrador único por una **multifirma (p. ej. 3 de 5) con timelock** para gestionar roles, `initializeV2` y la autorización de actualizaciones | Roles separados (C03, C12, U02) pero el administrador conserva capacidad total sobre roles; el cambio de V1 a V2 depende de cuatro cuentas de desarrollo | Comité del consorcio (aprobación) y Seguridad (verificación) | Abuso o compromiso de una sola clave administrativa |
| 2 | Ingresar datos externos mediante **verificación on-chain/independiente con nonce persistido y ≥ 2 fuentes de operadores distintos**, y **ampliar la infraestructura a nodos de organizaciones diferentes** | D01–D06 valida política, pero `pruebaValida` es preparado, el nonce no se guarda y R01/R02 muestran que la independencia declarada no se comprueba | Equipo de desarrollo (integración) y Seguridad (revisión), con operadores de nodos de cada organización | Dependencia comprometida, repetición de mensajes, eclipse y concentración de operadores |

Mejora adicional sugerida (no requerida): ventana móvil de 24 h para el límite diario, ya que el día UTC permite concentrar cantidad en torno a la medianoche.
