import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/core/auth/client';
import { apiGet } from '@/lib/api-client';

export interface GenerationCredits {
  balance: number;
  hasPaidCredits: boolean;
}

/** Recheck payment and balance before uploading references or creating a task. */
export function useGenerationAccess() {
  const { data: session, isPending: isSessionPending } = useSession();
  const queryClient = useQueryClient();
  const check = useMutation({
    mutationFn: async (requiredCredits: number) => {
      if (!session?.user) return false;

      const credits = await queryClient.fetchQuery({
        queryKey: ['user-credits', 'balance', session.user.id],
        queryFn: () => apiGet<GenerationCredits>('/api/credits'),
        staleTime: 0,
      });
      return credits.hasPaidCredits && credits.balance >= requiredCredits;
    },
  });

  return {
    checkAccess: check.mutateAsync,
    isCheckingAccess: isSessionPending || check.isPending,
  };
}
