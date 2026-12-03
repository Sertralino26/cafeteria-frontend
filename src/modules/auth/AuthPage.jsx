import React, { useState } from 'react';
import { api } from '@/core/http/api';

export default function AuthPage({ onLogin }) {
  const [modoRegistro, setModoRegistro] = useState(false);

  // Estado Login
  const [codigoLogin, setCodigoLogin] = useState('');
  const [passwordLogin, setPasswordLogin] = useState('');
  const [errorLogin, setErrorLogin] = useState('');

  const [nombreRegistro, setNombreRegistro] = useState('');
  const [emailRegistro, setEmailRegistro] = useState('');
  const [passwordRegistro, setPasswordRegistro] = useState('');
  const [confirmarPasswordRegistro, setConfirmarPasswordRegistro] = useState('');
  const [errorRegistro, setErrorRegistro] = useState('');
  const [exitoRegistro, setExitoRegistro] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorLogin('');

    if (!codigoLogin || !passwordLogin) {
      setErrorLogin('Ingresa tu Correo y contraseña.');
      return;
    }

    const resultado = await onLogin(codigoLogin.trim(), passwordLogin.trim());
    if (!resultado?.exito) {
      const mensaje = resultado?.error || 'Correo o contraseña incorrectos.';
      const esSuspension = /suspend/i.test(mensaje);
      setErrorLogin(
        esSuspension
          ? 'Tu cuenta está suspendida. No puedes iniciar sesión en este momento.'
          : mensaje
      );
    }
  };

  const handleRegistroSubmit = async (e) => {
    e.preventDefault();
    setErrorRegistro('');
    setExitoRegistro('');

    if (!nombreRegistro || !emailRegistro || !passwordRegistro || !confirmarPasswordRegistro) {
      setErrorRegistro('Por favor completa todos los campos.');
      return;
    }

    if (passwordRegistro !== confirmarPasswordRegistro) {
      setErrorRegistro('Las contraseñas no coinciden.');
      return;
    }

    try {
      await api.registro(nombreRegistro.trim(), emailRegistro.trim().toLowerCase(), passwordRegistro);
      setExitoRegistro('Cuenta creada. Ya puedes iniciar sesión con tu correo y contraseña.');
      setNombreRegistro('');
      setEmailRegistro('');
      setPasswordRegistro('');
      setConfirmarPasswordRegistro('');
    } catch (error) {
      setErrorRegistro(error.message || 'No se pudo completar el registro.');
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f8f9fa',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        padding: '32px',
        width: '100%',
        maxWidth: '400px'
      }}>
        {/* LOGO */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <span style={{
            backgroundColor: '#c8102e',
            color: 'white',
            fontWeight: 'bold',
            padding: '8px 16px',
            borderRadius: '6px',
            fontSize: '18px',
            display: 'inline-block'
          }}>
            SmartFood UTP
          </span>
        </div>

        {modoRegistro ? (
          <form onSubmit={handleRegistroSubmit}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#111827', margin: '0 0 6px 0', textAlign: 'center' }}>
              Crear Cuenta
            </h2>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 20px 0', textAlign: 'center' }}>
              Regístrate con tu correo institucional
            </p>

            {errorRegistro && (
              <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>
                {errorRegistro}
              </div>
            )}

            {exitoRegistro && (
              <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#15803d', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px', textAlign: 'center', fontWeight: '500' }}>
                {exitoRegistro}
              </div>
            )}

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                Nombre completo
              </label>
              <input
                type="text"
                value={nombreRegistro}
                onChange={(e) => setNombreRegistro(e.target.value)}
                placeholder="Ej. Ana Pérez"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                Correo
              </label>
              <input
                type="email"
                value={emailRegistro}
                onChange={(e) => setEmailRegistro(e.target.value)}
                placeholder="nombre@utp.edu.pe"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                Contraseña
              </label>
              <input
                type="password"
                value={passwordRegistro}
                onChange={(e) => setPasswordRegistro(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                Confirmar Contraseña
              </label>
              <input
                type="password"
                value={confirmarPasswordRegistro}
                onChange={(e) => setConfirmarPasswordRegistro(e.target.value)}
                placeholder="Repite tu contraseña"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                backgroundColor: '#16a34a',
                color: 'white',
                border: 'none',
                padding: '11px',
                borderRadius: '6px',
                fontWeight: 'bold',
                fontSize: '14px',
                cursor: 'pointer',
                marginBottom: '16px'
              }}
            >
              Registrarse
            </button>

            <div style={{ textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => { setModoRegistro(false); setErrorRegistro(''); setExitoRegistro(''); }}
                style={{ background: 'none', border: 'none', color: '#4b5563', fontSize: '13px', cursor: 'pointer', fontWeight: '500' }}
              >
                &larr; Volver a Iniciar Sesión
              </button>
            </div>
          </form>
        ) : (
          /* FORMULARIO LOGIN */
          <form onSubmit={handleLoginSubmit}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#111827', margin: '0 0 6px 0', textAlign: 'center' }}>
              Iniciar Sesión
            </h2>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 20px 0', textAlign: 'center' }}>
              Ingresa tus credenciales para acceder a la plataforma
            </p>

            {errorLogin && (
              <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>
                ⚠️ {errorLogin}
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                Correo
              </label>
              <input
                type="text"
                value={codigoLogin}
                onChange={(e) => setCodigoLogin(e.target.value.toUpperCase())}
                placeholder="nombre@utp.edu.pe"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>
                Contraseña
              </label>
              <input
                type="password"
                value={passwordLogin}
                onChange={(e) => setPasswordLogin(e.target.value)}
                placeholder="••••••••"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }}
              />
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                backgroundColor: '#c8102e',
                color: 'white',
                border: 'none',
                padding: '11px',
                borderRadius: '6px',
                fontWeight: 'bold',
                fontSize: '14px',
                cursor: 'pointer',
                marginBottom: '16px'
              }}
            >
              Ingresar al Sistema
            </button>

            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              <button
                type="button"
                onClick={() => { setModoRegistro(true); setErrorLogin(''); }}
                style={{ background: 'none', border: 'none', color: '#16a34a', fontSize: '13px', cursor: 'pointer', fontWeight: '600' }}
              >
                ¿No tienes cuenta? Regístrate aquí
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}