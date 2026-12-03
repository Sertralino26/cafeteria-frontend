import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config/env';
import { getToken } from '../http/client';

// autoConnect:false + auth como función => cada (re)conexión lee el token actual
export const socket = io(SOCKET_URL, {
  autoConnect: false,
  auth: (cb) => cb({ token: getToken() })
});

export const conectarSocket = () => {
  if (getToken() && !socket.connected) socket.connect();
};

export const desconectarSocket = () => {
  socket.disconnect();
  chatStaff.historial = [];
  notificarChat();
};

export const actualizarAuthSocket = () => {
  socket.disconnect();
  conectarSocket();
};

socket.on('connect_error', (err) => {
  console.warn('Socket:', err.message); // "No autorizado" => token vencido o inválido
});

// --- Chat staff: store inmutable + suscripción (sin mutar arrays) ---
const chatStaff = { historial: [], listeners: new Set() };
const notificarChat = () => chatStaff.listeners.forEach((l) => l());

export const subscribeChat = (listener) => {
  chatStaff.listeners.add(listener);
  return () => chatStaff.listeners.delete(listener);
};

// Debe devolver la MISMA referencia mientras no haya cambios
export const getChatHistorial = () => chatStaff.historial;

socket.on('chat:historial', (mensajes) => {
  chatStaff.historial = mensajes;
  notificarChat();
});

socket.on('chat:mensaje', (mensaje) => {
  chatStaff.historial = [...chatStaff.historial, mensaje];
  notificarChat();
});

export const enviarChat = (texto) =>
  new Promise((resolve) => {
    socket.timeout(5000).emit('chat:enviar', { texto }, (err, res) => {
      resolve(err ? { ok: false, error: 'Sin respuesta del servidor' } : res);
    });
  });

// Al cargar la app con sesión ya iniciada
conectarSocket();
