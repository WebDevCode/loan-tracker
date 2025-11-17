import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  fallback,
}) => {
  const { isSignedIn, isLoading } = useAuth();

  if (isLoading) {
    return fallback || <ActivityIndicator size="large" color="#007AFF" />;
  }

  if (!isSignedIn) {
    return null;
  }

  return <>{children}</>;
};
