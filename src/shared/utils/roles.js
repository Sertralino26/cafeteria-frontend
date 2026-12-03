export const normalizarRol = (rol) => {
  const valor = String(rol ?? '').trim().toUpperCase();
  const mapa = { ALUMNO: 'ALUMNO', COCINA: 'COCINA', ATENCION: 'ATENCION', ADMIN: 'ADMIN' };
  const clave = valor === 'ESTUDIANTE' ? 'ALUMNO' : valor === 'COCINERO' ? 'COCINA' : valor === 'ADMINISTRADOR' ? 'ADMIN' : valor;
  return mapa[clave] || 'ALUMNO';
};
