import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

const normalizarItemMenu = (item) => ({
  id: item.producto_id,
  nombre: item.nombre,
  descripcion: item.descripcion || '',
  categoria: String(item.categoria || 'OTROS').toUpperCase(),
  precio: `S/ ${Number(item.precio || 0).toFixed(2)}`,
  imagen: item.imagen_url || '',
  agotado: !!item.agotado
});

export default function MenuCafeteria({
  confirmado = false,
  onAgregarAlPedido
}) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('TODOS');

  useEffect(() => {
    let activo = true;

    const cargarMenu = async () => {
      try {
        const respuesta = await api.getMenu();
        const lista = Array.isArray(respuesta?.items)
          ? respuesta.items.map(normalizarItemMenu)
          : [];
        if (activo) setProductos(lista);
      } catch (err) {
        if (activo) setError(err.message || 'No se pudo cargar el menú.');
      } finally {
        if (activo) setCargando(false);
      }
    };

    cargarMenu();

    return () => { activo = false; };
  }, []);

  const categorias = ['TODOS', ...new Set(productos.map(p => p.categoria))];

  const productosFiltrados = categoriaSeleccionada === 'TODOS'
    ? productos
    : productos.filter(p => p.categoria === categoriaSeleccionada);

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 20px' }}>
      {/* Banner de confirmación */}
      {confirmado && (
        <div style={{ backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', color: '#15803d', padding: '12px 16px', borderRadius: '8px', marginBottom: '24px', fontSize: '14px' }}>
          <strong>¡Pedido confirmado!</strong> Tu solicitud ha sido enviada a la cocina.
        </div>
      )}

      {/* Título y Filtros */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: '0 0 4px 0' }}>Menú del Día</h1>
        <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 16px 0' }}>
          Selecciona tus platillos y realiza tu pedido de manera rápida y sencilla.
        </p>
        
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {categorias.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoriaSeleccionada(cat)}
              style={{
                backgroundColor: categoriaSeleccionada === cat ? '#c8102e' : '#ffffff',
                color: categoriaSeleccionada === cat ? '#ffffff' : '#374151',
                border: `1px solid ${categoriaSeleccionada === cat ? '#c8102e' : '#d1d5db'}`,
                padding: '6px 14px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {cargando && <p style={{ color: '#6b7280', fontSize: '14px' }}>Cargando menú...</p>}

      {!cargando && error && (
        <p style={{ color: '#b91c1c', fontSize: '14px' }}>{error}</p>
      )}

      {!cargando && !error && productosFiltrados.length === 0 && (
        <p style={{ color: '#6b7280', fontSize: '14px' }}>No hay productos disponibles.</p>
      )}

      {!cargando && !error && productosFiltrados.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
          {productosFiltrados.map(producto => (
            <div
              key={producto.id}
              style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              {producto.imagen && (
                <img
                  src={producto.imagen}
                  alt={producto.nombre}
                  style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                />
              )}
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-between' }}>
                <div>
                  <span style={{ backgroundColor: '#fee2e2', color: '#991b1b', fontSize: '11px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '4px', display: 'inline-block', marginBottom: '8px' }}>
                    {producto.categoria}
                  </span>
                  <h3 style={{ fontSize: '15px', fontWeight: 'bold', color: '#111827', margin: '0 0 8px 0' }}>{producto.nombre}</h3>
                  {producto.descripcion && (
                    <p style={{ color: '#6b7280', fontSize: '13px', margin: '0 0 8px 0' }}>{producto.descripcion}</p>
                  )}
                  <div style={{ color: '#c8102e', fontWeight: 'bold', fontSize: '16px', marginBottom: '16px' }}>{producto.precio}</div>
                </div>
                <button
                  onClick={() => !producto.agotado && onAgregarAlPedido(producto)}
                  disabled={producto.agotado}
                  style={{
                    width: '100%',
                    backgroundColor: producto.agotado ? '#9ca3af' : '#16a34a',
                    color: 'white',
                    border: 'none',
                    padding: '10px',
                    borderRadius: '6px',
                    fontWeight: 'bold',
                    fontSize: '13px',
                    cursor: producto.agotado ? 'not-allowed' : 'pointer'
                  }}
                >
                  {producto.agotado ? 'Agotado' : 'Agregar al Pedido'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}