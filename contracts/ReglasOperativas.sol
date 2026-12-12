// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

/// @notice Reglas reutilizables sin almacenamiento propio.
library ReglasOperativas {
    error ReferenciaVacia();
    error CantidadCero();
    error LimiteUnitarioExcedido();
    error Pendiente(string tarea);

    function validarOperacion(bytes32 referencia, uint256 cantidad, uint256 limite)
        internal pure
    {
        // TAREA 4: validar antes de modificar cualquier estado.
        revert Pendiente("TAREA 4 validarOperacion");
    }
}
