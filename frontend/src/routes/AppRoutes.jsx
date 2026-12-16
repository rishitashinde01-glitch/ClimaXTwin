import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

// Page imports — each is a separate module
import LandingPage from '../pages/Landing/LandingPage';
import LoginPage from '../pages/Login/LoginPage';
import RegisterPage from '../pages/Register/RegisterPage';
import DashboardPage from '../pages/Dashboard/DashboardPage';
import ClimatePage from '../pages/Climate/ClimatePage';
import PredictionsPage from '../pages/Predictions/PredictionsPage';
import DigitalTwinPage from '../pages/DigitalTwin/DigitalTwinPage';
import AlertsPage from '../pages/Alerts/AlertsPage';
import ChatbotPage from '../pages/Chatbot/ChatbotPage';
import VerificationPage from '../pages/Verification/VerificationPage';
import SettingsPage from '../pages/Settings/SettingsPage';
import HardwarePage from '../pages/Hardware/HardwarePage';
import ISROCataloguePage from '../pages/ISRO/ISROCataloguePage';


const AppRoutes = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/climate" element={<ProtectedRoute><ClimatePage /></ProtectedRoute>} />
        <Route path="/isro" element={<ProtectedRoute><ISROCataloguePage /></ProtectedRoute>} />
        <Route path="/predictions" element={<ProtectedRoute><PredictionsPage /></ProtectedRoute>} />
        <Route path="/digital-twin" element={<ProtectedRoute><DigitalTwinPage /></ProtectedRoute>} />
        <Route path="/alerts" element={<ProtectedRoute><AlertsPage /></ProtectedRoute>} />
        <Route path="/chatbot" element={<ProtectedRoute><ChatbotPage /></ProtectedRoute>} />
        <Route path="/verification" element={<ProtectedRoute><VerificationPage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/hardware" element={<ProtectedRoute><HardwarePage /></ProtectedRoute>} />

      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
