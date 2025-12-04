import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Menu, X, User, Bell, Plus, LogOut, Sun, Moon, 
  Search, Home, Briefcase, Heart, List, MessageSquare,
  CheckCircle, AlertCircle, Star, Settings, Clock,
  Trash2, CheckCheck
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { motion, AnimatePresence } from 'framer-motion';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated } = useAuth();
  const {
    unreadCount,
    notifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    getRecentNotifications,
    refreshNotifications,
  } = useNotifications();

  const notificationRef = useRef(null);
  const menuRef = useRef(null);

  // Закрытие меню при клике вне его
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setIsMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tasks?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);
    if (notification.action?.href) {
      navigate(notification.action.href);
    }
    setIsNotificationOpen(false);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} мин назад`;
    } else if (diffHours < 24) {
      return `${diffHours} ч назад`;
    } else if (diffDays < 7) {
      return `${diffDays} д назад`;
    } else {
      return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'message':
        return <MessageSquare size={16} className="text-blue-500" />;
      case 'task':
        return <Briefcase size={16} className="text-green-500" />;
      case 'rating':
        return <Star size={16} className="text-yellow-500" />;
      case 'system':
        return <AlertCircle size={16} className="text-purple-500" />;
      case 'welcome':
        return <CheckCircle size={16} className="text-green-500" />;
      default:
        return <Bell size={16} className="text-gray-500" />;
    }
  };

  const navItems = [
    { label: 'Главная', href: '/', icon: <Home size={18} /> },
    { label: 'Все задачи', href: '/tasks', icon: <Briefcase size={18} /> },
    { label: 'Помочь', href: '/tasks?type=free', icon: <Heart size={18} /> },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className={`sticky top-0 z-50 transition-colors duration-300 backdrop-blur-md
      ${isDarkMode 
        ? 'bg-gray-900/90 border-b border-gray-800' 
        : 'bg-white/90 border-b border-gray-200 shadow-sm'
      }`}
    >
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Логотип */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-110
              ${isDarkMode 
                ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20' 
                : 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/30'
              }`}
            >
              <span className="text-white font-bold text-lg">К</span>
            </div>
            <div className="flex flex-col">
              <span className={`text-xl font-bold tracking-tight transition-colors
                ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
              >
                МойКвартал
              </span>
              <span className={`text-xs transition-colors ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Соседская помощь
              </span>
            </div>
          </Link>

          {/* Поиск */}
          <div className="hidden md:flex flex-1 max-w-xl mx-6">
            <form onSubmit={handleSearch} className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Найти задачу..."
                className={`w-full px-4 py-2 pl-10 rounded-xl border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                  ${isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-500' 
                    : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
              />
              <Search className={`absolute left-3 top-2.5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} size={18} />
            </form>
          </div>

          {/* Действия */}
          <div className="flex items-center space-x-3">
            {/* Переключатель темы */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl transition-all duration-300 hover:scale-110 active:scale-95
                ${isDarkMode 
                  ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              aria-label={isDarkMode ? 'Переключить на светлую тему' : 'Переключить на темную тему'}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {isAuthenticated && user ? (
              <>
                {/* Создать задачу */}
                <Link
                  to="/tasks/create"
                  className={`hidden md:flex items-center space-x-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-300 hover:scale-105 active:scale-95
                    ${isDarkMode 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/20' 
                      : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-lg shadow-blue-500/30'
                    }`}
                >
                  <Plus size={18} />
                  <span>Создать</span>
                </Link>
                
                {/* Уведомления */}
                <div className="relative" ref={notificationRef}>
                  <button 
                    onClick={() => {
                      setIsNotificationOpen(!isNotificationOpen);
                      setIsMenuOpen(false);
                    }}
                    className={`relative p-2.5 rounded-xl transition-all duration-300 hover:scale-110
                      ${isDarkMode 
                        ? 'text-gray-300 hover:text-white hover:bg-gray-800' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                    aria-label="Уведомления"
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span className={`absolute top-1.5 right-1.5 w-4 h-4 rounded-full text-xs flex items-center justify-center font-bold animate-pulse
                        ${isDarkMode ? 'bg-red-500 text-white' : 'bg-red-500 text-white'}`}
                      >
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Выпадающий список уведомлений */}
                  <AnimatePresence>
                    {isNotificationOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        className={`absolute right-0 mt-2 w-96 rounded-2xl shadow-2xl z-50 overflow-hidden
                          ${isDarkMode 
                            ? 'bg-gray-900 border border-gray-800' 
                            : 'bg-white border border-gray-200'
                          }`}
                      >
                        <div className={`flex items-center justify-between px-4 py-3 border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">Уведомления</h3>
                            {unreadCount > 0 && (
                              <span className={`px-2 py-0.5 text-xs rounded-full ${isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                                {unreadCount} новых
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {unreadCount > 0 && (
                              <button
                                onClick={markAllAsRead}
                                className={`p-1.5 rounded-lg ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                                title="Отметить все как прочитанные"
                              >
                                <CheckCheck size={16} />
                              </button>
                            )}
                            <Link
                              to="/notifications"
                              className={`p-1.5 rounded-lg ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                              onClick={() => setIsNotificationOpen(false)}
                              title="Все уведомления"
                            >
                              <Settings size={16} />
                            </Link>
                          </div>
                        </div>
                        
                        <div className="max-h-96 overflow-y-auto">
                          {notifications.length > 0 ? (
                            <div className="divide-y divide-gray-200 dark:divide-gray-800">
                              {getRecentNotifications(5).map((notification) => (
                                <motion.div
                                  key={notification.id}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  className={`p-4 cursor-pointer transition-colors relative group
                                    ${notification.isRead 
                                      ? (isDarkMode ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50/50') 
                                      : (isDarkMode ? 'bg-blue-500/10 hover:bg-blue-500/20' : 'bg-blue-50/50 hover:bg-blue-100/50')
                                    }`}
                                  onClick={() => handleNotificationClick(notification)}
                                >
                                  <div className="flex items-start gap-3">
                                    <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                                      {getNotificationIcon(notification.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-start justify-between gap-2">
                                        <h4 className="font-medium text-sm truncate">
                                          {notification.title}
                                        </h4>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            deleteNotification(notification.id);
                                          }}
                                          className={`opacity-0 group-hover:opacity-100 p-1 rounded ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-200'}`}
                                        >
                                          <Trash2 size={14} className="text-gray-500" />
                                        </button>
                                      </div>
                                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                                        {notification.message}
                                      </p>
                                      <div className="flex items-center justify-between mt-2">
                                        <span className="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1">
                                          <Clock size={12} />
                                          {formatTime(notification.createdAt)}
                                        </span>
                                        {!notification.isRead && (
                                          <span className={`w-2 h-2 rounded-full animate-pulse ${isDarkMode ? 'bg-blue-500' : 'bg-blue-500'}`} />
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          ) : (
                            <div className="px-4 py-8 text-center">
                              <Bell className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                              <p className="text-gray-500 dark:text-gray-400">Нет уведомлений</p>
                              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                                Здесь будут появляться новые уведомления
                              </p>
                            </div>
                          )}
                        </div>
                        
                        <div className={`px-4 py-3 border-t ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
                          <Link
                            to="/notifications"
                            className="block text-center text-sm font-medium text-blue-500 hover:text-blue-600 py-2"
                            onClick={() => setIsNotificationOpen(false)}
                          >
                            Все уведомления →
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Профиль пользователя */}
                <div className="relative" ref={menuRef}>
                  <button
                    onClick={() => {
                      setIsMenuOpen(!isMenuOpen);
                      setIsNotificationOpen(false);
                    }}
                    className={`flex items-center space-x-2 p-1.5 rounded-xl transition-all duration-300 hover:scale-105
                      ${isDarkMode 
                        ? 'hover:bg-gray-800' 
                        : 'hover:bg-gray-100'
                      }`}
                    aria-label="Меню пользователя"
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300
                      ${isDarkMode 
                        ? 'bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-blue-400 border border-blue-500/20' 
                        : 'bg-gradient-to-br from-blue-100 to-purple-100 text-blue-600 border border-blue-200'
                      }`}
                    >
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full rounded-xl object-cover" />
                      ) : (
                        <User size={18} />
                      )}
                    </div>
                    <div className="hidden md:flex flex-col items-start">
                      <span className={`text-sm font-medium transition-colors
                        ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
                      >
                        {user.name.split(' ')[0]}
                      </span>
                      <span className={`text-xs transition-colors ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Рейтинг: {user.rating || 0}⭐
                      </span>
                    </div>
                  </button>

                  {/* Выпадающее меню пользователя */}
                  <AnimatePresence>
                    {isMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        className={`absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl py-2 z-50
                          ${isDarkMode 
                            ? 'bg-gray-900 border border-gray-800' 
                            : 'bg-white border border-gray-200'
                          }`}
                      >
                        <div className="px-4 py-3 border-b dark:border-gray-800">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                              ${isDarkMode 
                                ? 'bg-gradient-to-br from-blue-500/20 to-purple-500/20' 
                                : 'bg-gradient-to-br from-blue-100 to-purple-100'
                              }`}
                            >
                              {user.avatar ? (
                                <img src={user.avatar} alt={user.name} className="w-full h-full rounded-xl object-cover" />
                              ) : (
                                <User className={isDarkMode ? 'text-blue-400' : 'text-blue-600'} size={20} />
                              )}
                            </div>
                            <div>
                              <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {user.name}
                              </div>
                              <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                {user.email}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="py-2">
                          <Link
                            to="/profile"
                            className={`flex items-center space-x-2 px-4 py-2.5 transition-all duration-200 hover:scale-[1.02]
                              ${isDarkMode 
                                ? 'text-gray-300 hover:bg-gray-800 hover:text-white' 
                                : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                              }`}
                            onClick={() => setIsMenuOpen(false)}
                          >
                            <User size={18} />
                            <span>Мой профиль</span>
                          </Link>
                          <Link
                            to="/tasks?my=true"
                            className={`flex items-center space-x-2 px-4 py-2.5 transition-all duration-200 hover:scale-[1.02]
                              ${isDarkMode 
                                ? 'text-gray-300 hover:bg-gray-800 hover:text-white' 
                                : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                              }`}
                            onClick={() => setIsMenuOpen(false)}
                          >
                            <Briefcase size={18} />
                            <span>Мои задачи</span>
                          </Link>
                          <Link
                            to="/tasks"
                            className={`flex items-center space-x-2 px-4 py-2.5 transition-all duration-200 hover:scale-[1.02]
                              ${isDarkMode 
                                ? 'text-gray-300 hover:bg-gray-800 hover:text-white' 
                                : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                              }`}
                            onClick={() => setIsMenuOpen(false)}
                          >
                            <List size={18} />
                            <span>Все задачи</span>
                          </Link>
                          <Link
                            to="/notifications"
                            className={`flex items-center space-x-2 px-4 py-2.5 transition-all duration-200 hover:scale-[1.02]
                              ${isDarkMode 
                                ? 'text-gray-300 hover:bg-gray-800 hover:text-white' 
                                : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                              }`}
                            onClick={() => setIsMenuOpen(false)}
                          >
                            <Bell size={18} />
                            <span>Уведомления</span>
                            {unreadCount > 0 && (
                              <span className={`ml-auto px-1.5 py-0.5 text-xs rounded-full ${isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                                {unreadCount}
                              </span>
                            )}
                          </Link>
                        </div>
                        
                        <div className={`px-4 py-2 border-t ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
                          <button
                            onClick={handleLogout}
                            className={`flex items-center justify-center space-x-2 w-full px-4 py-2.5 rounded-xl transition-all duration-200 hover:scale-[1.02] font-medium
                              ${isDarkMode 
                                ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300' 
                                : 'bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700'
                              }`}
                          >
                            <LogOut size={18} />
                            <span>Выйти</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link 
                  to="/login" 
                  className={`px-4 py-2.5 rounded-xl font-medium transition-all duration-300 hover:scale-105
                    ${isDarkMode 
                      ? 'text-gray-300 hover:text-white hover:bg-gray-800' 
                      : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                >
                  Войти
                </Link>
                <Link 
                  to="/register" 
                  className={`px-4 py-2.5 rounded-xl font-medium transition-all duration-300 hover:scale-105 shadow-lg
                    ${isDarkMode 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-blue-500/20' 
                      : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-blue-500/30'
                    }`}
                >
                  Регистрация
                </Link>
              </div>
            )}

            {/* Мобильное меню */}
            <button
              className={`md:hidden p-2.5 rounded-xl transition-all duration-300 hover:scale-110
                ${isDarkMode 
                  ? 'text-gray-300 hover:text-white hover:bg-gray-800' 
                  : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
                }`}
              onClick={() => {
                setIsMenuOpen(!isMenuOpen);
                setIsNotificationOpen(false);
              }}
              aria-label="Открыть меню"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Мобильное меню */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`md:hidden mt-4 overflow-hidden
                ${isDarkMode ? 'border-t border-gray-800' : 'border-t border-gray-200'}`}
            >
              {/* Поиск для мобильных */}
              <form onSubmit={handleSearch} className="relative mb-4">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Найти задачу..."
                  className={`w-full px-4 py-2 pl-10 rounded-xl border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    ${isDarkMode 
                      ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-500' 
                      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                />
                <Search className={`absolute left-3 top-2.5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} size={18} />
              </form>

              <div className="flex flex-col space-y-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    className={`flex items-center space-x-3 py-2.5 px-3 rounded-xl transition-all duration-200 hover:scale-[1.02]
                      ${isActive(item.href)
                        ? isDarkMode
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20'
                          : 'bg-blue-50 text-blue-600 border border-blue-200'
                        : isDarkMode
                          ? 'text-gray-300 hover:bg-gray-800 hover:text-white'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.icon}
                    <span className="font-medium">{item.label}</span>
                  </Link>
                ))}
                
                {isAuthenticated && user && (
                  <>
                    <div className="h-px my-2 bg-gray-200 dark:bg-gray-800" />
                    <Link
                      to="/tasks/create"
                      className={`flex items-center space-x-3 py-2.5 px-3 rounded-xl transition-all duration-200 hover:scale-[1.02] font-medium
                        ${isDarkMode
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                          : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                        }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Plus size={18} />
                      <span>Создать задачу</span>
                    </Link>
                    <Link
                      to="/profile"
                      className={`flex items-center space-x-3 py-2.5 px-3 rounded-xl transition-all duration-200 hover:scale-[1.02]
                        ${isDarkMode
                          ? 'text-gray-300 hover:bg-gray-800 hover:text-white'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <User size={18} />
                      <span>Мой профиль</span>
                    </Link>
                    <Link
                      to="/notifications"
                      className={`flex items-center space-x-3 py-2.5 px-3 rounded-xl transition-all duration-200 hover:scale-[1.02]
                        ${isDarkMode
                          ? 'text-gray-300 hover:bg-gray-800 hover:text-white'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Bell size={18} />
                      <span>Уведомления</span>
                      {unreadCount > 0 && (
                        <span className={`ml-auto px-1.5 py-0.5 text-xs rounded-full ${isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Header;