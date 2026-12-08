import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'motion/react';
import { Eye, EyeOff, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { Button, Field, Input } from '@/components/ui';
import { Logo } from '@/layouts/components/Logo';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { isDemoMode } from '@/lib/env';

const loginSchema = z.object({
  email: z.string().trim().email('Introduce un correo válido.'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { signIn, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const from = (location.state as { from?: string } | null)?.from ?? '/admin';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    setServerError(null);
  }, [location.pathname]);

  // Si ya hay sesión activa, no tiene sentido mostrar el formulario.
  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate(from, { replace: true });
  }, [isLoading, isAuthenticated, from, navigate]);

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await signIn(values.email, values.password);
      navigate(from, { replace: true });
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : 'No pudimos iniciar sesión. Inténtalo de nuevo.',
      );
    }
  });

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* ── Panel visual ── */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-aqua-600 lg:block">
        <img
          src="/images/clinic-interior.jpg"
          alt=""
          className="absolute inset-0 size-full object-cover opacity-25 mix-blend-luminosity"
        />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="inline-flex w-fit items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-white/15 backdrop-blur">
              <ShieldCheck className="size-5" />
            </span>
            <span className="font-display text-lg font-semibold">Dentalis</span>
          </Link>

          <div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-md font-display text-4xl font-semibold leading-tight"
            >
              El panel que mantiene organizada tu clínica.
            </motion.h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-50/85">
              Agenda, pacientes y servicios en un solo lugar. Confirma citas en un clic y consulta
              tus métricas del mes en tiempo real.
            </p>
            <ul className="mt-8 space-y-2.5 text-sm text-brand-50/90">
              {['Agenda diaria y semanal', 'Gestión de estados de cita', 'Reportes de ingresos'].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span className="grid size-5 place-items-center rounded-full bg-white/15">
                      <span className="size-1.5 rounded-full bg-mint-300" />
                    </span>
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          <p className="text-xs text-brand-100/70">
            © {new Date().getFullYear()} Dentalis · Acceso restringido a personal autorizado
          </p>
        </div>
      </div>

      {/* ── Formulario ── */}
      <div className="flex items-center justify-center bg-white px-5 py-12 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden">
            <Logo />
          </div>

          <h1 className="mt-8 font-display text-2xl font-semibold text-slate-900 lg:mt-0">
            Inicia sesión
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Accede al panel administrativo con tu cuenta de la clínica.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
            <Field label="Correo electrónico" htmlFor="email" required error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="tu@dentalis.mx"
                leadingIcon={<Mail className="size-4" />}
                invalid={Boolean(errors.email)}
                {...register('email')}
              />
            </Field>

            <Field label="Contraseña" htmlFor="password" required error={errors.password?.message}>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  leadingIcon={<Lock className="size-4" />}
                  className="pr-10"
                  invalid={Boolean(errors.password)}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>

            {serverError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
                {serverError}
              </p>
            )}

            <Button type="submit" size="lg" fullWidth isLoading={isSubmitting}>
              {!isSubmitting && <LogIn className="size-4" />}
              Entrar al panel
            </Button>
          </form>

          {isDemoMode && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
              <p className="font-medium text-amber-800">Modo demo activo</p>
              <p className="mt-1 text-amber-700">
                No hay Supabase configurado. Usa cualquier correo y una contraseña de 6+ caracteres.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 border-amber-300 bg-white text-amber-800 hover:bg-amber-100"
                onClick={() => {
                  setValue('email', 'admin@dentalis.mx');
                  setValue('password', 'demo1234');
                }}
              >
                Rellenar credenciales demo
              </Button>
            </div>
          )}

          <p className="mt-8 text-center text-sm text-slate-500">
            <Link to="/" className="font-medium text-brand-600 hover:text-brand-700">
              ← Volver al sitio público
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
