import { useMutation } from '@tanstack/react-query';
import { contactApi } from '@/features/contact/api/contactApi';
import type { ContactInput } from '@/types/database';

export function useSubmitContact() {
  return useMutation({
    mutationFn: (input: ContactInput) => contactApi.submit(input),
  });
}
