import React, { useEffect, useState } from 'react';
import { api } from '@/core/http/api';

export default function ReportsTab() {
  const [reportes, setReportes] = useState(null);
  const [errorReporte, setErrorReporte] = useState('');
  const [cargandoReporte, setCargandoReporte] = useState(true);
  const [refrescarReporte, setRefrescarReporte] = useState(0);

  useEffect(() => {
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
  }, [refrescarReporte]);

  return (
    <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: 0 }}>
          Reportes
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
  );
}
