import { io } from 'socket.io-client';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

const getToken = () => localStorage.getItem('smartfood_token');

// autoConnect:false + auth como función => cada (re)conexión lee el token actual
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  auth: (cb) => cb({ token: getToken() })
});

export const conectarSocket = () => {
  if (getToken() && !socket.connected) socket.connect();
};

export const desconectarSocket = () => {
  socket.disconnect();
  chatStaff.historial = [];
  notificarChat();
};

export const actualizarAuthSocket = () => {
  socket.disconnect();
  conectarSocket();
};

socket.on('connect_error', (err) => {
  console.warn('Socket:', err.message); // "No autorizado" => token vencido o inválido
});

// --- Chat staff: store inmutable + suscripción (sin mutar arrays) ---
const chatStaff = { historial: [], listeners: new Set() };
const notificarChat = () => chatStaff.listeners.forEach((l) => l());

export const subscribeChat = (listener) => {
  chatStaff.listeners.add(listener);
  return () => chatStaff.listeners.delete(listener);
};

// Debe devolver la MISMA referencia mientras no haya cambios
export const getChatHistorial = () => chatStaff.historial;

socket.on('chat:historial', (mensajes) => {
  chatStaff.historial = mensajes;
  notificarChat();
});

socket.on('chat:mensaje', (mensaje) => {
  chatStaff.historial = [...chatStaff.historial, mensaje];
  notificarChat();
});

export const enviarChat = (texto) =>
  new Promise((resolve) => {
    socket.timeout(5000).emit('chat:enviar', { texto }, (err, res) => {
      resolve(err ? { ok: false, error: 'Sin respuesta del servidor' } : res);
    });
  });

// Al cargar la app con sesión ya iniciada
conectarSocket();
// Función auxiliar para peticiones HTTP fetch
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('smartfood_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Ocurrió un error en la solicitud');
  }

  return data;
}

const queryString = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  ).toString();
  return query ? `?${query}` : '';
};

// Endpoints organizados por entidad
export const api = {
  // Autenticación
  login: async (email, password) => {
    const respuesta = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (respuesta.token) localStorage.setItem('smartfood_token', respuesta.token);
    actualizarAuthSocket();
    return respuesta;
  },

  registro: (nombre, email, password) =>
    request('/auth/registro', {
      method: 'POST',
      body: JSON.stringify({ nombre, email, password })
    }),

  me: () => request('/auth/me'),

  logout: () => {
    localStorage.removeItem('smartfood_token');
    actualizarAuthSocket();
  },

  // Productos
  getProductos: () => request('/productos'),

  crearProducto: (producto) =>
    request('/productos', {
      method: 'POST',
      body: JSON.stringify(producto)
    }),

  actualizarProducto: (id, producto) =>
    request(`/productos/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(producto)
    }),

  eliminarProducto: (id) =>
    request(`/productos/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }),

  // Menú del día
  getMenu: (fecha) => request(fecha ? `/menu?fecha=${encodeURIComponent(fecha)}` : '/menu'),

  getMenuSemana: (desde) => request(`/menu/semana${desde ? `?desde=${encodeURIComponent(desde)}` : ''}`),

  updateMenuSemana: (dias) =>
    request('/menu/semana', {
      method: 'PUT',
      body: JSON.stringify({ dias })
    }),

  // Tandas
  getTandas: (fecha) => request(fecha ? `/tandas?fecha=${encodeURIComponent(fecha)}` : '/tandas'),

  crearTanda: (tanda) =>
    request('/tandas', {
      method: 'POST',
      body: JSON.stringify(tanda)
    }),

  eliminarTanda: (id) =>
    request(`/tandas/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }),

  // Usuarios
  getUsuarios: () => request('/usuarios'),

  actualizarUsuario: (id, usuario) =>
    request(`/usuarios/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(usuario)
    }),

  // Pedidos (Con encodeURIComponent para evitar que '#' corte la URL)
  getPedidos: () => request('/pedidos'),

  getMisPedidos: () => request('/pedidos/mios'),

  crearPedido: (pedido) =>
    request('/pedidos', {
      method: 'POST',
      body: JSON.stringify(pedido)
    }),

  actualizarEstadoPedido: (id, estado, codigo) =>
    request(`/pedidos/${encodeURIComponent(id)}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado, codigo })
    }),

  cancelarPedido: (id) =>
    request(`/pedidos/${encodeURIComponent(id)}/cancelar`, {
      method: 'PUT'
    }),

  getReporteResumen: (params) => request(`/reportes/resumen${queryString(params)}`),

  getReporteVentas: (params) => request(`/reportes/ventas${queryString(params)}`),

  getReporteProductos: (params) => request(`/reportes/productos${queryString(params)}`),

  getReporteCategorias: (params) => request(`/reportes/categorias${queryString(params)}`),

  getReporteMenu: (params) => request(`/reportes/menu${queryString(params)}`)
};
