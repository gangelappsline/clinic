import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui';

/** Error boundary de React Router (`errorElement`). */
export function RouteError() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Ocurrió un error inesperado.';

  return (
    <div className="grid min-h-dvh place-items-center bg-slate-ui px-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-soft">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-500">
          <TriangleAlert className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-xl font-semibold text-slate-900">Algo salió mal</h1>
        <p className="mt-2 break-words text-sm text-slate-500">{message}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button variant="outline" onClick={() => window.location.reload()}>
            Recargar página
          </Button>
          <Link to="/">
            <Button fullWidth>Volver al inicio</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
