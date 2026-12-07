import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { servicesApi } from '@/features/services/api/servicesApi';
import type { ServiceInput } from '@/types/database';

export function useServices(onlyActive = false) {
  return useQuery({
    queryKey: queryKeys.services.list(onlyActive),
    queryFn: () => servicesApi.list(onlyActive),
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ServiceInput) => servicesApi.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.services.all });
    },
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ServiceInput> }) =>
      servicesApi.update(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.services.all });
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => servicesApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.services.all });
      // Borrar un servicio afecta a las citas que lo referencian.
      void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
    },
  });
}
