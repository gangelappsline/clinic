import { QueryClient } from '@tanstack/react-query';

/** Claves centralizadas de TanStack Query (evita strings sueltos). */
export const queryKeys = {
  services: {
    all: ['services'] as const,
    list: (onlyActive: boolean) => ['services', 'list', { onlyActive }] as const,
  },
  appointments: {
    all: ['appointments'] as const,
    list: (filters: Record<string, unknown>) => ['appointments', 'list', filters] as const,
  },
  patients: {
    all: ['patients'] as const,
    list: ['patients', 'list'] as const,
    detail: (id: string) => ['patients', 'detail', id] as const,
  },
  dashboard: {
    stats: ['dashboard', 'stats'] as const,
  },
  dentists: {
    list: ['dentists', 'list'] as const,
  },
  businessHours: {
    list: ['business-hours', 'list'] as const,
  },
  contact: {
    list: ['contact', 'list'] as const,
  },
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      refetchOnWindowFocus: false,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});
