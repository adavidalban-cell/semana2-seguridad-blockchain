# Informe de la práctica de la semana 2

Autor o integrantes:
Fecha:
Versión de Node.js:
Identificador de entrega o commit:

## Arquitectura y alcance

Describa participantes, componentes y límites de confianza. Distinga la EVM local de los escenarios preparados de red y dependencias. Explique qué se conserva de la semana 1 y qué controles incorpora esta entrega.

## Aplicación de las siete tareas

| Tarea | Requisito | Implementación | Comprobaciones relacionadas |
|---|---|---|---|
| 1 | Riesgos por recurso, identidad, pares y confirmación | | R01 a R04 |
| 2 | Credencial, origen y métodos | | P01 a P04 y H01 a H04 |
| 3 | Dependencias y vigencia | | D01 a D06 |
| 4 | Validación elemental de operaciones | | C04 a C07 |
| 5 | Registro, unicidad, límite diario y eventos | | C01 a C13 |
| 6 | Actualización con rol y pausa | | U02 a U04 |
| 7 | Límite global y configuración segura | | U05 a U09 |

## Registro de decisiones

| Decisión | Alternativa | Justificación | Riesgo o limitación |
|---|---|---|---|
| Indicadores de red y confirmaciones | | | |
| Métodos permitidos y autenticación RPC | | | |
| Verificación y conservación de datos externos | | | |
| Roles y responsabilidad administrativa | | | |
| Límites por operación, día y acumulado global | | | |
| Procedimiento de actualización | | | |

## Evidencias

| Requisito | Comando o prueba | Esperado | Obtenido | Archivo y lectura del resultado |
|---|---|---|---|---|
| Consulta y transacción | | | | |
| Reversión con gas y sin logs | | | | |
| Acceso sin rol y pausa | | | | |
| Fronteras unitarias y diarias | | | | |
| RPC autorizado y rechazado | | | | |
| Dependencia no admitida | | | | |
| Preservación del storage y roles | | | | |
| Frontera global exacta | | | | |

## Procedimiento de cambio

Documente revisión de código y dependencias, comparación de almacenamiento, aprobación, pausa, actualización, configuración, pruebas y reanudación. Defina quién propone, quién autoriza y qué evidencia justifica detener el cambio o mantener la pausa. Analice qué se necesitaría para una sustitución posterior de implementación: no afirme que cualquier rollback sea automáticamente seguro.

## Reflexión crítica

1. ¿Por qué el indicador de mayoría PoW no debe aplicarse al número de cuentas de cualquier red?
2. ¿Qué condiciones pueden favorecer Sybil, eclipse o decisiones prematuras ante reorganizaciones? ¿Qué no demuestran los datos preparados?
3. ¿Qué protege una credencial RPC y qué no protege validar solamente el origen?
4. ¿Qué garantías faltan al usar `pruebaValida` y nombres de fuentes como entradas preparadas?
5. ¿Por qué una consulta `view` y una transacción revertida tienen efectos diferentes sobre inclusión y gas?
6. ¿Qué debe conservarse además de la dirección del proxy al actualizar?
7. ¿Qué poder conserva el administrador y qué aporta una multifirma o demora temporal?
8. ¿Por qué pasar las 48 pruebas no equivale a una auditoría completa de una plataforma?

## Recomendación y mejoras

Emita una decisión sobre la continuación del piloto y proponga dos mejoras concretas. Vincule cada una con una evidencia, un responsable y el riesgo que reduce.
