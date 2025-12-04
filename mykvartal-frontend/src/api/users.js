import axiosInstance from './axiosInstance';

export const usersAPI = {
  // Получить профиль текущего пользователя
  getProfile: async () => {
    try {
      const response = await axiosInstance.get('/user');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения профиля',
      };
    }
  },

  // Обновить профиль
  updateProfile: async (userData) => {
    try {
      const response = await axiosInstance.put('/user/profile', userData);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка обновления профиля',
      };
    }
  },

  // Обновить настройки
  updateSettings: async (settings) => {
    try {
      const response = await axiosInstance.put('/user/settings', settings);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка обновления настроек',
      };
    }
  },

  // Сменить пароль
  updatePassword: async (passwordData) => {
    try {
      const response = await axiosInstance.put('/user/password', passwordData);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка смены пароля',
      };
    }
  },

  // Загрузить аватар
  uploadAvatar: async (file) => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const response = await axiosInstance.post('/user/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка загрузки аватара',
      };
    }
  },

  // Получить статистику пользователя
  getStats: async (userId) => {
    try {
      const response = await axiosInstance.get(`/users/${userId}/stats`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения статистики',
      };
    }
  },

  // Получить отзывы пользователя
  getReviews: async (userId) => {
    try {
      const response = await axiosInstance.get(`/users/${userId}/reviews`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения отзывов',
      };
    }
  },

  // Получить задачи пользователя
  getUserTasks: async (userId, params = {}) => {
    try {
      const response = await axiosInstance.get(`/users/${userId}/tasks`, { params });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения задач',
      };
    }
  },

  // Подключить Telegram
  connectTelegram: async (data) => {
    try {
      const response = await axiosInstance.post('/telegram/connect', data);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка подключения Telegram',
      };
    }
  },

  // Отключить Telegram
  disconnectTelegram: async () => {
    try {
      const response = await axiosInstance.post('/telegram/disconnect');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка отключения Telegram',
      };
    }
  },
};