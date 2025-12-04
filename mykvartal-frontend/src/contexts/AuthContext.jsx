import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../api';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = () => {
      const token = localStorage.getItem('auth_token');
      const storedUser = localStorage.getItem('user');

      if (token && storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          setIsAuthenticated(true);
        } catch (error) {
          // Если данные повреждены, очищаем
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const result = await authAPI.login(credentials);
      
      if (result.success) {
        const { user, token } = result.data;
        setUser(user);
        setIsAuthenticated(true);
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        toast.success('Вход выполнен успешно!');
        return { success: true, data: user };
      } else {
        toast.error(result.message || 'Ошибка при входе');
        return { success: false, message: result.message };
      }
    } catch (error) {
      toast.error('Произошла ошибка при входе');
      return { success: false, message: 'Ошибка сети' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const result = await authAPI.register(userData);
      
      if (result.success) {
        const { user, token } = result.data;
        setUser(user);
        setIsAuthenticated(true);
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        toast.success('Регистрация прошла успешно!');
        return { success: true, data: user };
      } else {
        toast.error(result.message || 'Ошибка при регистрации');
        return { success: false, message: result.message };
      }
    } catch (error) {
      toast.error('Произошла ошибка при регистрации');
      return { success: false, message: 'Ошибка сети' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // Очищаем данные на клиенте
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    toast.success('Вы успешно вышли из системы');
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};