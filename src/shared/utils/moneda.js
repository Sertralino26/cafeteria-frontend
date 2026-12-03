export const aNumero = (valor) => Number(String(valor ?? '').replace(/[^0-9.]/g, '')) || 0;
