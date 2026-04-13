import { Navigate } from 'react-router-dom';
import { useAuth } from './authContext.tsx';
import type { JSX } from 'react/jsx-runtime';

type ProtectedRouteProps = {
  children: JSX.Element;
};

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return children;
}