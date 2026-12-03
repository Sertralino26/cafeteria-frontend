import React, { useState } from 'react';

export default function ProductsTab({
  productos = [],
  onAgregarProducto,
  onActualizarProducto
}) {
  const [formProducto, setFormProducto] = useState({
    nombre: '',
    categoria: 'ALMUERZOS',
    precioNum: '10.00',
    imagen: ''
  });
  const [editandoProductoId, setEditandoProductoId] = useState(null);
  const [errorProducto, setErrorProducto] = useState('');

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

    setFormProducto({ nombre: '', categoria: 'ALMUERZOS', precioNum: '10.00', imagen: '' });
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

  return (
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
                placeholder="https://..."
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
                  setFormProducto({ nombre: '', categoria: 'ALMUERZOS', precioNum: '10.00', imagen: '' });
                }}
                style={{ backgroundColor: '#6b7280', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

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
                  {p.imagen && <img src={p.imagen} alt={p.nombre} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} />}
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
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
