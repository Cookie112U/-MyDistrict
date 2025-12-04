import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext'; 
import { useAuth } from './contexts/AuthContext';

// Импортируем компоненты
import Layout from './components/Layout';
import Header from './components/Header'; 
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TasksPage from './pages/TasksPage';
import TaskDetailPage from './pages/TaskDetailPage';
import CreateTaskPage from './pages/CreateTaskPage';
import ProfilePage from './pages/ProfilePage';
import EditTaskPage from './pages/TaskEditPage';
import NotificationsPage from './pages/NotificationPage';
import Footer from './components/Footer';

// Создаем защищенный маршрут как отдельный компонент
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Компонент Layout с Header
const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="min-h-[calc(100vh-80px)]">
        {children}
      </main>
      <Footer />
    </div>
  );
};

// Основной компонент приложения
function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
                },
              }}
            />
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<AppLayout><HomePage /></AppLayout>} />
              <Route path="/login" element={<AppLayout><LoginPage /></AppLayout>} />
              <Route path="/register" element={<AppLayout><RegisterPage /></AppLayout>} />
              <Route path="/tasks" element={<AppLayout><TasksPage /></AppLayout>} />
              <Route path="/tasks/:id" element={<AppLayout><TaskDetailPage /></AppLayout>} />
              <Route path="/tasks/:id/edit" element={<ProtectedRoute><AppLayout><EditTaskPage /></AppLayout></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><AppLayout><NotificationsPage /></AppLayout></ProtectedRoute>} />
              
              {/* Protected routes */}
              <Route path="/tasks/create" element={
                <ProtectedRoute>
                  <AppLayout><CreateTaskPage /></AppLayout>
                </ProtectedRoute>
              } />
              
              <Route path="/profile" element={
                <ProtectedRoute>
                  <AppLayout><ProfilePage /></AppLayout>
                </ProtectedRoute>
              } />

              {/* 404 */}
              <Route path="*" element={<AppLayout><HomePage /></AppLayout>} />
            </Routes>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;