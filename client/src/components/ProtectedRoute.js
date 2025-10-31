import React from 'react';
import { useAuth } from '../hooks/useAuth';

function ProtectedRoute({ children, fallback = null }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Загрузка...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return fallback;
  }

  return children;
}

export default ProtectedRoute;