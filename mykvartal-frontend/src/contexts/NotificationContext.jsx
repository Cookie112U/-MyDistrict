import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { toast } from 'react-hot-toast';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [lastChecked, setLastChecked] = useState(null);
  
  // Симуляция WebSocket соединения
  const [wsConnection, setWsConnection] = useState(null);

  // Инициализируем приветственное уведомление
  useEffect(() => {
    if (isAuthenticated && user) {
      const welcomeNotification = {
        id: Date.now(),
        type: 'welcome',
        title: 'Добро пожаловать!',
        message: 'Рады видеть вас в МойКвартал! Здесь вы можете найти помощь от соседей или предложить свою.',
        isRead: false,
        createdAt: new Date().toISOString(),
        icon: '👋',
        action: {
          label: 'Начать',
          href: '/tasks'
        }
      };

      // Проверяем, не показывали ли уже приветствие
      const hasSeenWelcome = localStorage.getItem('has_seen_welcome');
      if (!hasSeenWelcome) {
        setNotifications(prev => [welcomeNotification, ...prev]);
        setUnreadCount(prev => prev + 1);
        localStorage.setItem('has_seen_welcome', 'true');
      }

      // Загружаем остальные уведомления
      loadNotifications();
      
      // Создаем симуляцию WebSocket соединения
      setupWebSocket();
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }

    return () => {
      if (wsConnection) {
        wsConnection.close();
      }
    };
  }, [isAuthenticated, user]);

  const setupWebSocket = () => {
    // В реальном приложении здесь было бы WebSocket соединение
    // Для демо симулируем периодические уведомления
    const interval = setInterval(() => {
      if (Math.random() > 0.7 && isAuthenticated) { // 30% шанс на уведомление
        const newNotification = generateRandomNotification();
        addNotification(newNotification);
      }
    }, 30000); // Каждые 30 секунд

    return () => clearInterval(interval);
  };

  const generateRandomNotification = () => {
    const notificationTypes = [
      {
        type: 'task',
        title: 'Новая задача рядом',
        message: 'Кто-то поблизости ищет помощь с ремонтом',
        icon: '🔨',
        action: { label: 'Посмотреть', href: '/tasks' }
      },
      {
        type: 'message',
        title: 'Новое сообщение',
        message: 'Вам написали в чате по задаче "Помощь с переездом"',
        icon: '💬',
        action: { label: 'Открыть чат', href: '/chats' }
      },
      {
        type: 'rating',
        title: 'Новый отзыв',
        message: 'Вашу помощь оценили на 5 звёзд!',
        icon: '⭐',
        action: { label: 'Посмотреть', href: '/profile/reviews' }
      },
      {
        type: 'system',
        title: 'Обновление сервиса',
        message: 'Добавлены новые категории задач',
        icon: '🔄',
        action: { label: 'Узнать больше', href: '/news' }
      }
    ];

    const randomType = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
    
    return {
      id: Date.now(),
      ...randomType,
      isRead: false,
      createdAt: new Date().toISOString()
    };
  };

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    
    setIsLoading(true);
    try {
      // В реальном приложении здесь был бы API запрос
      // Для демо используем localStorage
      const savedNotifications = localStorage.getItem(`notifications_${user.id}`);
      if (savedNotifications) {
        const parsed = JSON.parse(savedNotifications);
        setNotifications(parsed);
        setUnreadCount(parsed.filter(n => !n.isRead).length);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setIsLoading(false);
      setLastChecked(new Date());
    }
  }, [isAuthenticated, user]);

  const saveNotifications = useCallback((notifs) => {
    if (!user?.id) return;
    localStorage.setItem(`notifications_${user.id}`, JSON.stringify(notifs));
  }, [user]);

  const addNotification = useCallback((notification) => {
    setNotifications(prev => {
      const newNotifications = [notification, ...prev];
      saveNotifications(newNotifications);
      return newNotifications;
    });
    setUnreadCount(prev => prev + 1);
    
    // Показываем toast уведомление
    toast.success(notification.message, {
      icon: notification.icon,
      duration: 5000,
    });
  }, [saveNotifications]);

  const markAsRead = useCallback((notificationId) => {
    setNotifications(prev => {
      const updated = prev.map(notif => 
        notif.id === notificationId ? { ...notif, isRead: true } : notif
      );
      saveNotifications(updated);
      return updated;
    });
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, [saveNotifications]);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => {
      const updated = prev.map(notif => ({ ...notif, isRead: true }));
      saveNotifications(updated);
      return updated;
    });
    setUnreadCount(0);
  }, [saveNotifications]);

  const deleteNotification = useCallback((notificationId) => {
    setNotifications(prev => {
      const updated = prev.filter(notif => notif.id !== notificationId);
      saveNotifications(updated);
      return updated;
    });
    // Обновляем счетчик если удаляем непрочитанное
    const notification = notifications.find(n => n.id === notificationId);
    if (notification && !notification.isRead) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  }, [notifications, saveNotifications]);

  const clearAll = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
    localStorage.removeItem(`notifications_${user.id}`);
  }, [user]);

  const getUnreadNotifications = useCallback(() => {
    return notifications.filter(notif => !notif.isRead);
  }, [notifications]);

  const getRecentNotifications = useCallback((limit = 5) => {
    return notifications.slice(0, limit);
  }, [notifications]);

  const value = {
    notifications,
    unreadCount,
    isLoading,
    lastChecked,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    loadNotifications,
    getUnreadNotifications,
    getRecentNotifications,
    refreshNotifications: loadNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};