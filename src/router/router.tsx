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
import Proyectos from '@/pages/Proyectos';

// Función para verificar autenticación
const checkAuth = async (): Promise<boolean> => {
  try {
    const response = await fetch('http://localhost:3000/api/auth/profile', {
      method: 'GET',
      credentials: 'include', // Importante para enviar cookies
    });

    return response.ok;
  } catch (error) {
    console.error('Error verificando autenticación:', error);
    return false;
  }
};

// --- Configuración de Rutas ---
const rootRoute = createRootRoute({
  component: RootLayout,
});

// Ruta raíz "/" - redirige según autenticación
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: async () => {
    const isAuthenticated = await checkAuth();
    if (isAuthenticated) {
      throw redirect({ to: '/dashboard' });
    } else {
      throw redirect({ to: '/login' });
    }
  },
});

// Ruta de login
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  beforeLoad: async () => {
    const isAuthenticated = await checkAuth();
    if (isAuthenticated) {
      throw redirect({ to: '/dashboard' });
    }
  },
  component: Login,
});

// Ruta protegida base (layout) - sin path específico
const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'protected',
  beforeLoad: async ({ location }) => {
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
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

const proyectosRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: '/proyectos',
  component: Proyectos,
});



// --- Árbol de rutas ---
const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  protectedRoute.addChildren([
    dashboardRoute,
    proyectosRoute,
    // Agrega más rutas protegidas aquí
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export const RouterConfig: React.FC = () => <RouterProvider router={router} />;