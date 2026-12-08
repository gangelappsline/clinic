import {
  AlignCenter,
  Baby,
  Bone,
  HeartPulse,
  ScanLine,
  Smile,
  Sparkles,
  Stethoscope,
  Sun,
  Syringe,
  type LucideIcon,
} from 'lucide-react';

/**
 * Mapa controlado de iconos: `services.icon` guarda un nombre de lucide y aquí
 * se resuelve. Nunca se importa dinámicamente desde el string del usuario.
 */
const ICONS: Record<string, LucideIcon> = {
  AlignCenter,
  Baby,
  Bone,
  HeartPulse,
  ScanLine,
  Smile,
  Sparkles,
  Stethoscope,
  Sun,
  Syringe,
};

export function IconByName({ name, className }: { name?: string | null; className?: string }) {
  const Icon = (name && ICONS[name]) || Sparkles;
  return <Icon className={className} aria-hidden />;
}
