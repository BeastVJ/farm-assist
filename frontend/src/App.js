import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './utils/AuthContext';
import { LanguageProvider } from './utils/LanguageContext';
import { ToastProvider } from './utils/ToastContext';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingScreen from './components/LoadingScreen';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const DiseaseDetection = lazy(() => import('./pages/DiseaseDetection'));
const FertilizerRecommendation = lazy(() => import('./pages/FertilizerRecommendation'));
const PestAlerts = lazy(() => import('./pages/PestAlerts'));
const PricePrediction = lazy(() => import('./pages/PricePrediction'));
const CropSuggestion = lazy(() => import('./pages/CropSuggestion'));
const GovernmentSchemes = lazy(() => import('./pages/GovernmentSchemes'));
const FarmNews = lazy(() => import('./pages/FarmNews'));
const Weather = lazy(() => import('./pages/Weather'));
const MarketPrices = lazy(() => import('./pages/MarketPrices'));

function AppRoutes() {
  const { token } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/disease-detection" element={<ProtectedRoute><DiseaseDetection /></ProtectedRoute>} />
      <Route path="/fertilizer" element={<ProtectedRoute><FertilizerRecommendation /></ProtectedRoute>} />
      <Route path="/pest-alerts" element={<ProtectedRoute><PestAlerts /></ProtectedRoute>} />
      <Route path="/price-prediction" element={<ProtectedRoute><PricePrediction /></ProtectedRoute>} />
      <Route path="/crop-suggestion" element={<ProtectedRoute><CropSuggestion /></ProtectedRoute>} />
      <Route path="/government-schemes" element={<ProtectedRoute><GovernmentSchemes /></ProtectedRoute>} />
      <Route path="/farm-news" element={<ProtectedRoute><FarmNews /></ProtectedRoute>} />
      <Route path="/weather" element={<ProtectedRoute><Weather /></ProtectedRoute>} />
      <Route path="/market-prices" element={<ProtectedRoute><MarketPrices /></ProtectedRoute>} />
      <Route path="/" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <LanguageProvider>
          <ToastProvider>
            <Router>
              <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
                <Suspense fallback={<LoadingScreen />}>
                  <AppRoutes />
                </Suspense>
              </div>
            </Router>
          </ToastProvider>
        </LanguageProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
