import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { dashboardApi } from '@/features/dashboard/api/dashboardApi';

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats,
    queryFn: dashboardApi.stats,
    refetchInterval: 1000 * 60, // se refresca cada minuto
  });
}
