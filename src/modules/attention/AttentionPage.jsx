import React, { useState, useEffect } from 'react';
import { socket, enviarChat, getChatHistorial } from '@/core/socket/socketClient';
import { formatearFechaHora } from '@/shared/utils/fechas';

export default function AttentionPage({ usuario, pedidos = [], onCambiarEstado, onCerrarSesion }) {
  const nombreMostrar = typeof usuario === 'object' ? usuario?.nombre : usuario;
  const [mensajes, setMensajes] = useState(() => getChatHistorial());
  const [textoChat, setTextoChat] = useState('');
  const pedidosListos = pedidos.filter((p) => p.estado === 'LISTO');

  useEffect(() => {
    const onHistorial = (msgs) => setMensajes(msgs);
    const onMensaje = (msg) => {
      setMensajes((prev) => {
        const ultima = prev[prev.length - 1];
        if (ultima && ultima.texto === msg.texto && ultima.de === msg.de) return prev;
        return [...prev, msg];
      });
    };
    socket.on('chat:historial', onHistorial);
    socket.on('chat:mensaje', onMensaje);
    return () => {
      socket.off('chat:historial', onHistorial);
      socket.off('chat:mensaje', onMensaje);
    };
  }, []);

  const enviar = () => {
    const texto = textoChat.trim();
    if (!texto) return;
    enviarChat(texto);
    setMensajes((prev) => [...prev, { de: nombreMostrar || 'Staff', rol: 'ATENCION', texto, ts: new Date().toISOString() }]);
    setTextoChat('');
  };

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#f8f9fa', minHeight: '100vh', paddingBottom: '40px' }}>
      <header style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e5e7eb', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ backgroundColor: '#c8102e', color: 'white', fontWeight: 'bold', padding: '6px 12px', borderRadius: '6px', fontSize: '14px' }}>SmartFood UTP</span>
          <span style={{ color: '#4b7280', fontSize: '14px', fontWeight: '600' }}>Módulo de Atención</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '14px', color: '#374151' }}>
            Mostrador a cargo: <strong>{nombreMostrar || 'Mostrador'}</strong>
          </span>
          <button
            onClick={onCerrarSesion}
            style={{ backgroundColor: '#dc2626', color: 'white', border: 'none', padding: '6px 14px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: '0 0 4px 0' }}>
          Módulo de Atención
        </h1>
        <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '24px' }}>
          Gestiona las entregas de los pedidos listos.
        </p>

        {pedidosListos.length === 0 ? (
          <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '12px', textAlign: 'center', border: '1px solid #e5e7eb' }}>
            <h3 style={{ color: '#374151', margin: 0 }}>No hay pedidos listos</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {pedidosListos.map((p) => (
              <div key={p.id} style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827' }}>Pedido {p.id}</span>
                  <span style={{ fontSize: '13px', color: '#6b7280' }}>Recojo: <strong>{formatearFechaHora(p.hora_entrega)}</strong></span>
                </div>
                <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => {
                      const codigo = window.prompt('Ingresa el código de entrega del alumno');
                      if (codigo === null) return;
                      onCambiarEstado(p.id, 'ENTREGADO', codigo);
                    }}
                    style={{ backgroundColor: '#16a34a', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                  >
                    Marcar ENTREGADO
                  </button>
                  <button
                    onClick={() => onCambiarEstado(p.id, 'NO_RECOGIDO', p.codigo_entrega)}
                    style={{ backgroundColor: '#dc2626', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
                  >
                    Marcar NO_RECOGIDO
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: '24px', backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: '0 0 12px 0' }}>Chat staff</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px', maxHeight: '260px', overflowY: 'auto' }}>
            {mensajes.length === 0 ? (
              <p style={{ color: '#6b7280', fontSize: '13px', margin: 0 }}>Sin mensajes todavía.</p>
            ) : (
              mensajes.map((m, idx) => (
                <div key={idx} style={{ fontSize: '13px', color: '#374151', backgroundColor: '#eef2ff', padding: '8px 12px', borderRadius: '14px', maxWidth: '85%' }}>
                  <strong>{m.de}</strong>: {m.texto}
                </div>
              ))
            )}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={textoChat}
              onChange={(e) => setTextoChat(e.target.value)}
              placeholder="Mensaje al staff..."
              style={{ flex: 1, padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
            />
            <button
              onClick={enviar}
              style={{ backgroundColor: '#c8102e', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}
            >
              Enviar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
