import React from 'react';

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
    <div className="text-center">
      <div className="relative w-24 h-24 mx-auto mb-6">
        <div className="absolute inset-0 border-4 border-green-200 dark:border-green-800 rounded-full" />
        <div className="absolute inset-0 border-4 border-transparent border-t-green-500 rounded-full animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce">🌾</div>
      </div>
      <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 animate-pulse">Loading Farm Assist...</h2>
    </div>
  </div>
);

export default LoadingScreen;
