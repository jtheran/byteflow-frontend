/**
 * @module format
 * Funciones de formateo reutilizables para toda la aplicación.
 */

/**
 * Formatea un número como moneda colombiana (COP) usando Intl.NumberFormat.
 * @param value - Monto numérico a formatear
 * @returns Cadena formateada, ej: "$12.345.678"
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);
};
