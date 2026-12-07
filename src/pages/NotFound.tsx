import { Link } from 'react-router-dom';
import { Home, SearchX } from 'lucide-react';
import { Button } from '@/components/ui';

export function NotFound() {
  return (
    <section className="grid min-h-[60vh] place-items-center px-6 py-20">
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-500">
          <SearchX className="size-7" />
        </span>
        <p className="mt-6 font-display text-5xl font-semibold text-slate-900">404</p>
        <h1 className="mt-2 font-display text-xl font-semibold text-slate-800">
          No encontramos esta página
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
          Puede que el enlace haya cambiado o que la página ya no exista.
        </p>
        <Link to="/" className="mt-6 inline-block">
          <Button>
            <Home className="size-4" />
            Ir al inicio
          </Button>
        </Link>
      </div>
    </section>
  );
}
