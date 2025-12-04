import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Mail, Phone, MapPin, Calendar, 
  Edit2, Save, X, Camera, Bell,
  MessageSquare, CheckCircle, Star, Award,
  Settings, LogOut, Link, Unlink, Wifi,
  Briefcase, Heart, Users, Loader
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import { usersAPI, tasksAPI } from '../api';

// Ключи для localStorage
const STORAGE_KEYS = {
  PROFILE_DATA: 'cached_profile_data',
  PROFILE_STATS: 'cached_profile_stats',
  PROFILE_TASKS: 'cached_profile_tasks',
  PROFILE_REVIEWS: 'cached_profile_reviews',
  PROFILE_TIMESTAMP: 'cached_profile_timestamp',
};

// Время жизни кэша в миллисекундах (5 минут)
const CACHE_EXPIRY_TIME = 5 * 60 * 1000;

function ProfilePage() {
  const { isDarkMode } = useTheme();
  const { user: authUser, logout, updateUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Начальные статичные данные (из контекста или кэша)
  const [profileData, setProfileData] = useState(() => {
    // Пытаемся получить данные из кэша при инициализации
    const cached = localStorage.getItem(STORAGE_KEYS.PROFILE_DATA);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return getDefaultProfileData(authUser);
      }
    }
    return getDefaultProfileData(authUser);
  });

  const [stats, setStats] = useState(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.PROFILE_STATS);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return getDefaultStats(authUser);
      }
    }
    return getDefaultStats(authUser);
  });

  const [userTasks, setUserTasks] = useState(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.PROFILE_TASKS);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [reviews, setReviews] = useState(() => {
    const cached = localStorage.getItem(STORAGE_KEYS.PROFILE_REVIEWS);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [telegramData, setTelegramData] = useState({
    telegram_id: '',
    telegram_username: '',
    is_connected: false,
  });

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });

  // Вспомогательные функции для начальных данных
  function getDefaultProfileData(user) {
    const nameParts = (user?.name || '').split(' ');
    return {
      first_name: nameParts[0] || '',
      last_name: nameParts[1] || '',
      middle_name: nameParts[2] || '',
      email: user?.email || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
      location: user?.location || '',
      show_email: true,
      show_phone: true,
      notifications: true,
    };
  }

  function getDefaultStats(user) {
    return {
      tasks_created: user?.completed_tasks || 0,
      tasks_completed: user?.completed_tasks || 0,
      tasks_helped: user?.helpful_tasks || 0,
      total_rating: user?.rating || 0,
      reviews_count: 0,
      messages_count: 0,
      active_chats: 0,
    };
  }

  // Проверка актуальности кэша
  const isCacheValid = useCallback(() => {
    const timestamp = localStorage.getItem(STORAGE_KEYS.PROFILE_TIMESTAMP);
    if (!timestamp) return false;
    
    const cacheTime = parseInt(timestamp, 10);
    const currentTime = Date.now();
    return (currentTime - cacheTime) < CACHE_EXPIRY_TIME;
  }, []);

  // Сохранение данных в кэш
  const saveToCache = useCallback((key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving to cache:', error);
    }
  }, []);

  // Загрузка данных с кэшированием
  const loadInitialData = useCallback(async (forceRefresh = false) => {
    // Если кэш актуален и не требуется принудительное обновление, пропускаем загрузку
    if (!forceRefresh && isCacheValid() && authUser) {
      console.log('Using cached profile data');
      setRefreshing(true);
      
      // Делаем фоновую проверку актуальности данных
      setTimeout(async () => {
        try {
          await fetchProfileData(true);
        } finally {
          setRefreshing(false);
        }
      }, 1000);
      
      return;
    }

    if (!authUser) return;

    setLoading(true);
    try {
      await fetchProfileData();
    } catch (error) {
      console.error('Error loading profile data:', error);
      toast.error('Ошибка загрузки данных профиля');
    } finally {
      setLoading(false);
    }
  }, [authUser, isCacheValid]);

  // Функция загрузки данных с сервера
  const fetchProfileData = useCallback(async (backgroundUpdate = false) => {
    if (!authUser) return;

    try {
      // Параллельная загрузка данных для производительности
      const [profileResult, tasksResult, statsResult, reviewsResult] = await Promise.all([
        usersAPI.getProfile(),
        tasksAPI.getMyTasks(),
        usersAPI.getStats(authUser.id),
        usersAPI.getReviews(authUser.id),
      ]);

      if (profileResult.success && profileResult.data) {
        const userData = profileResult.data;
        const nameParts = (userData.name || '').split(' ');
        const newProfileData = {
          first_name: nameParts[0] || '',
          last_name: nameParts[1] || '',
          middle_name: nameParts[2] || '',
          email: userData.email || '',
          phone: userData.phone || '',
          bio: userData.bio || '',
          location: userData.location || '',
          show_email: userData.show_email ?? true,
          show_phone: userData.show_phone ?? true,
          notifications: userData.notifications ?? true,
        };

        setProfileData(newProfileData);
        saveToCache(STORAGE_KEYS.PROFILE_DATA, newProfileData);
        
        if (!backgroundUpdate && profileResult.data) {
          updateUser(profileResult.data);
        }
      }

      if (statsResult.success) {
        const newStats = statsResult.data || getDefaultStats(authUser);
        setStats(newStats);
        saveToCache(STORAGE_KEYS.PROFILE_STATS, newStats);
      }

      if (reviewsResult.success) {
        const newReviews = reviewsResult.data || [];
        setReviews(newReviews);
        saveToCache(STORAGE_KEYS.PROFILE_REVIEWS, newReviews);
      }

      if (tasksResult.success) {
        const newTasks = tasksResult.data || [];
        setUserTasks(newTasks);
        saveToCache(STORAGE_KEYS.PROFILE_TASKS, newTasks);
      }

      // Сохраняем время последнего обновления
      localStorage.setItem(STORAGE_KEYS.PROFILE_TIMESTAMP, Date.now().toString());

      // Проверяем подключение Telegram
      if (authUser.settings?.telegram_chat_id) {
        setTelegramData({
          telegram_id: authUser.settings.telegram_chat_id,
          telegram_username: '',
          is_connected: true,
        });
      }
    } catch (error) {
      if (!backgroundUpdate) {
        throw error;
      }
      // В фоновом режиме просто логируем ошибку
      console.log('Background update failed:', error);
    }
  }, [authUser, saveToCache, updateUser]);

  // Первоначальная загрузка
  useEffect(() => {
    if (authUser) {
      // Используем таймаут для демонстрации немедленной загрузки статичного контента
      const timer = setTimeout(() => {
        loadInitialData();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [authUser, loadInitialData]);

  // Обработка F5 - предотвращаем перезагрузку данных
  useEffect(() => {
    const handleBeforeUnload = () => {
      // При перезагрузке страницы не очищаем кэш
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  // Обновление данных по требованию (например, при изменении профиля)
  const refreshData = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchProfileData();
      toast.success('Данные обновлены');
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast.error('Ошибка обновления данных');
    } finally {
      setRefreshing(false);
    }
  }, [fetchProfileData]);

  // Обработчики остаются без изменений...
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    
    try {
      const fullName = `${profileData.last_name} ${profileData.first_name} ${profileData.middle_name}`.trim();
      
      const dataToSave = {
        name: fullName,
        email: profileData.email,
        phone: profileData.phone,
        bio: profileData.bio,
        location: profileData.location,
      };

      const profileResult = await usersAPI.updateProfile(dataToSave);
      if (profileResult.success) {
        await usersAPI.updateSettings({
          telegram_notifications: profileData.notifications,
          default_location_type: 'block',
          notification_radius: 1,
          show_on_map: true,
        });

        setIsEditing(false);
        toast.success('Профиль успешно обновлен!');
        
        // Обновляем кэш после сохранения
        if (profileResult.data) {
          updateUser(profileResult.data);
          refreshData(); // Загружаем свежие данные
        }
      } else {
        toast.error(profileResult.message || 'Ошибка обновления профиля');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Ошибка сохранения профиля');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    try {
      const result = await usersAPI.updatePassword(passwordData);
      if (result.success) {
        toast.success('Пароль успешно изменен!');
        setPasswordData({
          current_password: '',
          new_password: '',
          new_password_confirmation: '',
        });
      } else {
        toast.error(result.message || 'Ошибка смены пароля');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error('Ошибка смены пароля');
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Пожалуйста, выберите изображение');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Размер файла не должен превышать 5MB');
      return;
    }

    try {
      const result = await usersAPI.uploadAvatar(file);
      if (result.success) {
        toast.success('Аватар успешно обновлен!');
        if (result.data && result.data.user) {
          updateUser(result.data.user);
        }
        refreshData();
      } else {
        toast.error(result.message || 'Ошибка загрузки аватара');
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error('Ошибка загрузки аватара');
    }
  };

  const handleConnectTelegram = async () => {
    try {
      const result = await usersAPI.connectTelegram({});
      if (result.success) {
        toast.success('Инструкция по подключению Telegram отправлена в чат бота');
        setTelegramData({
          ...telegramData,
          is_connected: true,
        });
      } else {
        toast.error(result.message || 'Ошибка подключения Telegram');
      }
    } catch (error) {
      console.error('Error connecting telegram:', error);
      toast.error('Ошибка подключения Telegram');
    }
  };

  const handleDisconnectTelegram = async () => {
    try {
      const result = await usersAPI.disconnectTelegram();
      if (result.success) {
        toast.success('Telegram отключен');
        setTelegramData({
          telegram_id: '',
          telegram_username: '',
          is_connected: false,
        });
      } else {
        toast.error(result.message || 'Ошибка отключения Telegram');
      }
    } catch (error) {
      console.error('Error disconnecting telegram:', error);
      toast.error('Ошибка отключения Telegram');
    }
  };

  // Вкладки профиля
  const tabs = [
    { id: 'profile', label: 'Профиль', icon: <User size={18} /> },
    { id: 'tasks', label: 'Мои задачи', icon: <Briefcase size={18} /> },
    { id: 'reviews', label: 'Отзывы', icon: <Star size={18} /> },
    { id: 'chats', label: 'Чаты', icon: <MessageSquare size={18} /> },
    { id: 'settings', label: 'Настройки', icon: <Settings size={18} /> },
  ];

  // Форматирование даты
  const formatDate = (dateString) => {
    if (!dateString) return 'неизвестно';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'неизвестно';
    }
  };

  // Очистка кэша (для отладки)
  const clearCache = () => {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    toast.success('Кэш очищен');
    refreshData();
  };

  if (!authUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl font-semibold">Пользователь не найден</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      {/* Анимированный фон */}
      <div className="fixed inset-0 -z-10">
        <div className={`absolute inset-0 transition-all duration-1000 ${
          isDarkMode 
            ? 'bg-gradient-to-br from-dark-background via-gray-900 to-slate-950' 
            : 'bg-gradient-to-br from-light-background via-blue-50/50 to-purple-50/30'
        }`} />
        
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
          <motion.div 
            animate={{ x: [0, 100, 0], y: [0, -50, 0] }}
            transition={{ duration: 20, repeat: Infinity }}
            className={`absolute top-1/4 -left-20 w-96 h-96 rounded-full blur-3xl opacity-20 ${
              isDarkMode ? 'bg-purple-500' : 'bg-blue-300'
            }`}
          />
          <motion.div 
            animate={{ x: [0, -100, 0], y: [0, 50, 0] }}
            transition={{ duration: 15, repeat: Infinity }}
            className={`absolute bottom-1/4 -right-20 w-96 h-96 rounded-full blur-3xl opacity-20 ${
              isDarkMode ? 'bg-cyan-500' : 'bg-purple-300'
            }`}
          />
        </div>
      </div>

      <div className="container mx-auto px-4">
        {/* Кнопка обновления данных */}
        <div className="fixed top-24 right-4 z-10">
          <button
            onClick={refreshData}
            disabled={refreshing}
            className={`p-2 rounded-full shadow-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}
            title="Обновить данные"
          >
            {refreshing ? (
              <Loader className="animate-spin" size={20} />
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )}
          </button>
        </div>

        {/* Шапка профиля - всегда видна сразу */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl p-6 mb-6 border ${isDarkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white/80 border-gray-200'} shadow-lg backdrop-blur-sm`}
        >
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Аватар - всегда статичный */}
            <div className="relative group">
              <div className={`w-24 h-24 rounded-full overflow-hidden border-4 ${isDarkMode ? 'border-blue-400/20' : 'border-blue-500/20'}`}>
                {authUser?.avatar ? (
                  <img 
                    src={authUser.avatar} 
                    alt={authUser.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = `
                        <div class="w-full h-full flex items-center justify-center ${isDarkMode ? 'bg-blue-900/20' : 'bg-blue-100'}">
                          <div class="${isDarkMode ? 'text-blue-400' : 'text-blue-500'}">
                            <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                        </div>
                      `;
                    }}
                  />
                ) : (
                  <div className={`w-full h-full flex items-center justify-center ${isDarkMode ? 'bg-blue-900/20' : 'bg-blue-100'}`}>
                    <User size={40} className={isDarkMode ? 'text-blue-400' : 'text-blue-500'} />
                  </div>
                )}
              </div>
              
              <label className="absolute bottom-0 right-0 p-2 rounded-full bg-white dark:bg-gray-700 shadow-lg cursor-pointer group-hover:scale-110 transition-transform">
                <Camera size={16} className="text-gray-600 dark:text-gray-300" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </label>
            </div>

            {/* Информация - используем статичные данные из контекста */}
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold mb-2">
                    {authUser?.name || 'Пользователь'}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <Mail size={14} />
                      <span>{authUser?.email}</span>
                    </div>
                    {authUser?.phone && (
                      <div className="flex items-center gap-1">
                        <Phone size={14} />
                        <span>{authUser.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <Calendar size={14} />
                      <span>На сайте с {formatDate(authUser?.created_at)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => setIsEditing(false)}
                        className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-sm ${
                          isDarkMode 
                            ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        <X size={16} />
                        Отмена
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        className="px-3 py-1.5 rounded-lg flex items-center gap-2 text-sm bg-green-500 text-white hover:bg-green-600"
                      >
                        <Save size={16} />
                        Сохранить
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setIsEditing(true)}
                      className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-sm ${
                        isDarkMode 
                          ? 'bg-blue-600 text-white hover:bg-blue-700' 
                          : 'bg-blue-500 text-white hover:bg-blue-600'
                      }`}
                    >
                      <Edit2 size={16} />
                      Редактировать
                    </button>
                  )}
                </div>
              </div>

              {/* Рейтинг и статистика - используем кэшированные данные */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                <div className={`p-3 rounded-lg text-center ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="text-xl font-bold text-blue-500">{stats.tasks_created}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Создано задач</div>
                </div>
                <div className={`p-3 rounded-lg text-center ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="text-xl font-bold text-green-500">{stats.tasks_completed}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Выполнено задач</div>
                </div>
                <div className={`p-3 rounded-lg text-center ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="text-xl font-bold text-purple-500">{stats.tasks_helped}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Помог соседям</div>
                </div>
                <div className={`p-3 rounded-lg text-center ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="text-xl font-bold text-yellow-500">{stats.total_rating}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Рейтинг</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Навигация по вкладкам */}
        <div className="mb-6">
          <div className="flex space-x-1 overflow-x-auto pb-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? isDarkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
                    : isDarkMode
                      ? 'text-gray-300 hover:bg-gray-700'
                      : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Индикатор загрузки только для динамического контента */}
        {loading && (
          <div className={`rounded-2xl p-6 mb-6 border ${isDarkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white/80 border-gray-200'} shadow-lg backdrop-blur-sm`}>
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          </div>
        )}

        {/* Содержимое вкладок - показываем всегда, данные уже есть из кэша */}
        <div className={`rounded-2xl p-6 border ${isDarkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white/80 border-gray-200'} shadow-lg backdrop-blur-sm`}>
          
          {/* Вкладка: Редактирование профиля */}
          {activeTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Основная информация */}
                <div className="space-y-4">
                  <h2 className="text-xl font-bold">Основная информация</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Фамилия</label>
                      <input
                        type="text"
                        name="last_name"
                        value={profileData.last_name}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'} ${!isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="Иванов"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-1">Имя</label>
                      <input
                        type="text"
                        name="first_name"
                        value={profileData.first_name}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'} ${!isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="Иван"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">Отчество</label>
                      <input
                        type="text"
                        name="middle_name"
                        value={profileData.middle_name}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'} ${!isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="Иванович"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-1">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={profileData.email}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'} ${!isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="example@email.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Телефон</label>
                    <input
                      type="tel"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      className={`w-full px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'} ${!isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                      placeholder="+7 (999) 999-99-99"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">О себе</label>
                    <textarea
                      name="bio"
                      value={profileData.bio}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                      rows={3}
                      className={`w-full px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'} ${!isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                      placeholder="Расскажите о себе, своих навыках и интересах..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Местоположение</label>
                    <div className="flex gap-2">
                      <MapPin className={`mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} size={18} />
                      <input
                        type="text"
                        name="location"
                        value={profileData.location}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        className={`flex-1 px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'} ${!isEditing ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder="Ваш город или район"
                      />
                    </div>
                  </div>
                </div>

                {/* Статистика и награды */}
                <div className="space-y-4">
                  <h2 className="text-xl font-bold">Статистика и достижения</h2>
                  
                  <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Рейтинг сообщества</span>
                        <div className="flex items-center gap-2">
                          <Star className="text-yellow-500" size={18} />
                          <span className="font-bold">{stats.total_rating || authUser?.rating || 0}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Всего отзывов</span>
                        <span className="font-bold">{reviews.length}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Помог соседям</span>
                        <span className="font-bold">{stats.tasks_helped || authUser?.helpful_tasks || 0} раз</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Выполнено задач</span>
                        <span className="font-bold">{stats.tasks_completed || authUser?.completed_tasks || 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* Награды */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Достижения</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { icon: <Award className="text-yellow-500" />, title: 'Активный сосед', earned: stats.tasks_helped > 0 },
                        { icon: <Heart className="text-red-500" />, title: 'Помощник месяца', earned: stats.tasks_helped > 5 },
                        { icon: <Users className="text-blue-500" />, title: 'Лидер сообщества', earned: stats.total_rating > 4 },
                        { icon: <CheckCircle className="text-green-500" />, title: 'Надежный', earned: stats.tasks_completed > 0 },
                      ].map((badge, index) => (
                        <div key={index} className={`p-3 rounded-lg flex items-center gap-3 ${badge.earned ? (isDarkMode ? 'bg-green-500/10' : 'bg-green-100') : (isDarkMode ? 'bg-gray-700/30' : 'bg-gray-100')}`}>
                          {badge.icon}
                          <div>
                            <div className="font-medium text-sm">{badge.title}</div>
                            <div className={`text-xs ${badge.earned ? 'text-green-600' : 'text-gray-500'}`}>
                              {badge.earned ? 'Получено' : 'В процессе'}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Вкладка: Мои задачи */}
          {activeTab === 'tasks' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Мои задачи</h2>
                <div className="flex gap-2">
                  <button className={`px-3 py-1.5 rounded-lg ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                    Активные
                  </button>
                  <button className={`px-3 py-1.5 rounded-lg ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                    Завершенные
                  </button>
                </div>
              </div>

              {userTasks.length > 0 ? (
                <div className="space-y-3">
                  {userTasks.slice(0, 5).map((task) => (
                    <div key={task.id} className={`p-4 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold mb-1">{task.title}</h3>
                          <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
                            {task.description?.substring(0, 80)}...
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          task.status === 'active' || task.status === 'pending' || task.status === 'in_progress'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : task.status === 'completed'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {task.status === 'active' ? 'Активна' : 
                           task.status === 'pending' ? 'Ожидает' :
                           task.status === 'in_progress' ? 'В работе' :
                           task.status === 'completed' ? 'Завершена' : 'Отменена'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <span>Создано: {formatDate(task.created_at)}</span>
                        <span>{task.responses_count || 0} откликов</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Briefcase className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                  <h3 className="text-lg font-semibold mb-1">У вас пока нет задач</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-3 text-sm">
                    Создайте первую задачу, чтобы получить помощь от соседей
                  </p>
                  <a 
                    href="/tasks/create"
                    className={`px-4 py-2 rounded-lg inline-block ${isDarkMode ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                  >
                    Создать задачу
                  </a>
                </div>
              )}
            </motion.div>
          )}

          {/* Вкладка: Отзывы */}
          {activeTab === 'reviews' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-bold">Отзывы обо мне</h2>
              
              {reviews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reviews.map((review) => (
                    <div key={review.id} className={`p-4 rounded-lg border ${isDarkMode ? 'bg-gray-700/50 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                          <User className="text-blue-600 dark:text-blue-400" size={18} />
                        </div>
                        <div>
                          <h4 className="font-semibold">{review.reviewer?.name || 'Аноним'}</h4>
                          <div className="flex items-center gap-1 mt-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                className={i < (review.rating || 5) ? 'text-yellow-500' : 'text-gray-300'}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 text-sm">{review.comment}</p>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                        {formatDate(review.created_at)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Star className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                  <h3 className="text-lg font-semibold mb-1">Пока нет отзывов</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Выполняйте задачи и помогайте соседям, чтобы получать отзывы
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* Вкладка: Настройки */}
          {activeTab === 'settings' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              {/* Настройки конфиденциальности */}
              <div>
                <h2 className="text-xl font-bold mb-4">Настройки конфиденциальности</h2>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg border dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <Mail className="text-gray-500" size={18} />
                      <div>
                        <div className="font-medium">Показывать email</div>
                        <div className="text-xs text-gray-500">Другие пользователи смогут видеть ваш email</div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        name="show_email"
                        checked={profileData.show_email}
                        onChange={handleInputChange}
                        className="sr-only peer"
                      />
                      <div className={`w-10 h-5 rounded-full peer ${isDarkMode ? 'bg-gray-700 peer-checked:bg-blue-600' : 'bg-gray-300 peer-checked:bg-blue-500'}`}></div>
                      <div className="absolute left-[2px] top-[2px] bg-white rounded-full h-4 w-4 transition-transform peer-checked:translate-x-5"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg border dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <Phone className="text-gray-500" size={18} />
                      <div>
                        <div className="font-medium">Показывать телефон</div>
                        <div className="text-xs text-gray-500">Другие пользователи смогут видеть ваш телефон</div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        name="show_phone"
                        checked={profileData.show_phone}
                        onChange={handleInputChange}
                        className="sr-only peer"
                      />
                      <div className={`w-10 h-5 rounded-full peer ${isDarkMode ? 'bg-gray-700 peer-checked:bg-blue-600' : 'bg-gray-300 peer-checked:bg-blue-500'}`}></div>
                      <div className="absolute left-[2px] top-[2px] bg-white rounded-full h-4 w-4 transition-transform peer-checked:translate-x-5"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg border dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <Bell className="text-gray-500" size={18} />
                      <div>
                        <div className="font-medium">Уведомления</div>
                        <div className="text-xs text-gray-500">Получать уведомления о новых задачах и сообщениях</div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        name="notifications"
                        checked={profileData.notifications}
                        onChange={handleInputChange}
                        className="sr-only peer"
                      />
                      <div className={`w-10 h-5 rounded-full peer ${isDarkMode ? 'bg-gray-700 peer-checked:bg-blue-600' : 'bg-gray-300 peer-checked:bg-blue-500'}`}></div>
                      <div className="absolute left-[2px] top-[2px] bg-white rounded-full h-4 w-4 transition-transform peer-checked:translate-x-5"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Смена пароля */}
              <div>
                <h2 className="text-xl font-bold mb-4">Смена пароля</h2>
                <form onSubmit={handleChangePassword} className="space-y-3 max-w-md">
                  <div>
                    <label className="block text-sm font-medium mb-1">Текущий пароль</label>
                    <input
                      type="password"
                      name="current_password"
                      value={passwordData.current_password}
                      onChange={handlePasswordChange}
                      className={`w-full px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'}`}
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Новый пароль</label>
                    <input
                      type="password"
                      name="new_password"
                      value={passwordData.new_password}
                      onChange={handlePasswordChange}
                      className={`w-full px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'}`}
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Подтверждение пароля</label>
                    <input
                      type="password"
                      name="new_password_confirmation"
                      value={passwordData.new_password_confirmation}
                      onChange={handlePasswordChange}
                      className={`w-full px-3 py-2 rounded-lg border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-black'}`}
                      required
                    />
                  </div>
                  
                  <button
                    type="submit"
                    className={`px-4 py-2 rounded-lg ${isDarkMode ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                  >
                    Сменить пароль
                  </button>
                </form>
              </div>

              {/* Интеграции */}
              <div>
                <h2 className="text-xl font-bold mb-4">Интеграции</h2>
                <div className={`p-4 rounded-lg border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <Wifi className="text-blue-600 dark:text-blue-400" size={20} />
                      </div>
                      <div>
                        <div className="font-semibold">Telegram</div>
                        <div className="text-xs text-gray-500">
                          Получайте уведомления в Telegram
                        </div>
                      </div>
                    </div>
                    
                    {telegramData.is_connected ? (
                      <div className="flex items-center gap-3">
                        <span className="text-green-600 dark:text-green-400">Подключено</span>
                        <button 
                          onClick={handleDisconnectTelegram}
                          className="px-4 py-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
                        >
                          <Unlink size={18} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={handleConnectTelegram}
                        className="px-4 py-2 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200"
                      >
                        <Link size={18} />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Опасная зона */}
              <div>
                <h2 className="text-xl font-bold mb-4 text-red-600">Опасная зона</h2>
                <div className={`p-4 rounded-lg border border-red-200 dark:border-red-900/50 ${isDarkMode ? 'bg-red-900/10' : 'bg-red-50'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-red-700 dark:text-red-400">Выйти из аккаунта</div>
                      <div className="text-xs text-red-600 dark:text-red-500">
                        После выхода потребуется снова вводить пароль
                      </div>
                    </div>
                    <button
                      onClick={logout}
                      className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 flex items-center gap-2 text-sm"
                    >
                      <LogOut size={16} />
                      Выйти из аккаунта
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;