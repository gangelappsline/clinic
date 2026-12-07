import { clsx, type ClassValue } from 'clsx';

/**
 * Utilidad mínima de composición de clases (equivalente a `cn` de shadcn/ui).
 * Se evita `tailwind-merge` para mantener el bundle ligero; el orden de
 * clases en los componentes está pensado para no colisionar.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
