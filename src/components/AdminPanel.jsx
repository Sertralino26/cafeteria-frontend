import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { formatearFechaHora } from '../utils/fechas';
import StaffChatBubble from './StaffChatBubble';
import MenuSemana from './MenuSemana';

export default function AdminPanel({
  usuario,
  productos = [],
  onCerrarSesion,
  onAgregarProducto,
  onActualizarProducto,
  onEliminarProducto
}) {
  const [pestañaActiva, setPestañaActiva] = useState('menu');

  // --- Estado Formulario Productos ---
  const [formProducto, setFormProducto] = useState({
    nombre: '',
    categoria: 'ALMUERZOS',
    precioNum: '10.00',
    imagen: '/img/menu-ejecutivo.jpg'
  });
  const [editandoProductoId, setEditandoProductoId] = useState(null);
  const [errorProducto, setErrorProducto] = useState('');

  const nombreMostrar = typeof usuario === 'object' ? usuario?.nombre : usuario;

  // Handlers Producto
  const handleGuardarProducto = (e) => {
    e.preventDefault();
    setErrorProducto('');

    const { nombre, categoria, precioNum, imagen } = formProducto;
    const monto = parseFloat(precioNum);

    if (!nombre || isNaN(monto) || monto <= 0) {
      setErrorProducto('Ingresa un nombre válido y un precio mayor a 0.');
      return;
    }

    const precioFormateado = `S/ ${monto.toFixed(2)}`;

    if (editandoProductoId) {
      onActualizarProducto({ id: editandoProductoId, nombre, categoria, precio: precioFormateado, imagen });
      setEditandoProductoId(null);
    } else {
      onAgregarProducto({ nombre, categoria, precio: precioFormateado, imagen });
    }

    setFormProducto({ nombre: '', categoria: 'ALMUERZOS', precioNum: '10.00', imagen: '/img/menu-ejecutivo.jpg' });
  };

  const handleEditarProductoClick = (p) => {
    setEditandoProductoId(p.id);
    setErrorProducto('');

    const numStr = String(p.precio).replace(/[^0-9.]/g, '') || '0.00';

    setFormProducto({
      nombre: p.nombre,
      categoria: p.categoria,
      precioNum: numStr,
      imagen: p.imagen
    });
  };

  const [formTanda, setFormTanda] = useState({
    horaEntrega: '',
    cupoMax: '10',
    cierre: '15'
  });
  const [mensajeTanda, setMensajeTanda] = useState('');
  const [errorTanda, setErrorTanda] = useState(false);
  const [tandas, setTandas] = useState([]);
  const [cargandoTandas, setCargandoTandas] = useState(false);
  const [errorTandas, setErrorTandas] = useState('');
  const [fechaTandas, setFechaTandas] = useState(() => new Date().toLocaleDateString('en-CA'));
  const [refrescarTandas, setRefrescarTandas] = useState(0);
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);
  const [errorUsuarios, setErrorUsuarios] = useState('');
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [guardandoUsuario, setGuardandoUsuario] = useState(false);

  const handleCrearTanda = async (e) => {
    e.preventDefault();
    setMensajeTanda('');
    setErrorTanda(false);

    if (!formTanda.horaEntrega) {
      setErrorTanda(true);
      setMensajeTanda('Selecciona fecha y hora de entrega.');
      return;
    }

    try {
      const tanda = await api.crearTanda({
        hora_entrega: new Date(formTanda.horaEntrega).toISOString(),
        cupo_max: Number(formTanda.cupoMax),
        cierre_minutos_antes: Number(formTanda.cierre)
      });
      setMensajeTanda(`Tanda creada para ${new Date(tanda.hora_entrega).toLocaleString()}.`);
      setFormTanda({ horaEntrega: '', cupoMax: '10', cierre: '15' });
      // Muestra el día de la tanda creada y vuelve a pedir la lista
      setFechaTandas(formTanda.horaEntrega.slice(0, 10));
      setRefrescarTandas((n) => n + 1);
    } catch (error) {
      setErrorTanda(true);
      setMensajeTanda(error.message || 'No se pudo crear la tanda.');
    }
  };

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      setCargandoTandas(true);
      setErrorTandas('');
      try {
        const data = await api.getTandas(fechaTandas);
        if (activo) setTandas(Array.isArray(data) ? data : []);
      } catch (error) {
        if (activo) setErrorTandas(error.message || 'No se pudieron cargar las tandas.');
      } finally {
        if (activo) setCargandoTandas(false);
      }
    };
    cargar();
    return () => { activo = false; };
  }, [fechaTandas, refrescarTandas]);

  const handleEliminarTanda = async (id) => {
    try {
      await api.eliminarTanda(id);
      setRefrescarTandas((n) => n + 1);
    } catch (error) {
      setErrorTandas(error.message || 'No se pudo eliminar la tanda.');
    }
  };

  useEffect(() => {
    if (pestañaActiva !== 'cuentas') return;

    let activo = true;

    const cargar = async () => {
      setCargandoUsuarios(true);
      setErrorUsuarios('');
      try {
        const data = await api.getUsuarios();
        if (activo) setUsuarios(Array.isArray(data) ? data : []);
      } catch (error) {
        if (activo) setErrorUsuarios(error.message || 'No se pudieron cargar las cuentas.');
      } finally {
        if (activo) setCargandoUsuarios(false);
      }
    };
    cargar();

    return () => { activo = false; };
  }, [pestañaActiva]);

  const handleSuspenderUsuario = async (id) => {
    try {
      await api.actualizarUsuario(id, { rol: 'SUSPENDIDO' });
      const data = await api.getUsuarios();
      setUsuarios(Array.isArray(data) ? data : []);
    } catch (error) {
      setErrorUsuarios(error.message || 'No se pudo suspender la cuenta.');
    }
  };

  const handleEditarUsuarioClick = (u) => {
    setUsuarioEditando({ id: u.id, nombre: u.nombre, email: u.email, password: '', rol: u.rol });
  };

  const handleActualizarUsuario = async (e) => {
    e.preventDefault();
    if (!usuarioEditando) return;
    setGuardandoUsuario(true);
    try {
      await api.actualizarUsuario(usuarioEditando.id, {
        nombre: usuarioEditando.nombre,
        email: usuarioEditando.email,
        password: usuarioEditando.password || undefined,
        rol: usuarioEditando.rol
      });
      const data = await api.getUsuarios();
      setUsuarios(Array.isArray(data) ? data : []);
      setUsuarioEditando(null);
    } catch (error) {
      setErrorUsuarios(error.message || 'No se pudo actualizar la cuenta.');
    } finally {
      setGuardandoUsuario(false);
    }
  };

  const [reportes, setReportes] = useState(null);
  const [errorReporte, setErrorReporte] = useState('');
  const [cargandoReporte, setCargandoReporte] = useState(false);
  const [refrescarReporte, setRefrescarReporte] = useState(0);

  useEffect(() => {
    if (pestañaActiva !== 'reportes') return;

    let activo = true;

    Promise.all([
      api.getReporteResumen(),
      api.getReporteVentas({ agrupar: 'dia' }),
      api.getReporteProductos()
    ])
      .then(([resumen, ventas, ranking]) => {
        if (activo) setReportes({ resumen, ventas, productos: ranking });
      })
      .catch((error) => {
        if (activo) setErrorReporte(error.message || 'No se pudieron cargar los reportes.');
      })
      .finally(() => {
        if (activo) setCargandoReporte(false);
      });

    return () => { activo = false; };
  }, [pestañaActiva, refrescarReporte]);

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#f8f9fa', minHeight: '100vh', paddingBottom: '40px' }}>
      {/* HEADER ADMIN */}
      <header style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e5e7eb',
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ backgroundColor: '#c8102e', color: 'white', fontWeight: 'bold', padding: '6px 12px', borderRadius: '6px', fontSize: '14px' }}>
            SmartFood UTP
          </span>
          <span style={{ color: '#4b5563', fontSize: '14px', fontWeight: '600' }}>Panel de Administración</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', color: '#374151' }}>
            Sesión activa: <strong>{nombreMostrar || 'Admin General'}</strong>
          </span>
          <button
            onClick={onCerrarSesion}
            style={{ backgroundColor: '#dc2626', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* PESTAÑAS PRINCIPALES */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', gap: '12px', borderBottom: '2px solid #e5e7eb', marginBottom: '24px' }}>
          <button
            onClick={() => setPestañaActiva('menu')}
            style={{
              padding: '10px 16px',
              border: 'none',
              background: 'none',
              fontWeight: 'bold',
              fontSize: '14px',
              cursor: 'pointer',
              color: pestañaActiva === 'menu' ? '#c8102e' : '#4b5563',
              borderBottom: pestañaActiva === 'menu' ? '3px solid #c8102e' : 'none'
            }}
          >
            Gestión del Menú de Comidas
          </button>
          <button
            onClick={() => setPestañaActiva('semana')}
            style={{
              padding: '10px 16px',
              border: 'none',
              background: 'none',
              fontWeight: 'bold',
              fontSize: '14px',
              cursor: 'pointer',
              color: pestañaActiva === 'semana' ? '#c8102e' : '#4b5563',
              borderBottom: pestañaActiva === 'semana' ? '3px solid #c8102e' : 'none'
            }}
          >
            Menú Semana
          </button>
          <button
            onClick={() => setPestañaActiva('tandas')}
            style={{
              padding: '10px 16px',
              border: 'none',
              background: 'none',
              fontWeight: 'bold',
              fontSize: '14px',
              cursor: 'pointer',
              color: pestañaActiva === 'tandas' ? '#c8102e' : '#4b5563',
              borderBottom: pestañaActiva === 'tandas' ? '3px solid #c8102e' : 'none'
            }}
          >
            Tandas
          </button>
          <button
            onClick={() => setPestañaActiva('cuentas')}
            style={{
              padding: '10px 16px',
              border: 'none',
              background: 'none',
              fontWeight: 'bold',
              fontSize: '14px',
              cursor: 'pointer',
              color: pestañaActiva === 'cuentas' ? '#c8102e' : '#4b5563',
              borderBottom: pestañaActiva === 'cuentas' ? '3px solid #c8102e' : 'none'
            }}
          >
            Cuentas
          </button>
          <button
            onClick={() => { setPestañaActiva('reportes'); setCargandoReporte(true); setErrorReporte(''); }}
            style={{
              padding: '10px 16px',
              border: 'none',
              background: 'none',
              fontWeight: 'bold',
              fontSize: '14px',
              cursor: 'pointer',
              color: pestañaActiva === 'reportes' ? '#c8102e' : '#4b5563',
              borderBottom: pestañaActiva === 'reportes' ? '3px solid #c8102e' : 'none'
            }}
          >
            Reportes
          </button>
        </div>

        {/* PESTAÑA 2: GESTIÓN DEL MENÚ */}
        {pestañaActiva === 'menu' && (
          <div>
            <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: '0 0 20px 0' }}>
                {editandoProductoId ? 'Editar Platillo del Menú' : 'Agregar Nuevo Platillo al Menú'}
              </h3>

              {errorProducto && (
                <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', marginBottom: '20px' }}>
                  ⚠️ {errorProducto}
                </div>
              )}

              <form onSubmit={handleGuardarProducto}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Nombre del Platillo</label>
                    <input
                      type="text"
                      value={formProducto.nombre}
                      onChange={(e) => setFormProducto({ ...formProducto, nombre: e.target.value })}
                      placeholder="Ej. Arroz con Pollo"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Categoría</label>
                    <select
                      value={formProducto.categoria}
                      onChange={(e) => setFormProducto({ ...formProducto, categoria: e.target.value })}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white' }}
                    >
                      <option value="ALMUERZOS">ALMUERZOS</option>
                      <option value="DESAYUNOS">DESAYUNOS</option>
                      <option value="SNACKS">SNACKS</option>
                      <option value="BEBIDAS">BEBIDAS</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Precio</label>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <span style={{
                        backgroundColor: '#f3f4f6',
                        border: '1px solid #d1d5db',
                        borderRight: 'none',
                        padding: '9px 12px',
                        borderRadius: '6px 0 0 6px',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        color: '#374151',
                        userSelect: 'none'
                      }}>
                        S/
                      </span>
                      <input
                        type="number"
                        step="0.10"
                        min="0"
                        value={formProducto.precioNum}
                        onChange={(e) => setFormProducto({ ...formProducto, precioNum: e.target.value })}
                        placeholder="10.00"
                        style={{ flex: 1, padding: '9px 12px', borderRadius: '0 6px 6px 0', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Ruta de Imagen</label>
                    <input
                      type="text"
                      value={formProducto.imagen}
                      onChange={(e) => setFormProducto({ ...formProducto, imagen: e.target.value })}
                      placeholder="/img/menu-ejecutivo.jpg"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    type="submit"
                    style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
                  >
                    {editandoProductoId ? 'Guardar Cambios' : 'Agregar Al Menú'}
                  </button>
                  {editandoProductoId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditandoProductoId(null);
                        setErrorProducto('');
                        setFormProducto({ nombre: '', categoria: 'ALMUERZOS', precioNum: '10.00', imagen: '/img/menu-ejecutivo.jpg' });
                      }}
                      style={{ backgroundColor: '#6b7280', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* TABLA PRODUCTOS */}
            <div style={{ backgroundColor: 'white', borderRadius: '12px', border: '1px solid #e5e7eb', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <h3 style={{ padding: '16px 20px', fontSize: '16px', fontWeight: 'bold', color: '#111827', borderBottom: '1px solid #e5e7eb', margin: 0 }}>
                Catálogo de Platillos Activos ({productos.length})
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb', color: '#4b5563' }}>
                    <th style={{ padding: '12px 16px' }}>Plato</th>
                    <th style={{ padding: '12px 16px' }}>Categoría</th>
                    <th style={{ padding: '12px 16px' }}>Precio</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productos.map((p) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img src={p.imagen} alt={p.nombre} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} />
                        {p.nombre}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold' }}>
                          {p.categoria}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: 'bold', color: '#c8102e' }}>{p.precio}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <button
                          onClick={() => handleEditarProductoClick(p)}
                          style={{ backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', marginRight: '6px' }}
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => onEliminarProducto(p.id)}
                          style={{ backgroundColor: '#dc2626', color: 'white', border: 'none', padding: '5px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {pestañaActiva === 'semana' && (
          <MenuSemana productos={productos} />
        )}

        {pestañaActiva === 'tandas' && (
          <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: '0 0 8px 0' }}>
              Crear nueva tanda
            </h3>
            <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '20px' }}>
              Registra un horario de entrega con su cupo máximo.
            </p>

            {mensajeTanda && (
              <div style={{
                backgroundColor: errorTanda ? '#fee2e2' : '#f0fdf4',
                border: errorTanda ? '1px solid #fca5a5' : '1px solid #bbf7d0',
                color: errorTanda ? '#b91c1c' : '#15803d',
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '13px',
                marginBottom: '20px'
              }}>
                {mensajeTanda}
              </div>
            )}

            <form onSubmit={handleCrearTanda} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Fecha y hora de entrega</label>
                <input
                  type="datetime-local"
                  value={formTanda.horaEntrega}
                  onChange={(e) => setFormTanda({ ...formTanda, horaEntrega: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Cupo máximo</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={formTanda.cupoMax}
                  onChange={(e) => setFormTanda({ ...formTanda, cupoMax: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Cierre (minutos antes)</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={formTanda.cierre}
                  onChange={(e) => setFormTanda({ ...formTanda, cierre: e.target.value })}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button
                  type="submit"
                  style={{ backgroundColor: '#c8102e', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
                >
                  Crear Tanda
                </button>
              </div>
            </form>

            {/* Listado de tandas del día */}
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: '0 0 8px 0' }}>Franjas del día</h3>
            <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '20px' }}>
              Tandas registradas en la fecha elegida con su cupo de recojo.
            </p>
            <input
              type="date"
              aria-label="Fecha de las tandas"
              value={fechaTandas}
              onChange={(e) => e.target.value && setFechaTandas(e.target.value)}
              style={{ padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', marginBottom: '16px' }}
            />

            {cargandoTandas && <p style={{ color: '#6b7280', fontSize: '14px' }}>Cargando tandas...</p>}
            {errorTandas && (
              <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', marginBottom: '20px' }}>
                {errorTandas}
              </div>
            )}

            {!cargandoTandas && !errorTandas && (
              tandas.length === 0 ? (
                <p style={{ color: '#6b7280', fontSize: '14px' }}>No hay tandas registradas para esta fecha.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {tandas.map((t) => (
                    <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: '6px', backgroundColor: '#f9fafb' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#111827' }}>{formatearFechaHora(t.hora_entrega)}</div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>
                          Cupo: {t.cupo_max} | Usados: {t.cupos_usados} | Disponibles: {t.cupos_disponibles} | Cierre: {t.cierre_minutos_antes} min
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleEliminarTanda(t.id)}
                        style={{ backgroundColor: '#fee2e2', color: '#b91c1c', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                      >
                        Eliminar
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}

        {pestañaActiva === 'cuentas' && (
          <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: '0 0 8px 0' }}>
              Gestión de Cuentas
            </h3>
            <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '20px' }}>
              Administra las cuentas de usuario y su estado.
            </p>

            {cargandoUsuarios && <p style={{ color: '#6b7280', fontSize: '14px' }}>Cargando cuentas...</p>}
            {errorUsuarios && (
              <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', marginBottom: '20px' }}>
                {errorUsuarios}
              </div>
            )}

            {!cargandoUsuarios && !errorUsuarios && (
              usuarios.length === 0 ? (
                <p style={{ color: '#6b7280', fontSize: '14px' }}>No hay cuentas registradas.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {usuarios.map((u) => (
                    <div key={u.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: '6px', backgroundColor: '#f9fafb' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#111827' }}>
                          {u.nombre} <span style={{ fontSize: '12px', color: '#6b7280' }}>({u.email})</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#6b7280' }}>
                          Rol: {u.rol}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleEditarUsuarioClick(u)}
                        style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px', marginRight: '8px' }}
                      >
                        Editar
                      </button>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}

            {usuarioEditando && (
              <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb', marginTop: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: '0 0 16px 0' }}>
                  Editar Cuenta
                </h3>
                <form onSubmit={handleActualizarUsuario}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Nombre</label>
                      <input type="text" value={usuarioEditando.nombre} onChange={(e) => setUsuarioEditando({ ...usuarioEditando, nombre: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Email</label>
                      <input type="email" value={usuarioEditando.email} onChange={(e) => setUsuarioEditando({ ...usuarioEditando, email: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Nueva contraseña (opcional)</label>
                      <input type="password" value={usuarioEditando.password} onChange={(e) => setUsuarioEditando({ ...usuarioEditando, password: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Rol</label>
                      <select value={usuarioEditando.rol} onChange={(e) => setUsuarioEditando({ ...usuarioEditando, rol: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white' }}>
                        <option value="ALUMNO">ALUMNO</option>
                        <option value="COCINA">COCINA</option>
                        <option value="ATENCION">ATENCION</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="SUSPENDIDO">SUSPENDIDO</option>
                      </select>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                    <button type="submit" disabled={guardandoUsuario} style={{ backgroundColor: '#c8102e', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Guardar</button>
                    <button type="button" onClick={() => setUsuarioEditando(null)} style={{ backgroundColor: '#f3f4f6', color: '#374151', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
                  </div>
                </form>
          </div>
        )}

        {pestañaActiva === 'reportes' && (
          <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: 0 }}>
                Reportes del backend
              </h3>
              <button
                onClick={() => { setCargandoReporte(true); setErrorReporte(''); setRefrescarReporte((n) => n + 1); }}
                style={{ backgroundColor: '#374151', color: 'white', border: 'none', padding: '7px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
              >
                Actualizar
              </button>
            </div>

            {errorReporte && (
              <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px' }}>
                {errorReporte}
              </div>
            )}

            {cargandoReporte && <p style={{ color: '#6b7280', fontSize: '13px' }}>Cargando reportes...</p>}

            {reportes && !cargandoReporte && (
              <>
                <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '16px' }}>
                  Periodo: {reportes.resumen?.desde} a {reportes.resumen?.hasta}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                  <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', padding: '16px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#166534', fontWeight: 'bold' }}>INGRESOS ENTREGADOS</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#15803d', marginTop: '4px' }}>
                      S/ {Number(reportes.resumen?.ventas?.ingresos || 0).toFixed(2)}
                    </div>
                  </div>
                  <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', padding: '16px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#1e40af', fontWeight: 'bold' }}>PEDIDOS</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1d4ed8', marginTop: '4px' }}>
                      {reportes.resumen?.pedidos?.total ?? 0}
                    </div>
                  </div>
                  <div style={{ backgroundColor: '#fefce8', border: '1px solid #fde68a', padding: '16px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#92400e', fontWeight: 'bold' }}>ENTREGADOS</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#b45309', marginTop: '4px' }}>
                      {reportes.resumen?.pedidos?.entregados ?? 0}
                    </div>
                  </div>
                  <div style={{ backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', padding: '16px', borderRadius: '8px' }}>
                    <div style={{ fontSize: '12px', color: '#5b21b6', fontWeight: 'bold' }}>TICKET PROMEDIO</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#7c3aed', marginTop: '4px' }}>
                      S/ {Number(reportes.resumen?.ventas?.ticket_promedio || 0).toFixed(2)}
                    </div>
                  </div>
                </div>

                <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#374151', margin: '0 0 12px 0' }}>Ventas por día</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
                  {reportes.ventas?.serie?.map((f) => (
                    <div key={f.periodo} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '10px 14px', backgroundColor: '#f9fafb', borderRadius: '6px' }}>
                      <span>{f.periodo}</span>
                      <span style={{ fontWeight: 'bold' }}>{f.pedidos} pedidos · S/ {Number(f.ingresos || 0).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#374151', margin: '0 0 12px 0' }}>Top productos</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {reportes.productos?.items?.map((item) => (
                    <div key={item.producto_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '10px 14px', backgroundColor: '#f9fafb', borderRadius: '6px' }}>
                      <span>{item.nombre}</span>
                      <span style={{ fontWeight: 'bold' }}>{item.unidades} und. · S/ {Number(item.ingresos || 0).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
      <StaffChatBubble />
    </div>
  );
}
