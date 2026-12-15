# Matriz de requisitos, pruebas y evidencias

| Requisito | Archivo / tarea | Pruebas | Evidencia |
|---|---|---|---|
| Indicadores de red por operador (PoW, identidades, pares, confirmaciones) | `src/actividad.mjs` T1 | R01–R04 | `evidencias/resultados.json` |
| Autorización RPC (credencial, origen, método) y límites de pasarela | `src/actividad.mjs` T2, `src/pasarela.mjs` | P01–P04, H01–H04, B05–B08 | `evidencias/resultados.json` |
| Validación de dependencias (dominio, nonce, vigencia, fuentes) | `src/actividad.mjs` T3 | D01–D06 | `evidencias/resultados.json` |
| Validación elemental de operaciones | `contracts/ReglasOperativas.sol` T4 | C04–C07 | `evidencias/resultados.json` |
| Registro con unicidad, límite diario y evento | `contracts/RegistroV1.sol` T5 | C01–C03, C08–C13 | `resultados.json`, `recibos.json` |
| Actualización con rol y pausa | `contracts/RegistroV1.sol` T6 | U02–U03 | `demostracion.json` |
| Límite global y falla cerrada de V2 | `contracts/RegistroV2.sol` T7 | U04–U09 | `recibos.json`, `demostracion.json` |
| Compatibilidad de almacenamiento | `RegistroV1/V2` | U01 | `evidencias/almacenamiento.json` |
| Recorrido completo 1.300 → upgrade → 2.000 | `src/demostracion.mjs` | Demostración final | `demostracion.json`, `recibos.json` |
| Reproducibilidad | `package.json`, `package-lock.json`, `README.md` | `npm ci --ignore-scripts`, diagnóstico, 8 base + 48 pruebas | `docs/INFORME.md` |
