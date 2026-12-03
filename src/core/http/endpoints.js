export const endpoints = {
  auth: {
    login: '/auth/login',
    registro: '/auth/registro',
    me: '/auth/me'
  },
  productos: {
    list: '/productos',
    create: '/productos',
    byId: (id) => `/productos/${encodeURIComponent(id)}`
  },
  menu: {
    dia: (fecha) => (fecha ? `/menu?fecha=${encodeURIComponent(fecha)}` : '/menu'),
    semana: (desde) => `/menu/semana${desde ? `?desde=${encodeURIComponent(desde)}` : ''}`
  },
  tandas: {
    list: (fecha) => (fecha ? `/tandas?fecha=${encodeURIComponent(fecha)}` : '/tandas'),
    create: '/tandas',
    byId: (id) => `/tandas/${encodeURIComponent(id)}`
  },
  usuarios: {
    list: '/usuarios',
    byId: (id) => `/usuarios/${encodeURIComponent(id)}`
  },
  pedidos: {
    list: '/pedidos',
    mios: '/pedidos/mios',
    create: '/pedidos',
    estado: (id) => `/pedidos/${encodeURIComponent(id)}/estado`
  },
  reportes: {
    resumen: '/reportes/resumen',
    ventas: '/reportes/ventas',
    productos: '/reportes/productos',
    categorias: '/reportes/categorias',
    menu: '/reportes/menu'
  }
};
