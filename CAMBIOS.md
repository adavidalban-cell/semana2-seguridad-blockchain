# Registro de modificaciones

- `src/actividad.mjs`: implementadas `analizarRiesgos`, `autorizarRPC` y `validarDependencia` (tareas 1–3). Se corrigió el orden de salida de `analizarRiesgos` (alfabético) tras fallar R01 en la primera ejecución (39/40 → 40/40).
- `contracts/ReglasOperativas.sol`: tarea 4 (`validarOperacion`).
- `contracts/RegistroV1.sol`: tareas 5 (`registrar`) y 6 (`_authorizeUpgrade`). Sin cambios en variables, orden de almacenamiento ni modificadores.
- `contracts/RegistroV2.sol`: tarea 7 (`_comprobarLimiteExtra`). `limiteGlobal` sigue al final.
- `docs/INFORME.md`, `docs/MATRIZ.md`, `CAMBIOS.md`: documentación de la entrega.
- `evidencias/`: `resultados.json`, `almacenamiento.json`, `demostracion.json`, `recibos.json` de una misma ejecución.
- No se modificaron datos (`datos/`), pruebas (`test/`) ni configuración.
