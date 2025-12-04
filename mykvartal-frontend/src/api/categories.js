import axiosInstance from './axiosInstance';

export const categoriesAPI = {
  // Получить все категории
  getAll: async () => {
    try {
      const response = await axiosInstance.get('/categories');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения категорий',
      };
    }
  },

  // Получить категорию по ID
  getById: async (id) => {
    try {
      const response = await axiosInstance.get(`/categories/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения категории',
      };
    }
  },
};