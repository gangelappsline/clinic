import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarCheck,
  Clock,
  Instagram,
  Mail,
  MapPin,
  Menu,
  Phone,
  Facebook,
  X,
} from 'lucide-react';
import { Logo } from '@/layouts/components/Logo';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';

const NAV_LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/servicios', label: 'Servicios' },
  { to: '/equipo', label: 'Equipo' },
  { to: '/contacto', label: 'Contacto' },
] as const;

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  /* Header con fondo glass al hacer scroll */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Al cambiar de ruta: cerrar menú móvil y volver arriba */
  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      {/* ───────────────────────── Header ───────────────────────── */}
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'sticky top-0 z-40 border-b transition-all duration-300',
          scrolled
            ? 'border-slate-200/70 glass shadow-[0_1px_0_rgba(15,43,70,0.04)]'
            : 'border-transparent bg-white/80 backdrop-blur-sm',
        )}
      >
        <div className="container-page flex h-16 items-center justify-between gap-4 md:h-18">
          <Logo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive ? 'text-brand-700' : 'text-slate-600 hover:text-slate-900',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 -z-10 rounded-lg bg-brand-50"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="hidden text-slate-600 sm:inline-flex"
              onClick={() => navigate('/login')}
            >
              Acceso personal
            </Button>
            <Button size="sm" className="hidden sm:inline-flex" onClick={() => navigate('/agendar')}>
              <CalendarCheck className="size-4" />
              Agendar cita
            </Button>
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Menú móvil */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="overflow-hidden border-t border-slate-100 bg-white md:hidden"
            >
              <div className="container-page flex flex-col gap-1 py-4">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'rounded-lg px-3 py-2.5 text-sm font-medium',
                        isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50',
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <div className="mt-2 flex flex-col gap-2">
                  <Button onClick={() => navigate('/agendar')} fullWidth>
                    <CalendarCheck className="size-4" />
                    Agendar cita
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/login')} fullWidth>
                    Acceso personal
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ───────────── Contenido con transición entre rutas ───────────── */}
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

/* ───────────────────────────── Footer ───────────────────────────── */
function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50/70">
      <div className="container-page grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
            Odontología moderna con trato humano. Tecnología de diagnóstico digital y un equipo
            especializado para que vuelvas a sonreír con confianza.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { icon: Instagram, label: 'Instagram' },
              { icon: Facebook, label: 'Facebook' },
            ].map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="grid size-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:border-brand-200 hover:text-brand-600"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Explora</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="transition-colors hover:text-brand-600">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/agendar" className="transition-colors hover:text-brand-600">
                Agendar cita
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Contacto</h3>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-500" />
              Av. Insurgentes Sur 1234, Del Valle, CDMX
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-brand-500" />
              <a href="tel:+525555123456" className="hover:text-brand-600">
                +52 55 5512 3456
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0 text-brand-500" />
              <a href="mailto:hola@dentalis.mx" className="hover:text-brand-600">
                hola@dentalis.mx
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 size-4 shrink-0 text-brand-500" />
              Lun a Vie 9:00–19:00 · Sáb 9:00–14:00
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Dentalis. Todos los derechos reservados.</p>
          <p>Aviso de privacidad · Términos y condiciones</p>
        </div>
      </div>
    </footer>
  );
}
