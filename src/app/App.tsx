import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { DataProvider } from './contexts/DataContext';

import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { AddTaskPage } from './pages/AddTaskPage';
import { BurnoutAnalysisPage } from './pages/BurnoutAnalysisPage';
import { MentalHealthCheckPage } from './pages/MentalHealthCheckPage';
import { TaskDashboardPage } from './pages/TaskDashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { AppLayout } from './components/AppLayout';
import { Toaster } from './components/ui/sonner';
import { initializeSampleData } from './utils/sampleData';

function AppContent() {
  const { isAuthenticated, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>('login');

  // Initialize sample data on first load
  useEffect(() => {
    initializeSampleData();
  }, []);

  // Redirect to dashboard when authenticated
  useEffect(() => {
    if (isAuthenticated && (currentPage === 'login' || currentPage === 'signup' || currentPage === 'forgot-password')) {
      setCurrentPage('dashboard');
    }
  }, [isAuthenticated, currentPage]);

  const handleLogout = () => {
    logout();
    setCurrentPage('login');
  };

  const renderPage = () => {
    if (!isAuthenticated) {
      if (currentPage === 'signup') {
        return <SignUpPage onNavigate={setCurrentPage} />;
      }
      if (currentPage === 'forgot-password') {
        return <ForgotPasswordPage onNavigate={setCurrentPage} />;
      }
      return <LoginPage onNavigate={setCurrentPage} />;
    }

    const pageContent = () => {
      switch (currentPage) {
        case 'dashboard':
          return <DashboardPage />;
        case 'add-task':
          return <AddTaskPage />;
        case 'burnout-analysis':
          return <BurnoutAnalysisPage onNavigate={setCurrentPage} />;
        case 'mental-health':
          return <MentalHealthCheckPage onNavigate={setCurrentPage} />;
        case 'task-dashboard':
          return <TaskDashboardPage />;
        case 'profile':
          return <ProfilePage onLogout={handleLogout} />;
        default:
          return <DashboardPage />;
      }
    };

    return (
      <AppLayout
        currentPage={currentPage === 'mental-health' ? 'burnout-analysis' : currentPage}
        onNavigate={setCurrentPage}
        onLogout={handleLogout}
      >
        {pageContent()}
      </AppLayout>
    );
  };

  return (
    <>
      {renderPage()}
      <Toaster position="top-right" />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <AppContent />
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}