// ==============================================================================
// Main Application Router & Context Wrapper
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Solid colors, zero gradients, vector icons only.
// ==============================================================================

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';

import LandingPage from './pages/LandingPage.jsx';
import JobsPage from './pages/JobsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import BuyerDashboardPage from './pages/BuyerDashboardPage.jsx';
import FreelancerDashboardPage from './pages/FreelancerDashboardPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import SupportTicketsPage from './pages/SupportTicketsPage.jsx';
import LegalPage from './pages/LegalPage.jsx';
import { ScrollToTopButton } from './components/common/ScrollToTopButton.jsx';

export const App = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Visitor Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/support" element={<SupportTicketsPage />} />

                {/* Role Protected Dashboards */}
                <Route path="/buyer" element={<BuyerDashboardPage />} />
                <Route path="/freelancer" element={<FreelancerDashboardPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />

                {/* Legal & Compliance Pages */}
                <Route path="/terms" element={<LegalPage />} />
                <Route path="/privacy" element={<LegalPage />} />
                <Route path="/refund-policy" element={<LegalPage />} />
                <Route path="/freelancer-agreement" element={<LegalPage />} />
                <Route path="/buyer-agreement" element={<LegalPage />} />
                <Route path="/cookie-policy" element={<LegalPage />} />

                {/* Wildcard Catchall */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              {/* Floating Bottom to Top Action Button */}
              <ScrollToTopButton />
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
