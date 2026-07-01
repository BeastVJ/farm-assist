import React, { createContext, useContext, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';

const ToastContext = createContext();
export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const showToast = useCallback((message, type = 'success') => {
    const opts = { duration: 3000, position: 'top-right' };
    if (type === 'success') toast.success(message, opts);
    else if (type === 'error') toast.error(message, opts);
    else if (type === 'loading') return toast.loading(message, opts);
    else toast(message, opts);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Toaster position="top-right" toastOptions={{
        className: 'font-medium shadow-lg rounded-xl',
        style: { borderRadius: '12px', padding: '12px 16px', fontSize: '14px' },
        success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
        error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } }
      }} />
    </ToastContext.Provider>
  );
};
