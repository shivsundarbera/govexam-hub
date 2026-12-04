'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store';

/** Rehydrate persisted auth state after mount to avoid SSR/client HTML mismatch. */
export function AuthHydration() {
  useEffect(() => {
    const finish = () => useAuthStore.getState().setHasHydrated(true);

    if (useAuthStore.persist.hasHydrated()) {
      finish();
      return;
    }

    const unsub = useAuthStore.persist.onFinishHydration(finish);
    useAuthStore.persist.rehydrate();

    return unsub;
  }, []);

  return null;
}
