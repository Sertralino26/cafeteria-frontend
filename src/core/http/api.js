import { request, queryString, setToken, clearToken } from './client';
import { endpoints } from './endpoints';
import { actualizarAuthSocket } from '../socket/socketClient';

// Endpoints organizados por entidad
export const api = {
  // Autenticación
  login: async (email, password) => {
    const respuesta = await request(endpoints.auth.login, {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (respuesta.token) setToken(respuesta.token);
    actualizarAuthSocket();
    return respuesta;
  },

  registro: (nombre, email, password) =>
    request(endpoints.auth.registro, {
      method: 'POST',
      body: JSON.stringify({ nombre, email, password })
    }),

  me: () => request(endpoints.auth.me),

  logout: () => {
    clearToken();
    actualizarAuthSocket();
  },

  // Productos
  getProductos: () => request(endpoints.productos.list),

  crearProducto: (producto) =>
    request(endpoints.productos.create, {
      method: 'POST',
      body: JSON.stringify(producto)
    }),

  actualizarProducto: (id, producto) =>
    request(endpoints.productos.byId(id), {
      method: 'PATCH',
      body: JSON.stringify(producto)
    }),

  // Menú del día
  getMenu: (fecha) => request(endpoints.menu.dia(fecha)),

  getMenuSemana: (desde) => request(endpoints.menu.semana(desde)),

  updateMenuSemana: (dias) =>
    request(endpoints.menu.semana(), {
      method: 'PUT',
      body: JSON.stringify({ dias })
    }),

  // Tandas
  getTandas: (fecha) => request(endpoints.tandas.list(fecha)),

  crearTanda: (tanda) =>
    request(endpoints.tandas.create, {
      method: 'POST',
      body: JSON.stringify(tanda)
    }),

  eliminarTanda: (id) =>
    request(endpoints.tandas.byId(id), {
      method: 'DELETE'
    }),

  // Usuarios
  getUsuarios: () => request(endpoints.usuarios.list),

  actualizarUsuario: (id, usuario) =>
    request(endpoints.usuarios.byId(id), {
      method: 'PUT',
      body: JSON.stringify(usuario)
    }),

  // Pedidos (Con encodeURIComponent para evitar que '#' corte la URL)
  getPedidos: () => request(endpoints.pedidos.list),

  getMisPedidos: () => request(endpoints.pedidos.mios),

  crearPedido: (pedido) =>
    request(endpoints.pedidos.create, {
      method: 'POST',
      body: JSON.stringify(pedido)
    }),

  actualizarEstadoPedido: (id, estado, codigo) =>
    request(endpoints.pedidos.estado(id), {
      method: 'PATCH',
      body: JSON.stringify({ estado, codigo })
    }),

  getReporteResumen: (params) => request(`${endpoints.reportes.resumen}${queryString(params)}`),

  getReporteVentas: (params) => request(`${endpoints.reportes.ventas}${queryString(params)}`),

  getReporteProductos: (params) => request(`${endpoints.reportes.productos}${queryString(params)}`),

  getReporteCategorias: (params) => request(`${endpoints.reportes.categorias}${queryString(params)}`),

  getReporteMenu: (params) => request(`${endpoints.reportes.menu}${queryString(params)}`)
};
