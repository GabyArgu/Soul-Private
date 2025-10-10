// src/router/router.tsx
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router';

// Import layouts desde la carpeta layouts
import { RootLayout } from '@/layouts/RootLayout';
import { ProtectedLayout } from '@/layouts/ProtectedLayout';

// Import pages
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';

// --- Configuración de Rutas ---
const rootRoute = createRootRoute({
  component: RootLayout,
});

// Ruta raíz "/" - renderiza Login
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    // Si ya está autenticado, redirigir al dashboard
    const token = localStorage.getItem('admin_auth_token');
    if (token) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: Login,
});

// Ruta de login - también renderiza Login
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: () => {
    // Si ya está autenticado, redirigir al dashboard
    const token = localStorage.getItem('admin_auth_token');
    if (token) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: Login,
});

// Ruta protegida base (layout) - sin path específico
const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'protected',
  beforeLoad: ({ location }) => {
    const token = localStorage.getItem('admin_auth_token');
    if (!token) {
      throw redirect({
        to: '/login',
        search: { redirect: location.href },
      });
    }
  },
  component: ProtectedLayout,
});

// --- Rutas hijas del layout protegido ---
const dashboardRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: '/dashboard',
  component: Dashboard,
});

// --- Árbol de rutas ---
const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  protectedRoute.addChildren([
    dashboardRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export const RouterConfig: React.FC = () => <RouterProvider router={router} />;