
import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './AppContext';
import LoginPage from './views/LoginPage';
import AdminDashboard from './views/AdminDashboard';
import ClientDashboard from './views/ClientDashboard';
import ErrorBoundary from './ErrorBoundary';

const GlobalBackground: React.FC = () => {
  const { state, isAdminDarkMode, isClientDarkMode } = useApp();
  const { settings } = state;
  const location = useLocation();

  // Show background ONLY on internal dashboard routes
  const isDashboardRoute = (location.pathname.startsWith('/admin/') || location.pathname.startsWith('/client/'));
  
  const activeBg = settings.backgroundUrl;
  const shouldShow = !!(activeBg && isDashboardRoute && state.currentUser);

  useEffect(() => {
    if (shouldShow) {
      document.body.style.backgroundColor = 'transparent';
    } else {
      document.body.style.backgroundColor = '#F8FAFC';
    }
  }, [shouldShow]);

  if (!shouldShow) return null;

  const isDark = state.currentUser?.role === 'ADMIN' ? isAdminDarkMode : isClientDarkMode;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none">
      {/* Dynamic Overlay for readability */}
      <div className={`absolute inset-0 z-10 transition-colors duration-700 ${
        isDark 
          ? 'bg-slate-950/80 backdrop-blur-[8px]' 
          : 'bg-white/5 backdrop-blur-[2px]'
      }`}></div>
      
      {/* Inner Shadow for depth */}
      <div className={`absolute inset-0 z-20 ${isDark ? 'opacity-40' : 'opacity-5'} shadow-[inset_0_0_150px_rgba(0,0,0,0.5)]`}></div>
      
      {/* Background Image - Scale reset to 100 for "Zoom Out" effect on both mobile and desktop */}
      <img 
        key={activeBg}
        src={activeBg} 
        className="w-full h-full object-cover object-center transition-all duration-1000 transform-gpu scale-100" 
        alt="System Backdrop" 
        loading="eager"
      />
    </div>
  );
};

const ProtectedRoute: React.FC<{ children: React.ReactNode, role: 'ADMIN' | 'CLIENT' }> = ({ children, role }) => {
  const { state } = useApp();
  if (!state.currentUser || state.currentUser.role !== role) {
    return <Navigate to="/login" replace />;
  }
  return <div className="relative z-10">{children}</div>;
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AppProvider>
        <HashRouter>
          <GlobalBackground />
          <div className="relative z-10 w-full min-h-screen">
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Internal Routes */}
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute role="ADMIN">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/client/*"
                element={
                  <ProtectedRoute role="CLIENT">
                    <ClientDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        </HashRouter>
      </AppProvider>
    </ErrorBoundary>
  );
};

export default App;
