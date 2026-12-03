import { AuthProvider } from '@/core/auth/AuthContext';

export default function AppProviders({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}
