import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/app/providers';
import { router } from '@/app/router';

/**
 * Raíz de la aplicación.
 * Router (createBrowserRouter) + Providers globales (TanStack Query + Auth).
 */
export default function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}
