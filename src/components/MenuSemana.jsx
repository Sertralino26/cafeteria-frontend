import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../services/api';

const aISO = (d) => {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
};

const aFecha = (iso) => new Date(`${iso}T00:00:00`);

const sumarDias = (iso, n) => {
  const d = aFecha(iso);
  d.setDate(d.getDate() + n);
  return aISO(d);
};

// Lunes de la semana actual, en hora local
const lunesActual = () => {
  const hoy = new Date();
  return sumarDias(aISO(hoy), -((hoy.getDay() + 6) % 7));
};

const formato = (iso, opciones) => aFecha(iso).toLocaleDateString('es-PE', opciones);
const nombreDia = (iso) => {
  const n = formato(iso, { weekday: 'long' });
  return n.charAt(0).toUpperCase() + n.slice(1);
};
const fechaCorta = (iso) => formato(iso, { day: 'numeric', month: 'short' });

const mismoId = (a, b) => Number(a) === Number(b);

const boton = (fondo, color = 'white', borde = fondo) => ({
  backgroundColor: fondo, color, border: `1px solid ${borde}`, padding: '9px 16px',
  borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px',
});

const ESTILOS = {
  contenedor: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb' },
  titulo: { fontSize: '18px', fontWeight: 'bold', color: '#111827', margin: '0 0 4px 0' },
  texto: { color: '#6b7280', fontSize: '13px', margin: '0 0 16px 0' },
  aviso: (fondo, borde, color) => ({ backgroundColor: fondo, border: `1px solid ${borde}`, color, padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '12px' }),
  barra: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '16px' },
  rango: { fontSize: '14px', color: '#111827', fontWeight: 'bold', marginLeft: '8px' },
  lista: { display: 'flex', flexDirection: 'column', gap: '14px' },
  fila: (esHoy, pendiente) => ({
    border: `1px solid ${esHoy ? '#c8102e' : '#e5e7eb'}`,
    borderLeft: `5px solid ${pendiente ? '#d97706' : esHoy ? '#c8102e' : '#d1d5db'}`,
    borderRadius: '10px', backgroundColor: '#f9fafb', padding: '14px 16px',
  }),
  cabecera: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' },
  cabeceraInfo: { display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' },
  etiqueta: (fondo, color) => ({ backgroundColor: fondo, color, fontSize: '11px', fontWeight: 'bold', padding: '3px 8px', borderRadius: '999px' }),
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))', gap: '10px' },
  tarjeta: { backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '10px', minWidth: 0 },
  tarjetaArriba: { display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' },
  img: { width: '48px', height: '48px', objectFit: 'cover', borderRadius: '8px', backgroundColor: '#f3f4f6', flexShrink: 0 },
  nombre: { fontSize: '13px', fontWeight: 'bold', color: '#111827', overflowWrap: 'anywhere' },
  tarjetaAbajo: { display: 'flex', alignItems: 'center', gap: '8px' },
  stockLabel: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#4b5563', flex: 1, minWidth: 0 },
  stockInput: { width: '100%', minWidth: 0, padding: '6px 8px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '13px' },
  vacio: { border: '1px dashed #d1d5db', borderRadius: '8px', padding: '16px', textAlign: 'center', color: '#6b7280', fontSize: '13px' },
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', zIndex: 50 },
  modal: { backgroundColor: 'white', padding: '20px', borderRadius: '12px', width: '100%', maxWidth: '520px', maxHeight: '80vh', display: 'flex', flexDirection: 'column' },
  modalLista: { overflowY: 'auto', flex: 1, margin: '12px 0' },
  opcion: (marcado) => ({ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', border: `1px solid ${marcado ? '#c8102e' : '#e5e7eb'}`, borderRadius: '8px', marginBottom: '8px', cursor: 'pointer', fontSize: '13px' }),
};

export default function MenuSemana({ productos = [] }) {
  const [inicio, setInicio] = useState(lunesActual);
  const [semana, setSemana] = useState(null);
  const [edit, setEdit] = useState({});
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [selector, setSelector] = useState(null); // fecha
  const [busqueda, setBusqueda] = useState('');
  const [copia, setCopia] = useState(null); // { desde, destinos }

  const pendientes = Object.keys(edit).length;
  const hoy = aISO(new Date());

  const cargarSemana = async (desde) => {
    setCargando(true);
    setError('');
    try {
      const data = await api.getMenuSemana(desde);
      setSemana(data);
    } catch (e) {
      setSemana(null);
      setError(e.message || 'No se pudo cargar la semana.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarSemana(inicio);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const irASemana = (desde) => {
    if (pendientes && !window.confirm('Tienes cambios sin guardar. ¿Descartarlos?')) return;
    setEdit({});
    setMensaje('');
    setInicio(desde);
    cargarSemana(desde);
  };

  const itemsDe = (fecha) =>
    edit[fecha] ?? semana?.dias?.find((d) => d.fecha === fecha)?.items ?? [];

  const dias = useMemo(
    () => Array.from({ length: 7 }, (_, i) => sumarDias(inicio, i)),
    [inicio]
  );

  const cambiarDia = (fecha, items) => {
    setMensaje('');
    setEdit((prev) => ({ ...prev, [fecha]: items }));
  };

  const quitar = (fecha, id) =>
    cambiarDia(fecha, itemsDe(fecha).filter((i) => !mismoId(i.producto_id, id)));

  const cambiarStock = (fecha, id, valor) =>
    cambiarDia(fecha, itemsDe(fecha).map((i) =>
      mismoId(i.producto_id, id) ? { ...i, stock: valor === '' ? null : Number(valor) } : i
    ));

  const alternarProducto = (fecha, p) => {
    const items = itemsDe(fecha);
    if (items.some((i) => mismoId(i.producto_id, p.id))) {
      quitar(fecha, p.id);
    } else {
      cambiarDia(fecha, [...items, {
        producto_id: Number(p.id), stock: null, nombre: p.nombre, imagen_url: p.imagen_url,
      }]);
    }
  };

  const alternarDestino = (fecha) =>
    setCopia((c) => ({
      ...c,
      destinos: c.destinos.includes(fecha)
        ? c.destinos.filter((f) => f !== fecha)
        : [...c.destinos, fecha],
    }));

  const aplicarCopia = () => {
    const origen = itemsDe(copia.desde);
    setEdit((prev) => {
      const nuevo = { ...prev };
      copia.destinos.forEach((f) => { nuevo[f] = origen.map((i) => ({ ...i })); });
      return nuevo;
    });
    setMensaje(`Menú copiado a ${copia.destinos.length} día(s). Falta guardar.`);
    setCopia(null);
  };

  const guardar = async () => {
    setCargando(true);
    setError('');
    setMensaje('');
    try {
      const cambios = Object.entries(edit).map(([fecha, items]) => ({
        fecha,
        items: items.map(({ producto_id, stock }) => ({ producto_id, stock })),
      }));
      await api.updateMenuSemana(cambios);
      const data = await api.getMenuSemana(inicio);
      setSemana(data);
      setEdit({});
      setMensaje(`Cambios guardados en ${cambios.length} día(s).`);
    } catch (e) {
      setError(e.message || 'No se pudo guardar. Tus cambios siguen en pantalla.');
    } finally {
      setCargando(false);
    }
  };

  const abrirSelector = (fecha) => {
    setBusqueda('');
    setSelector(fecha);
  };

  const filtrados = productos.filter((p) =>
    (p.nombre || '').toLowerCase().includes(busqueda.toLowerCase())
  );

  const renderDia = (fecha) => {
    const items = itemsDe(fecha);
    const pendiente = Boolean(edit[fecha]);
    const esHoy = fecha === hoy;
    return (
      <section key={fecha} style={ESTILOS.fila(esHoy, pendiente)}>
        <div style={ESTILOS.cabecera}>
          <div style={ESTILOS.cabeceraInfo}>
            <strong style={{ fontSize: '15px', color: '#111827' }}>{nombreDia(fecha)}</strong>
            <span style={{ fontSize: '13px', color: '#6b7280' }}>{fechaCorta(fecha)}</span>
            <span style={ESTILOS.etiqueta('#e5e7eb', '#374151')}>{items.length} producto(s)</span>
            {esHoy && <span style={ESTILOS.etiqueta('#fee2e2', '#b91c1c')}>Hoy</span>}
            {pendiente && <span style={ESTILOS.etiqueta('#fef3c7', '#92400e')}>Sin guardar</span>}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" disabled={!items.length} onClick={() => setCopia({ desde: fecha, destinos: [] })}
              style={{ ...boton('white', '#374151', '#d1d5db'), opacity: items.length ? 1 : 0.5 }}>
              Copiar a...
            </button>
            <button type="button" onClick={() => abrirSelector(fecha)} style={boton('#c8102e')}>+ Agregar</button>
          </div>
        </div>

        {items.length === 0 ? (
          <div style={ESTILOS.vacio}>Sin productos para este día.</div>
        ) : (
          <div style={ESTILOS.grid}>
            {items.map((it) => (
              <div key={it.producto_id} style={ESTILOS.tarjeta}>
                <div style={ESTILOS.tarjetaArriba}>
                  {it.imagen_url
                    ? <img src={it.imagen_url} alt="" style={ESTILOS.img} />
                    : <div style={ESTILOS.img} />}
                  <div style={{ minWidth: 0 }}>
                    <div style={ESTILOS.nombre}>{it.nombre}</div>
                    {it.agotado && !pendiente && <span style={ESTILOS.etiqueta('#fef3c7', '#92400e')}>Agotado</span>}
                  </div>
                </div>
                <div style={ESTILOS.tarjetaAbajo}>
                  <label style={ESTILOS.stockLabel}>
                    Stock
                    <input type="number" min="0" placeholder="Sin límite" value={it.stock ?? ''}
                      onChange={(e) => cambiarStock(fecha, it.producto_id, e.target.value)}
                      style={ESTILOS.stockInput} />
                  </label>
                  <button type="button" onClick={() => quitar(fecha, it.producto_id)}
                    aria-label={`Quitar ${it.nombre}`} style={boton('white', '#b91c1c', '#fca5a5')}>
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  };

  return (
    <div style={ESTILOS.contenedor}>
      <h3 style={ESTILOS.titulo}>Menú de la semana</h3>
      <p style={ESTILOS.texto}>Arma el menú de cada día y guarda los cambios al terminar.</p>

      <div style={ESTILOS.barra}>
        <button type="button" disabled={cargando} onClick={() => irASemana(sumarDias(inicio, -7))} style={boton('white', '#374151', '#d1d5db')}>‹ Anterior</button>
        <button type="button" disabled={cargando} onClick={() => irASemana(lunesActual())}
          style={inicio === lunesActual() ? boton('#374151') : boton('white', '#374151', '#d1d5db')}>Hoy</button>
        <button type="button" disabled={cargando} onClick={() => irASemana(sumarDias(inicio, 7))} style={boton('white', '#374151', '#d1d5db')}>Siguiente ›</button>
        <span style={ESTILOS.rango}>{fechaCorta(inicio)} – {fechaCorta(sumarDias(inicio, 6))}</span>
        <button type="button" onClick={guardar} disabled={cargando || !pendientes}
          style={{ ...boton('#c8102e'), marginLeft: 'auto', opacity: pendientes && !cargando ? 1 : 0.5 }}>
          Guardar cambios{pendientes ? ` (${pendientes})` : ''}
        </button>
      </div>

      {mensaje && <div role="status" style={ESTILOS.aviso('#f0fdf4', '#bbf7d0', '#15803d')}>{mensaje}</div>}
      {error && <div role="alert" style={ESTILOS.aviso('#fee2e2', '#fca5a5', '#b91c1c')}>{error}</div>}
      {cargando && <p style={ESTILOS.texto}>Cargando...</p>}

      {!cargando && semana && <div style={ESTILOS.lista}>{dias.map(renderDia)}</div>}
      {!cargando && !semana && (
        <button type="button" onClick={() => cargarSemana(inicio)} style={boton('#374151')}>Reintentar</button>
      )}

      {selector && (
        <div style={ESTILOS.overlay}>
          <div style={ESTILOS.modal} role="dialog" aria-modal="true">
            <h3 style={ESTILOS.titulo}>Agregar productos</h3>
            <p style={ESTILOS.texto}>{nombreDia(selector)} {fechaCorta(selector)}</p>
            <input type="text" autoFocus value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar producto..." style={{ ...ESTILOS.stockInput, padding: '10px 12px' }} />
            <div style={ESTILOS.modalLista}>
              {filtrados.length === 0 && <div style={ESTILOS.vacio}>No hay productos que coincidan.</div>}
              {filtrados.map((p) => {
                const marcado = itemsDe(selector).some((i) => mismoId(i.producto_id, p.id));
                return (
                  <label key={p.id} style={ESTILOS.opcion(marcado)}>
                    <input type="checkbox" checked={marcado} onChange={() => alternarProducto(selector, p)} />
                    {p.imagen_url && <img src={p.imagen_url} alt="" style={{ ...ESTILOS.img, width: '36px', height: '36px' }} />}
                    <strong style={{ flex: 1 }}>{p.nombre}</strong>
                    <span style={{ color: '#6b7280' }}>S/ {Number(p.precio || 0).toFixed(2)}</span>
                  </label>
                );
              })}
            </div>
            <button type="button" onClick={() => setSelector(null)} style={boton('#c8102e')}>Listo</button>
          </div>
        </div>
      )}

      {copia && (
        <div style={ESTILOS.overlay}>
          <div style={ESTILOS.modal} role="dialog" aria-modal="true">
            <h3 style={ESTILOS.titulo}>Copiar menú del {nombreDia(copia.desde).toLowerCase()}</h3>
            <p style={ESTILOS.texto}>El menú de los días marcados será reemplazado.</p>
            <div style={ESTILOS.modalLista}>
              {dias.filter((f) => f !== copia.desde).map((f) => (
                <label key={f} style={ESTILOS.opcion(copia.destinos.includes(f))}>
                  <input type="checkbox" checked={copia.destinos.includes(f)} onChange={() => alternarDestino(f)} />
                  <strong style={{ flex: 1 }}>{nombreDia(f)} {fechaCorta(f)}</strong>
                  <span style={{ color: '#6b7280' }}>{itemsDe(f).length} producto(s)</span>
                </label>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setCopia(null)} style={boton('white', '#374151', '#d1d5db')}>Cancelar</button>
              <button type="button" disabled={!copia.destinos.length} onClick={aplicarCopia}
                style={{ ...boton('#c8102e'), opacity: copia.destinos.length ? 1 : 0.5 }}>Copiar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
