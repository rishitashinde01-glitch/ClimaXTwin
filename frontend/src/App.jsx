import React, { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
import { App as CapacitorApp } from '@capacitor/app';
import './index.css';

function App() {
  useEffect(() => {
    let backListener;
    try {
      backListener = CapacitorApp.addListener('backButton', ({ canGoBack }) => {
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
      });
    } catch (e) {
      // Ignore if web environment
    }
    return () => {
      if (backListener && typeof backListener.remove === 'function') {
        backListener.remove();
      }
    };
  }, []);

  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
