'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, type MembershipSummary } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useAuthReady } from '@/hooks/useAuthReady';

export function useMembership() {
  const { ready, token, user } = useAuthReady();
  const updateUser = useAuthStore((s) => s.updateUser);
  const [loading, setLoading] = useState(false);

  const membership = user?.membership ?? null;

  const refresh = useCallback(async () => {
    if (!token) return null;
    setLoading(true);
    try {
      const res = await api<{ data: MembershipSummary }>('/membership/me', { token });
      if (user) updateUser({ ...user, membership: res.data });
      return res.data;
    } finally {
      setLoading(false);
    }
  }, [token, user, updateUser]);

  useEffect(() => {
    if (ready && token && !user?.membership) {
      refresh().catch(() => {});
    }
  }, [ready, token, user?.membership, refresh]);

  const isPremium = membership?.isPremium ?? false;
  const isFree = !isPremium;

  const canUseStudyPlan = membership?.limits.studyPlan ?? false;

  const remaining = membership?.remaining ?? {
    mockTestsThisMonth: 1,
    chatMessagesToday: 5,
    fullSolutionsToday: 3,
    dailyQuizQuestions: 3,
  };

  return {
    ready,
    token,
    user,
    membership,
    loading,
    isPremium,
    isFree,
    canUseStudyPlan,
    remaining,
    refresh,
  };
}
