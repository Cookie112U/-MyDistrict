import axiosInstance from './axiosInstance';

export const tasksAPI = {
  // Получить все задачи
  getAll: async (params = {}) => {
    try {
      const response = await axiosInstance.get('/tasks', { params });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения задач',
      };
    }
  },
  // Получить мои задачи (созданные мной)
  getMyCreatedTasks: async () => {
    try {
      const response = await axiosInstance.get('/tasks/my/created');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения моих задач',
      };
    }
  },
    // Отметить просмотр
  trackView: async (taskId) => {
    try {
      const response = await axiosInstance.post(`/tasks/${taskId}/view`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка фиксации просмотра',
      };
    }
  },
    // Взять задачу (улучшенная версия)
  takeTask: async (taskId, data) => {
    try {
      const response = await axiosInstance.post(`/tasks/${taskId}/take`, data);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка взятия задачи',
      };
    }
  },
    // Обновить статус задачи
  updateStatus: async (taskId, status) => {
    try {
      const response = await axiosInstance.put(`/tasks/${taskId}/status`, { status });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка обновления статуса',
      };
    }
  },
  // Получить задачу по ID
  getById: async (id) => {
    try {
      const response = await axiosInstance.get(`/tasks/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения задачи',
      };
    }
  },

  // Создать задачу
  create: async (taskData) => {
    try {
      const response = await axiosInstance.post('/tasks', taskData);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка создания задачи',
      };
    }
  },

  // Обновить задачу
  update: async (id, taskData) => {
    try {
      const response = await axiosInstance.put(`/tasks/${id}`, taskData);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка обновления задачи',
      };
    }
  },

  // Удалить задачу
  delete: async (id) => {
    try {
      const response = await axiosInstance.delete(`/tasks/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка удаления задачи',
      };
    }
  },

  // Откликнуться на задачу
  respond: async (taskId, responseData) => {
    try {
      const response = await axiosInstance.post(`/tasks/${taskId}/respond`, responseData);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка отклика на задачу',
      };
    }
  },

  // Мои задачи
  getMyTasks: async () => {
    try {
      const response = await axiosInstance.get('/my/tasks');
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка получения моих задач',
      };
    }
  },

  // Завершить задачу
  complete: async (taskId) => {
    try {
      const response = await axiosInstance.post(`/tasks/${taskId}/complete`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Ошибка завершения задачи',
      };
    }
  },
};