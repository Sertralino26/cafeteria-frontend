import React, { useEffect, useRef, useState } from 'react';
import { socket, enviarChat, getChatHistorial } from '@/core/socket/socketClient';

export default function ChatPanel() {
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState('');
  const contenedorMensajesRef = useRef(null);

  useEffect(() => {
    const cargar = () => setMensajes(getChatHistorial());
    cargar();
    const clave = (m) => m?.id ?? `${m?.ts}-${m?.texto}`;
    const onHistorial = (data) =>
      setMensajes((prev) =>
        (Array.isArray(data) ? data : []).filter(
          (m) => !prev.some((x) => (x?.id ?? `${x?.ts}-${x?.texto}`) === clave(m))
        )
      );
    const onMensaje = (msg) =>
      setMensajes((prev) =>
        prev.some((x) => (x?.id ?? `${x?.ts}-${x?.texto}`) === (msg?.id ?? `${msg?.ts}-${msg?.texto}`))
          ? prev
          : [...prev, msg]
      );
    socket.on('chat:historial', onHistorial);
    socket.on('chat:mensaje', onMensaje);
    return () => {
      socket.off('chat:historial', onHistorial);
      socket.off('chat:mensaje', onMensaje);
    };
  }, []);

  useEffect(() => {
    const el = contenedorMensajesRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [mensajes]);

  const enviar = (e) => {
    e.preventDefault();
    const t = String(texto || '').trim();
    if (!t) return;
    enviarChat(t);
    setTexto('');
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 20px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: '0 0 4px 0' }}>Chat Staff</h1>
      <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '24px' }}>Sala de chat para COCINA, ATENCION y ADMIN.</p>

      <div ref={contenedorMensajesRef} style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', marginBottom: '24px', minHeight: '300px', maxHeight: '400px', overflowY: 'auto' }}>
        {mensajes.length === 0 ? (
          <h3 style={{ color: '#374151', margin: 0 }}>No hay mensajes</h3>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {mensajes.map((m, i) => (
              <div key={i} style={{ fontSize: '14px', color: '#111827' }}>
                <strong>{m.de}</strong>: {m.texto}
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={enviar} style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe un mensaje..."
          style={{ flex: 1, padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px' }}
        />
        <button type="submit" style={{ backgroundColor: '#c8102e', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>
          Enviar
        </button>
      </form>
    </div>
  );
}