import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/queryClient';
import { patientsApi } from '@/features/patients/api/patientsApi';

export function usePatients() {
  return useQuery({
    queryKey: queryKeys.patients.list,
    queryFn: patientsApi.list,
  });
}

export function usePatientAppointments(patientId: string | null) {
  return useQuery({
    queryKey: queryKeys.patients.detail(patientId ?? 'none'),
    queryFn: () => patientsApi.appointments(patientId as string),
    enabled: Boolean(patientId),
  });
}
