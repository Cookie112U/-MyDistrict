import axiosInstance from './axiosInstance';

export const authAPI = {
  // Регистрация
  register: async (userData) => {
    try {
      const response = await axiosInstance.post('/register', userData);
      return { 
        success: true, 
        data: {
          user: response.data.user,
          token: response.data.token || response.data.access_token
        }
      };
    } catch (error) {
      const message = error.response?.data?.message || 
                     error.response?.data?.errors?.email?.[0] ||
                     error.response?.data?.errors?.password?.[0] ||
                     'Ошибка регистрации';
      return {
        success: false,
        message: message,
      };
    }
  },

  // Вход
  login: async (credentials) => {
    try {
      const response = await axiosInstance.post('/login', credentials);
      return { 
        success: true, 
        data: {
          user: response.data.user,
          token: response.data.token || response.data.access_token
        }
      };
    } catch (error) {
      const message = error.response?.data?.message || 
                     error.response?.data?.errors?.email?.[0] ||
                     'Неверный email или пароль';
      return {
        success: false,
        message: message,
      };
    }
  },

  // Выход
  logout: async () => {
    try {
      await axiosInstance.post('/logout');
      return { success: true };
    } catch (error) {
      // Даже при ошибке на сервере считаем, что пользователь вышел
      return { success: true };
    }
  },

  // Получить текущего пользователя
  getCurrentUser: async () => {
    try {
      const response = await axiosInstance.get('/user');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения пользователя',
      };
    }
  },

  // Забыли пароль
  forgotPassword: async (email) => {
    try {
      const response = await axiosInstance.post('/password/forgot', { email });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка восстановления пароля',
      };
    }
  },

  // Сброс пароля
  resetPassword: async (data) => {
    try {
      const response = await axiosInstance.post('/password/reset', data);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка сброса пароля',
      };
    }
  },
};