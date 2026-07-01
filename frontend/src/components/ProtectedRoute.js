import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';
import LoadingScreen from './LoadingScreen';

const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();
  
  if (loading) return <LoadingScreen />;
  if (!token) return <Navigate to="/login" replace />;
  
  return children;
};

export default ProtectedRoute;
