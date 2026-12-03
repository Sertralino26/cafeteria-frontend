import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { getToken } from '../http/client';
import { api } from '../http/api';
import { normalizarRol } from '@/shared/utils/roles';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [rol, setRol] = useState(null);
  const [cargando, setCargando] = useState(Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) {
      setCargando(false);
      return;
    }

    let activo = true;

    const restaurarSesion = async () => {
      try {
        const u = await api.me();
        if (!activo) return;
        setUsuario(u);
        setRol(normalizarRol(u.rol));
      } catch {
        api.logout();
        if (!activo) return;
        setUsuario(null);
        setRol(null);
      } finally {
        if (activo) setCargando(false);
      }
    };

    restaurarSesion();

    return () => { activo = false; };
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.login(email, password);
    setUsuario(res.usuario);
    setRol(normalizarRol(res.usuario.rol));
    return res;
  }, []);

  const logout = useCallback(() => {
    api.logout();
    setUsuario(null);
    setRol(null);
  }, []);

  const value = useMemo(
    () => ({ usuario, rol, cargando, login, logout }),
    [usuario, rol, cargando, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
