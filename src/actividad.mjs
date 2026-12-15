/** Actividad semana 2 - CacaoAndes. Las otras cuatro tareas están en contracts/. */
import { timingSafeEqual } from 'node:crypto';

/**
 * TAREA 1. Indicadores analíticos de riesgo de red y confianza.
 * Devuelve un arreglo ordenado de códigos. Una lista vacía NO prueba seguridad.
 */
export function analizarRiesgos(escenario) {
  const riesgos = [];
  const poder = Array.isArray(escenario?.poder) ? escenario.poder : [];
  const validadores = Array.isArray(escenario?.validadores) ? escenario.validadores : [];
  const pares = Array.isArray(escenario?.pares) ? escenario.pares : [];

  // 1) PoW: agrupar el peso por operador ANTES de calcular la proporción.
  if (escenario?.modelo === 'PoW') {
    const porOperador = new Map();
    let total = 0;
    for (const p of poder) {
      const peso = Number(p?.peso);
      if (!Number.isFinite(peso) || peso < 0) continue;
      porOperador.set(p.operador, (porOperador.get(p.operador) ?? 0) + peso);
      total += peso;
    }
    if (total > 0) {
      const maximo = Math.max(...porOperador.values());
      // Estrictamente mayor a 50 %: maximo / total > 1/2  <=>  maximo * 2 > total
      if (maximo * 2 > total) riesgos.push('POW_MAYORITARIO');
    }
  }

  // 2) Varias identidades de validador atribuidas a un mismo operador.
  if (validadores.length > 1) {
    const operadores = new Set(validadores.map((v) => v?.operador));
    if (operadores.size === 1) riesgos.push('IDENTIDADES_CONCENTRADAS');
  }

  // 3) Menos de dos proveedores distintos entre los pares.
  const proveedores = new Set(pares.map((p) => p?.proveedor));
  if (proveedores.size < 2) riesgos.push('PARES_SIN_DIVERSIDAD');

  // 4) Confirmaciones observadas menores a las exigidas por la política.
  if (escenario?.confirmaciones < escenario?.confirmacionesRequeridas) {
    riesgos.push('CONFIRMACION_INSUFICIENTE');
  }
  return riesgos.sort(); // orden alfabético estable, según docs/CONTRATO.md
}

function igualesEnTiempoConstante(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  if (x.length !== y.length) return false; // timingSafeEqual exige misma longitud
  return timingSafeEqual(x, y);
}

/**
 * TAREA 2. Autorización de una solicitud RPC: credencial -> origen -> método.
 * El origen NO sustituye la credencial.
 */
export function autorizarRPC(solicitud, politica) {
  if (!igualesEnTiempoConstante(solicitud?.autorizacion, `Bearer ${politica?.token}`)) {
    return { permitido: false, codigo: 401 };
  }
  if (solicitud?.origen !== politica?.origen) {
    return { permitido: false, codigo: 403 };
  }
  if (!Array.isArray(politica?.metodos) || !politica.metodos.includes(solicitud?.metodo)) {
    return { permitido: false, codigo: 403 };
  }
  return { permitido: true, codigo: 200 };
}

/**
 * TAREA 3. Validación de una entrada externa (dependencia).
 * pruebaValida es un dato preparado, no una verificación criptográfica.
 */
export function validarDependencia(mensaje, politica) {
  if (!mensaje || !politica) return false;
  if (mensaje.redOrigen !== politica.redOrigen) return false;
  if (mensaje.pruebaValida !== true) return false;
  if (!Number.isSafeInteger(mensaje.nonce) || !(mensaje.nonce > politica.ultimoNonce)) return false;
  if (!Number.isSafeInteger(mensaje.edadSegundos)
    || mensaje.edadSegundos < 0
    || mensaje.edadSegundos > politica.maxEdadSegundos) return false;
  if (!Array.isArray(mensaje.fuentes)) return false;
  if (new Set(mensaje.fuentes).size < 2) return false;
  const permitidas = new Set(politica.fuentesPermitidas ?? []);
  return mensaje.fuentes.every((f) => permitidas.has(f));
}
