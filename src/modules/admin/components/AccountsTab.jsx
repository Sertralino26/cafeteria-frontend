import React, { useEffect, useState } from 'react';
import { api } from '@/core/http/api';

export default function AccountsTab() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);
  const [errorUsuarios, setErrorUsuarios] = useState('');
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [guardandoUsuario, setGuardandoUsuario] = useState(false);

  useEffect(() => {
    let activo = true;

    const cargar = async () => {
      setCargandoUsuarios(true);
      setErrorUsuarios('');
      try {
        const data = await api.getUsuarios();
        if (activo) setUsuarios(Array.isArray(data) ? data : []);
      } catch (error) {
        if (activo) setErrorUsuarios(error.message || 'No se pudieron cargar las cuentas.');
      } finally {
        if (activo) setCargandoUsuarios(false);
      }
    };
    cargar();

    return () => { activo = false; };
  }, []);

  const handleEditarUsuarioClick = (u) => {
    setUsuarioEditando({ id: u.id, nombre: u.nombre, email: u.email, password: '', rol: u.rol });
  };

  const handleActualizarUsuario = async (e) => {
    e.preventDefault();
    if (!usuarioEditando) return;
    setGuardandoUsuario(true);
    try {
      await api.actualizarUsuario(usuarioEditando.id, {
        nombre: usuarioEditando.nombre,
        email: usuarioEditando.email,
        password: usuarioEditando.password || undefined,
        rol: usuarioEditando.rol
      });
      const data = await api.getUsuarios();
      setUsuarios(Array.isArray(data) ? data : []);
      setUsuarioEditando(null);
    } catch (error) {
      setErrorUsuarios(error.message || 'No se pudo actualizar la cuenta.');
    } finally {
      setGuardandoUsuario(false);
    }
  };

  return (
    <>
      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: '0 0 8px 0' }}>
          Gestión de Cuentas
        </h3>
        <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '20px' }}>
          Administra las cuentas de usuario y su estado.
        </p>

        {cargandoUsuarios && <p style={{ color: '#6b7280', fontSize: '14px' }}>Cargando cuentas...</p>}
        {errorUsuarios && (
          <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', color: '#b91c1c', padding: '10px 14px', borderRadius: '6px', fontSize: '13px', marginBottom: '20px' }}>
            {errorUsuarios}
          </div>
        )}

        {!cargandoUsuarios && !errorUsuarios && (
          usuarios.length === 0 ? (
            <p style={{ color: '#6b7280', fontSize: '14px' }}>No hay cuentas registradas.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {usuarios.map((u) => (
                <div key={u.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', border: '1px solid #e5e7eb', borderRadius: '6px', backgroundColor: '#f9fafb' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#111827' }}>
                      {u.nombre} <span style={{ fontSize: '12px', color: '#6b7280' }}>({u.email})</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>
                      Rol: {u.rol}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleEditarUsuarioClick(u)}
                    style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', border: 'none', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px', marginRight: '8px' }}
                  >
                    Editar
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {usuarioEditando && (
        <div style={{ backgroundColor: '#f9fafb', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb', marginTop: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 'bold', color: '#111827', margin: '0 0 16px 0' }}>
            Editar Cuenta
          </h3>
          <form onSubmit={handleActualizarUsuario}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Nombre</label>
                <input type="text" value={usuarioEditando.nombre} onChange={(e) => setUsuarioEditando({ ...usuarioEditando, nombre: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Email</label>
                <input type="email" value={usuarioEditando.email} onChange={(e) => setUsuarioEditando({ ...usuarioEditando, email: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Nueva contraseña (opcional)</label>
                <input type="password" value={usuarioEditando.password} onChange={(e) => setUsuarioEditando({ ...usuarioEditando, password: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px' }}>Rol</label>
                <select value={usuarioEditando.rol} onChange={(e) => setUsuarioEditando({ ...usuarioEditando, rol: e.target.value })} style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white' }}>
                  <option value="ALUMNO">ALUMNO</option>
                  <option value="COCINA">COCINA</option>
                  <option value="ATENCION">ATENCION</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUSPENDIDO">SUSPENDIDO</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <button type="submit" disabled={guardandoUsuario} style={{ backgroundColor: '#c8102e', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Guardar</button>
              <button type="button" onClick={() => setUsuarioEditando(null)} style={{ backgroundColor: '#f3f4f6', color: '#374151', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
