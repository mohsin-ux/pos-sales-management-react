import { createBrowserRouter, Navigate } from 'react-router';

import { RequireAuth } from '@/components/require-auth';
import { ChangePasswordPage } from '@/pages/change-password';
import { LoginForm } from '@/pages/login-form';
import { ROUTES } from '@/lib/constants';
import { HomePage } from '@/pages/home';
import { ProductsPage } from '@/pages/products';

export const router = createBrowserRouter([
  {
    element: <RequireAuth />,
    children: [
      {
        path: ROUTES.HOME,
        element: <HomePage />,
      },
      {
        path: ROUTES.CHANGE_PASSWORD,
        element: <ChangePasswordPage />,
      },
      {
        path: ROUTES.PRODUCTS,
        element: <ProductsPage />,
      },
    ],
  },
  {
    path: ROUTES.LOGIN,
    element: <LoginForm />,
  },
  {
    path: '*',
    element: <Navigate to={ROUTES.HOME} replace />,
  },
]);
