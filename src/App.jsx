import React, { useState, useEffect } from 'react';
import AuthForm from './components/AuthForm';
import MenuCafeteria from './components/MenuCafeteria';
import CarritoCompras from './components/CarritoCompras';
import AdminPanel from './components/AdminPanel';
import SeguimientoPedidos from './components/SeguimientoPedidos';
import CocinaPanel from './components/CocinaPanel';
import AtencionPanel from './components/AtencionPanel';
import { api } from './services/api';

const normalizarRol = (rol) => {
  const valor = String(rol ?? '').trim().toUpperCase();
  const mapa = { ALUMNO: 'ALUMNO', COCINA: 'COCINA', ATENCION: 'ATENCION', ADMIN: 'ADMIN' };
  const clave = valor === 'ESTUDIANTE' ? 'ALUMNO' : valor === 'COCINERO' ? 'COCINA' : valor === 'ADMINISTRADOR' ? 'ADMIN' : valor;
  return mapa[clave] || 'ALUMNO';
};
const aNumero = (valor) => Number(String(valor ?? '').replace(/[^0-9.]/g, '')) || 0;
const mapearProducto = (p) => ({
  ...p,
  precio: `S/ ${Number(p.precio || 0).toFixed(2)}`,
  imagen: p.imagen_url || ''
});
const payloadProducto = (p) => ({
  nombre: p.nombre,
  categoria: p.categoria,
  precio: aNumero(p.precio),
  imagen_url: /^https?:\/\//.test(p.imagen || '') ? p.imagen : null
});
const estadosCocina = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  LISTO: 'Listo',
  ENTREGADO: 'Entregado',
  NO_RECOGIDO: 'No recogido',
  CANCELADO: 'Cancelado'
};

export default function App() {
  const [usuarioAutenticado, setUsuarioAutenticado] = useState(null);
  const [rolUsuario, setRolUsuario] = useState(null);

  // Estados sincronizados con el Backend
  const [productos, setProductos] = useState([]);
  const [franjas, setFranjas] = useState([]);
  const [pedidos, setPedidos] = useState([]);

  // Estados locales de interfaz
  const [carrito, setCarrito] = useState([]);
  const [vistaActual, setVistaActual] = useState('menu');
  const [confirmado, setConfirmado] = useState(false);
  const [mensajeNotificacion, setMensajeNotificacion] = useState('');

  const mostrarNotificacion = (msg) => {
    setMensajeNotificacion(msg);
    setTimeout(() => {
      setMensajeNotificacion('');
    }, 4500);
  };

  useEffect(() => {
    if (!localStorage.getItem('smartfood_token')) return;

    let activo = true;

    const restaurarSesion = async () => {
      try {
        const usuario = await api.me();
        if (!activo) return;
        setUsuarioAutenticado(usuario);
        setRolUsuario(normalizarRol(usuario.rol));
        setVistaActual('menu');
      } catch {
        api.logout();
        if (activo) {
          setUsuarioAutenticado(null);
          setRolUsuario(null);
        }
      }
    };

    restaurarSesion();

    return () => { activo = false; };
  }, []);

  useEffect(() => {
    if (rolUsuario !== 'ALUMNO') return;

    let activo = true;

    const cargarDatosAlumno = async () => {
      try {
        const [misPedidos, tandas] = await Promise.all([
          api.getMisPedidos(),
          api.getTandas()
        ]);
        if (!activo) return;
        setPedidos(misPedidos);
        setFranjas(tandas.map(t => ({
          id: t.id,
          hora: t.hora_entrega,
          cupos: t.abierta ? t.cupos_disponibles : 0
        })));
      } catch (error) {
        if (activo) mostrarNotificacion('No se pudieron cargar tus pedidos: ' + error.message);
      }
    };

    cargarDatosAlumno();

    return () => { activo = false; };
  }, [rolUsuario]);

  useEffect(() => {
    if (rolUsuario !== 'ADMIN') return;

    let activo = true;

    const cargarCatalogo = async () => {
      try {
        const catalogo = await api.getProductos();
        if (activo) setProductos(catalogo.map(mapearProducto));
      } catch (error) {
        if (activo) mostrarNotificacion('No se pudo cargar el catálogo: ' + error.message);
      }
    };

    cargarCatalogo();

    return () => { activo = false; };
  }, [rolUsuario]);

  useEffect(() => {
    if (rolUsuario !== 'COCINA') return;

    let activo = true;

    const cargarPedidosStaff = async () => {
      try {
        const lista = await api.getPedidos();
        if (!activo) return;
        setPedidos(lista.map(p => ({
          ...p,
          estado: estadosCocina[p.estado] || p.estado,
          estudiante: p.alumno,
          codigoUtp: p.usuario_id,
          franja: p.hora_entrega
        })));
      } catch (error) {
        if (activo) mostrarNotificacion('No se pudieron cargar los pedidos: ' + error.message);
      }
    };

    cargarPedidosStaff();

    return () => { activo = false; };
  }, [rolUsuario]);

  useEffect(() => {
    if (rolUsuario !== 'ATENCION') return;

    let activo = true;

    const cargarPedidos = async () => {
      try {
        const lista = await api.getPedidos();
        if (!activo) return;
        setPedidos(lista);
      } catch (error) {
        if (activo) mostrarNotificacion('No se pudieron cargar los pedidos: ' + error.message);
      }
    };

    cargarPedidos();

    return () => { activo = false; };
  }, [rolUsuario]);

  // Login a través de la API
  const handleLogin = async (codigo, password) => {
    try {
      const res = await api.login(codigo, password);
      setUsuarioAutenticado(res.usuario);
      setRolUsuario(normalizarRol(res.usuario.rol));
      setVistaActual('menu');
      return { exito: true, usuario: res.usuario };
    } catch (error) {
      return { exito: false, error: error.message || 'Correo o contraseña incorrectos.' };
    }
  };

  const handleCerrarSesion = () => {
    api.logout();
    setUsuarioAutenticado(null);
    setRolUsuario(null);
    setCarrito([]);
    setVistaActual('menu');
    setConfirmado(false);
    setMensajeNotificacion('');
  };

  // CRUD Productos en Backend
  const handleAgregarProducto = async (nuevoProd) => {
    try {
      const creado = await api.crearProducto(payloadProducto(nuevoProd));
      setProductos(prev => [...prev, mapearProducto(creado)]);
      mostrarNotificacion('Platillo agregado al menú correctamente.');
    } catch (error) {
      mostrarNotificacion(error.message);
    }
  };

  const handleActualizarProducto = async (prodEditado) => {
    try {
      const actualizado = await api.actualizarProducto(prodEditado.id, payloadProducto(prodEditado));
      setProductos(prev => prev.map(p => String(p.id) === String(prodEditado.id) ? mapearProducto(actualizado) : p));
      mostrarNotificacion('Platillo actualizado en el catálogo.');
    } catch (error) {
      mostrarNotificacion(error.message);
    }
  };

  const handleEliminarProducto = async (id) => {
    try {
      await api.eliminarProducto(id);
      setProductos(prev => prev.filter(p => String(p.id) !== String(id)));
      mostrarNotificacion('Platillo eliminado del catálogo.');
    } catch (error) {
      mostrarNotificacion(error.message);
    }
  };

  // Cambiar Estado Pedido desde Cocina en Backend
  const handleCambiarEstadoPedido = async (idPedido, nuevoEstado) => {
    const estados = {
      'En preparación': 'EN_PREPARACION',
      'En preparacion': 'EN_PREPARACION',
      Listo: 'LISTO',
      Entregado: 'ENTREGADO'
    };
    const estado = estados[nuevoEstado] || nuevoEstado;
    try {
      await api.actualizarEstadoPedido(idPedido, estado);
      const estadoVisible = {
        EN_PREPARACION: 'En preparación',
        LISTO: 'Listo',
        ENTREGADO: 'Entregado'
      }[estado] || estado;
      setPedidos(prev => prev.map(p => p.id === idPedido ? { ...p, estado: estadoVisible } : p));
    } catch (error) {
      mostrarNotificacion(error.message);
    }
  };

  const handleCambiarEstadoAtencion = async (idPedido, nuevoEstado, codigo) => {
    try {
      const pedido = await api.actualizarEstadoPedido(idPedido, nuevoEstado, codigo);
      setPedidos(prev => prev.map(p => p.id === idPedido ? pedido : p));
    } catch (error) {
      mostrarNotificacion(error.message);
    }
  };

  // Cancelar Pedido en Backend
  const handleCancelarPedido = async (idPedido) => {
    try {
      await api.actualizarEstadoPedido(idPedido, 'CANCELADO');
      setPedidos(prev => prev.map(p => p.id === idPedido ? { ...p, estado: 'CANCELADO' } : p));
      mostrarNotificacion(`Pedido ${idPedido} cancelado y cupo liberado.`);
    } catch (error) {
      mostrarNotificacion(error.message);
    }
  };

  const yaComproAlmuerzoHoy = () => {
    if (!usuarioAutenticado) return false;
    return pedidos.some(
      (p) =>
        p.estado !== 'CANCELADO' &&
        p.items.some((item) => {
          const n = String(item.nombre).toLowerCase();
          return n.includes('económico') || n.includes('ejecutivo');
        })
    );
  };

  const handleAgregarAlPedido = (producto) => {
    const nombreProd = String(producto.nombre).toLowerCase();
    const esAlmuerzo = nombreProd.includes('económico') || nombreProd.includes('ejecutivo');

    if (esAlmuerzo && yaComproAlmuerzoHoy()) {
      mostrarNotificacion('Regla RN01: Ya registraste un pedido de Almuerzo el día de hoy.');
      return;
    }

    setCarrito((prevCarrito) => {
      const existe = prevCarrito.find((item) => String(item.id) === String(producto.id));

      if (esAlmuerzo) {
        const yaTieneAlmuerzoEnCarrito = prevCarrito.some((item) => {
          const n = String(item.nombre).toLowerCase();
          return n.includes('económico') || n.includes('ejecutivo');
        });

        if ((existe && existe.cantidad >= 1) || (!existe && yaTieneAlmuerzoEnCarrito)) {
          mostrarNotificacion('Regla RN01: Solo se permite 1 Almuerzo por cliente al día.');
          return prevCarrito;
        }
      }

      if (existe) {
        return prevCarrito.map((item) =>
          String(item.id) === String(producto.id)
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }

      return [...prevCarrito, { ...producto, cantidad: 1 }];
    });
  };

  const handleCambiarCantidad = (id, nuevaCantidad) => {
    const num = parseInt(nuevaCantidad, 10);
    if (isNaN(num) || num < 1) return;

    setCarrito((prevCarrito) => {
      const producto = prevCarrito.find((item) => String(item.id) === String(id));
      if (!producto) return prevCarrito;

      const nombreProd = String(producto.nombre).toLowerCase();
      const esAlmuerzo = nombreProd.includes('económico') || nombreProd.includes('ejecutivo');

      if (esAlmuerzo && (num > 1 || yaComproAlmuerzoHoy())) {
        mostrarNotificacion('Regla RN01: Solo se permite 1 Almuerzo por cliente al día.');
        return prevCarrito;
      }

      return prevCarrito.map((item) =>
        String(item.id) === String(id) ? { ...item, cantidad: num } : item
      );
    });
  };

  const handleEliminarDelCarrito = (id) => {
    setCarrito((prevCarrito) => prevCarrito.filter((item) => String(item.id) !== String(id)));
  };

  const handleConfirmarPedido = async (franjaHoraria) => {
    const payload = {
      tanda_id: Number(franjaHoraria),
      items: carrito.map((item) => ({
        producto_id: Number(item.id),
        cantidad: Number(item.cantidad)
      }))
    };

    try {
      const pedidoCreado = await api.crearPedido(payload);
      setPedidos(prev => [pedidoCreado, ...prev]);
      setCarrito([]);
      setVistaActual('pedidos');
      setConfirmado(true);
      mostrarNotificacion('¡Pedido registrado con éxito en el sistema!');
    } catch (error) {
      mostrarNotificacion(error.message);
    }
  };

  if (!usuarioAutenticado) {
    return (
      <AuthForm onLogin={handleLogin} />
    );
  }

  const nombreUsuarioTexto = usuarioAutenticado ? usuarioAutenticado.nombre : 'Usuario';
  const totalItemsCarrito = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const misPedidosActivos = pedidos.filter(
    (p) => !['ENTREGADO', 'NO_RECOGIDO', 'CANCELADO'].includes(p.estado)
  ).length;

  if (rolUsuario === 'ADMIN') {
    return (
      <AdminPanel
        usuario={nombreUsuarioTexto}
        productos={productos}
        onCerrarSesion={handleCerrarSesion}
        onAgregarProducto={handleAgregarProducto}
        onActualizarProducto={handleActualizarProducto}
        onEliminarProducto={handleEliminarProducto}
      />
    );
  }

  if (rolUsuario === 'COCINA') {
    return (
      <div>
        {mensajeNotificacion && (
          <div style={{ maxWidth: '1100px', margin: '16px auto 0 auto', padding: '0 20px' }}>
            <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>ℹ️ {mensajeNotificacion}</span>
              <button onClick={() => setMensajeNotificacion('')} style={{ background: 'none', border: 'none', color: '#991b1b', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px' }}>&times;</button>
            </div>
          </div>
        )}
        <CocinaPanel
          usuario={nombreUsuarioTexto}
          pedidos={pedidos}
          onCerrarSesion={handleCerrarSesion}
          onCambiarEstadoPedido={handleCambiarEstadoPedido}
        />
      </div>
    );
  }

  if (rolUsuario === 'ATENCION') {
    return (
      <AtencionPanel
        usuario={nombreUsuarioTexto}
        pedidos={pedidos}
        onCambiarEstado={handleCambiarEstadoAtencion}
        onCerrarSesion={handleCerrarSesion}
      />
    );
  }

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#f8f9fa', minHeight: '100vh', paddingBottom: '40px' }}>
      <header style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ backgroundColor: '#c8102e', color: 'white', fontWeight: 'bold', padding: '6px 12px', borderRadius: '6px', fontSize: '14px' }}>
            SmartFood UTP
          </span>
          <nav style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => { setConfirmado(false); setVistaActual('menu'); }}
              style={{
                background: 'none',
                border: 'none',
                fontWeight: vistaActual === 'menu' ? 'bold' : 'normal',
                color: vistaActual === 'menu' ? '#c8102e' : '#4b5563',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Menú
            </button>
            <button
              onClick={() => { setConfirmado(false); setVistaActual('pedidos'); }}
              style={{
                background: 'none',
                border: 'none',
                fontWeight: vistaActual === 'pedidos' ? 'bold' : 'normal',
                color: vistaActual === 'pedidos' ? '#c8102e' : '#4b5563',
                cursor: 'pointer',
                fontSize: '14px',
                position: 'relative'
              }}
            >
              Mis Pedidos
              {misPedidosActivos > 0 && (
                <span style={{ marginLeft: '4px', backgroundColor: '#3b82f6', color: 'white', borderRadius: '50%', padding: '1px 6px', fontSize: '11px', fontWeight: 'bold' }}>
                  {misPedidosActivos}
                </span>
              )}
            </button>
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', color: '#374151' }}>
            Bienvenido, <strong>{nombreUsuarioTexto}</strong>
          </span>
          <button
            onClick={handleCerrarSesion}
            style={{ backgroundColor: '#dc2626', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
          >
            Cerrar Sesión
          </button>
          <button
            onClick={() => {
              setConfirmado(false);
              setVistaActual(vistaActual === 'carrito' ? 'menu' : 'carrito');
            }}
            style={{
              position: 'relative',
              backgroundColor: vistaActual === 'carrito' ? '#dcfce7' : '#eef2ff',
              color: '#16a34a',
              border: '1px solid #bbf7d0',
              padding: '6px 14px',
              borderRadius: '6px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            🛒
            {totalItemsCarrito > 0 && (
              <span style={{ position: 'absolute', top: '-6px', right: '-6px', backgroundColor: '#dc2626', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '11px', fontWeight: 'bold' }}>
                {totalItemsCarrito}
              </span>
            )}
          </button>
        </div>
      </header>

      {mensajeNotificacion && (
        <div style={{ maxWidth: '1100px', margin: '0 auto 16px auto', padding: '0 20px' }}>
          <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>ℹ️ {mensajeNotificacion}</span>
            <button onClick={() => setMensajeNotificacion('')} style={{ background: 'none', border: 'none', color: '#991b1b', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px' }}>&times;</button>
          </div>
        </div>
      )}

      <main>
        {vistaActual === 'carrito' && (
          <CarritoCompras
            carrito={carrito}
            franjasDisponibles={franjas}
            onCambiarCantidad={handleCambiarCantidad}
            onEliminar={handleEliminarDelCarrito}
            onConfirmar={handleConfirmarPedido}
            onVolver={() => setVistaActual('menu')}
          />
        )}
        {vistaActual === 'pedidos' && (
          <SeguimientoPedidos
            pedidos={pedidos}
            onCancelarPedido={handleCancelarPedido}
            onVolverAlMenu={() => setVistaActual('menu')}
          />
        )}
        {vistaActual === 'menu' && (
          <MenuCafeteria
            carrito={carrito}
            confirmado={confirmado}
            onAgregarAlPedido={handleAgregarAlPedido}
          />
        )}
      </main>
    </div>
  );
}