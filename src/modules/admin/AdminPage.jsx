import React, { useState } from 'react';
import StaffChatBubble from '@/modules/chat/StaffChatBubble';
import ProductsTab from './components/ProductsTab';
import WeekMenuTab from './components/WeekMenuTab';
import TandasTab from './components/TandasTab';
import AccountsTab from './components/AccountsTab';
import ReportsTab from './components/ReportsTab';

export default function AdminPage({
  usuario,
  productos = [],
  onCerrarSesion,
  onAgregarProducto,
  onActualizarProducto
}) {
  const [pestañaActiva, setPestañaActiva] = useState('menu');

  const nombreMostrar = typeof usuario === 'object' ? usuario?.nombre : usuario;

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
            onClick={() => { setPestañaActiva('reportes'); }}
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

        {pestañaActiva === 'menu' && (
          <ProductsTab
            productos={productos}
            onAgregarProducto={onAgregarProducto}
            onActualizarProducto={onActualizarProducto}
          />
        )}

        {pestañaActiva === 'semana' && (
          <WeekMenuTab productos={productos} />
        )}

        {pestañaActiva === 'tandas' && (
          <TandasTab />
        )}

        {pestañaActiva === 'cuentas' && (
          <AccountsTab />
        )}

        {pestañaActiva === 'reportes' && (
          <ReportsTab />
        )}
      </div>
      <StaffChatBubble />
    </div>
  );
}
