import React, { useEffect, useState } from 'react';
import { api } from '@/core/http/api';
import { formatearFechaHora } from '@/shared/utils/fechas';

export default function TandasTab() {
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

  return (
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
  );
}
