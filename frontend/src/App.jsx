import React, { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import './index.css';

function App() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;

    let backListener;
    let isUnmounted = false;
    CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      // If mobile side drawer is open, close drawer first before navigating or exiting
      if (typeof window.CLIMAXTWIN_CLOSE_DRAWER === 'function') {
        const wasClosed = window.CLIMAXTWIN_CLOSE_DRAWER();
        if (wasClosed) return;
      }

      if (canGoBack) {
        window.history.back();
      } else {
        CapacitorApp.minimizeApp();
      }
    }).then((listener) => {
      if (isUnmounted) {
        return listener.remove();
      }
      backListener = listener;
    }).catch((error) => {
      console.error('Failed to register native back button handler.', error);
    });

    return () => {
      isUnmounted = true;
      if (backListener) void backListener.remove();
    };
  }, []);

  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
