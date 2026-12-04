import { useAuthStore } from '@/lib/store';

export function useAuthReady() {
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const setAuth = useAuthStore((s) => s.setAuth);

  return { hasHydrated, user, token, logout, setAuth, ready: hasHydrated };
}
