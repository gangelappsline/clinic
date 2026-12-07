import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { appointmentsApi, type AppointmentFilters } from '@/features/appointments/api/appointmentsApi';
import type { AppointmentInput, AppointmentStatus } from '@/types/database';

export function useAppointments(filters: AppointmentFilters = {}) {
  return useQuery({
    queryKey: queryKeys.appointments.list(filters as Record<string, unknown>),
    queryFn: () => appointmentsApi.list(filters),
    placeholderData: (previous) => previous, // evita el “flash” al cambiar de día/semana
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AppointmentInput) => appointmentsApi.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
    },
  });
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentsApi.updateStatus(id, status),
    // Actualización optimista: la UI responde al instante y se reconcilia después.
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.appointments.all });
      const previous = queryClient.getQueriesData({ queryKey: queryKeys.appointments.all });

      queryClient.setQueriesData<import('@/types/database').Appointment[]>(
        { queryKey: queryKeys.appointments.all },
        (rows) => rows?.map((row) => (row.id === id ? { ...row, status } : row)),
      );

      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
    },
  });
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => appointmentsApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats });
    },
  });
}
