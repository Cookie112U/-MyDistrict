// Базовый URL API бэкенда
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Заголовки по умолчанию
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Отладочный вывод для проверки ключа
const YANDEX_MAPS_KEY = import.meta.env.VITE_YANDEX_MAPS_API_KEY || '';
console.log('Yandex Maps API Key loaded:', YANDEX_MAPS_KEY ? 'Yes' : 'No');
console.log('Key length:', YANDEX_MAPS_KEY.length);
console.log('Key starts with:', YANDEX_MAPS_KEY.substring(0, 5) + '...');

export const API_KEYS = {
  YANDEX_MAPS: YANDEX_MAPS_KEY,
};

// Алиас для удобства (опционально)
export const { YANDEX_MAPS } = API_KEYS;

// Функция для создания полного URL
export const getApiUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint}`;
};

// Общая функция для обработки ошибок
export const handleApiError = (error) => {
  if (error.response) {
    // Сервер ответил с ошибкой
    const message = error.response.data?.message || error.response.data?.error || 'Ошибка сервера';
    const status = error.response.status;
    
    // Обработка ошибок аутентификации
    if (status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    return { success: false, message, status };
  } else if (error.request) {
    // Запрос был сделан, но ответ не получен
    return { success: false, message: 'Нет ответа от сервера' };
  } else {
    // Ошибка при настройке запроса
    return { success: false, message: error.message };
  }
};