import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, MessageSquare, Briefcase, AlertCircle, 
  CheckCircle, Trash2, CheckCheck, Filter, 
  Clock, Star, Users, Award, X
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useNotifications } from '../contexts/NotificationContext';
import { toast } from 'react-hot-toast';

const NotificationsPage = () => {
  const { isDarkMode } = useTheme();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    refreshNotifications,
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [isSelectMode, setIsSelectMode] = useState(false);

  useEffect(() => {
    refreshNotifications();
  }, []);

  const filteredNotifications = notifications.filter(notification => {
    if (activeFilter === 'unread') return !notification.isRead;
    if (activeFilter === 'read') return notification.isRead;
    return true;
  });

  const getNotificationIcon = (type) => {
    const icons = {
      message: <MessageSquare className="text-blue-500" size={20} />,
      task: <Briefcase className="text-green-500" size={20} />,
      rating: <Star className="text-yellow-500" size={20} />,
      system: <AlertCircle className="text-purple-500" size={20} />,
      welcome: <CheckCircle className="text-green-500" size={20} />,
    };
    return icons[type] || <Bell className="text-gray-500" size={20} />;
  };

  const getNotificationColor = (type) => {
    const colors = {
      message: isDarkMode ? 'bg-blue-500/10 border-blue-500/20' : 'bg-blue-50 border-blue-200',
      task: isDarkMode ? 'bg-green-500/10 border-green-500/20' : 'bg-green-50 border-green-200',
      rating: isDarkMode ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200',
      system: isDarkMode ? 'bg-purple-500/10 border-purple-500/20' : 'bg-purple-50 border-purple-200',
      welcome: isDarkMode ? 'bg-green-500/10 border-green-500/20' : 'bg-green-50 border-green-200',
    };
    return colors[type] || (isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Сегодня';
    } else if (diffDays === 1) {
      return 'Вчера';
    } else if (diffDays < 7) {
      return `${diffDays} дня назад`;
    } else {
      return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: diffDays > 365 ? 'numeric' : undefined,
      });
    }
  };

  const handleMarkSelectedAsRead = () => {
    selectedNotifications.forEach(id => markAsRead(id));
    setSelectedNotifications([]);
    setIsSelectMode(false);
    toast.success('Уведомления помечены как прочитанные');
  };

  const handleDeleteSelected = () => {
    selectedNotifications.forEach(id => deleteNotification(id));
    setSelectedNotifications([]);
    setIsSelectMode(false);
    toast.success('Уведомления удалены');
  };

  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n.id));
    }
  };

  const handleNotificationSelect = (id) => {
    setSelectedNotifications(prev => 
      prev.includes(id) 
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const handleClearAll = () => {
    if (window.confirm('Вы уверены, что хотите удалить все уведомления?')) {
      clearAll();
      toast.success('Все уведомления удалены');
    }
  };

  const filters = [
    { id: 'all', label: 'Все', count: notifications.length },
    { id: 'unread', label: 'Непрочитанные', count: unreadCount },
    { id: 'read', label: 'Прочитанные', count: notifications.length - unreadCount },
  ];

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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl p-6 border ${isDarkMode ? 'bg-gray-800/80 border-gray-700' : 'bg-white/80 border-gray-200'} shadow-lg backdrop-blur-sm`}
        >
          {/* Заголовок и действия */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                <Bell className={isDarkMode ? 'text-blue-400' : 'text-blue-600'} size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Уведомления</h1>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {unreadCount > 0 
                    ? `У вас ${unreadCount} непрочитанных уведомлений` 
                    : 'Все уведомления прочитаны'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {isSelectMode ? (
                <>
                  <button
                    onClick={handleMarkSelectedAsRead}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white`}
                  >
                    <CheckCheck size={18} />
                    Прочитать выбранные
                  </button>
                  <button
                    onClick={handleDeleteSelected}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isDarkMode ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400' : 'bg-red-50 hover:bg-red-100 text-red-600'}`}
                  >
                    <Trash2 size={18} />
                    Удалить выбранные
                  </button>
                  <button
                    onClick={() => setIsSelectMode(false)}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                  >
                    <X size={18} />
                    Отмена
                  </button>
                </>
              ) : (
                <>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white`}
                    >
                      <CheckCheck size={18} />
                      Прочитать все
                    </button>
                  )}
                  <button
                    onClick={() => setIsSelectMode(true)}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                  >
                    <Filter size={18} />
                    Выбрать
                  </button>
                  {notifications.length > 0 && (
                    <button
                      onClick={handleClearAll}
                      className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isDarkMode ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400' : 'bg-red-50 hover:bg-red-100 text-red-600'}`}
                    >
                      <Trash2 size={18} />
                      Очистить все
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Фильтры */}
          <div className="flex flex-wrap gap-2 mb-6">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all ${
                  activeFilter === filter.id
                    ? isDarkMode
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-500 text-white'
                    : isDarkMode
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <span>{filter.label}</span>
                {filter.count > 0 && (
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    activeFilter === filter.id
                      ? 'bg-white/20'
                      : isDarkMode
                        ? 'bg-gray-600'
                        : 'bg-gray-300'
                  }`}>
                    {filter.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Список уведомлений */}
          <div className="space-y-3">
            {filteredNotifications.length > 0 ? (
              <>
                {isSelectMode && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 dark:bg-blue-500/10 mb-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedNotifications.length === filteredNotifications.length}
                        onChange={handleSelectAll}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                      <span className="text-sm">
                        Выбрано: {selectedNotifications.length} из {filteredNotifications.length}
                      </span>
                    </div>
                    <button
                      onClick={handleSelectAll}
                      className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {selectedNotifications.length === filteredNotifications.length ? 'Снять все' : 'Выбрать все'}
                    </button>
                  </div>
                )}
                
                {filteredNotifications.map((notification) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`p-4 rounded-xl border transition-all duration-200 ${getNotificationColor(notification.type)} 
                      ${!notification.isRead && !isSelectMode ? 'ring-1 ring-blue-500/50' : ''}`}
                  >
                    <div className="flex items-start gap-4">
                      {isSelectMode && (
                        <input
                          type="checkbox"
                          checked={selectedNotifications.includes(notification.id)}
                          onChange={() => handleNotificationSelect(notification.id)}
                          className="w-4 h-4 mt-1 rounded border-gray-300"
                        />
                      )}
                      
                      <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-white'}`}>
                        {getNotificationIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-lg mb-1">{notification.title}</h3>
                            <p className={`text-gray-600 dark:text-gray-400 ${isSelectMode ? 'line-clamp-1' : ''}`}>
                              {notification.message}
                            </p>
                          </div>
                          
                          {!isSelectMode && (
                            <div className="flex items-center gap-2">
                              {!notification.isRead && (
                                <button
                                  onClick={() => markAsRead(notification.id)}
                                  className={`px-3 py-1 rounded-lg text-sm ${isDarkMode ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}`}
                                >
                                  Прочитать
                                </button>
                              )}
                              <button
                                onClick={() => deleteNotification(notification.id)}
                                className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                              >
                                <Trash2 size={16} className="text-gray-500" />
                              </button>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
                          <div className="flex items-center gap-4 text-sm">
                            <span className={`flex items-center gap-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              <Clock size={14} />
                              {formatDate(notification.createdAt)}
                            </span>
                            {!notification.isRead && !isSelectMode && (
                              <span className={`px-2 py-0.5 rounded-full text-xs ${isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                                Новое
                              </span>
                            )}
                          </div>
                          
                          {notification.action && !isSelectMode && (
                            <a
                              href={notification.action.href}
                              className={`text-sm font-medium ${isDarkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}
                            >
                              {notification.action.label} →
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </>
            ) : (
              <div className="text-center py-16">
                <Bell className="w-20 h-20 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  {activeFilter === 'all' 
                    ? 'Нет уведомлений' 
                    : activeFilter === 'unread' 
                    ? 'Нет непрочитанных уведомлений' 
                    : 'Нет прочитанных уведомлений'}
                </h3>
                <p className={`text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-6`}>
                  {activeFilter === 'all' 
                    ? 'Здесь будут появляться уведомления о новых задачах, сообщениях и событиях' 
                    : 'Отличная работа! Вы прочитали все уведомления.'}
                </p>
                <button
                  onClick={refreshNotifications}
                  className={`px-4 py-2 rounded-lg ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}
                >
                  Обновить
                </button>
              </div>
            )}
          </div>

          {/* Статистика */}
          {notifications.length > 0 && !isSelectMode && (
            <div className={`mt-8 pt-6 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <h3 className="font-semibold mb-3">Статистика уведомлений</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="text-2xl font-bold">{notifications.length}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Всего</div>
                </div>
                <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="text-2xl font-bold text-blue-500">{unreadCount}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Непрочитанных</div>
                </div>
                <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="text-2xl font-bold text-green-500">{notifications.filter(n => n.type === 'task').length}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Задачи</div>
                </div>
                <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
                  <div className="text-2xl font-bold text-purple-500">{notifications.filter(n => n.type === 'message').length}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">Сообщения</div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default NotificationsPage;