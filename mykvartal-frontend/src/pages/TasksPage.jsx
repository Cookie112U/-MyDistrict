import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Filter, MapPin, Clock, DollarSign, 
  Star, Users, Calendar, ArrowRight, Heart,
  Briefcase, Home, Sparkles, AlertCircle
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { tasksAPI, categoriesAPI } from '../api';
import { toast } from 'react-hot-toast';

function TasksPage() {
  const { isDarkMode } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [initialTasksLoaded, setInitialTasksLoaded] = useState(false);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    category_id: '',
    task_type: '',
    location_type: '',
    status: 'active',
  });
  const [showFilters, setShowFilters] = useState(false);
  
  const isInitialMount = useRef(true);
  const prevLocationSearch = useRef(location.search);
  
  // Получаем параметры из URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const newFilters = {
      search: params.get('search') || '',
      category_id: params.get('category_id') || '',
      task_type: params.get('task_type') || '',
      location_type: params.get('location_type') || '',
      status: params.get('status') || 'active',
    };
    
    // Обновляем только если фильтры действительно изменились
    if (JSON.stringify(filters) !== JSON.stringify(newFilters)) {
      setFilters(newFilters);
    }
  }, [location.search]);
  
  // Загружаем категории один раз при монтировании
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categoriesResult = await categoriesAPI.getAll();
        if (categoriesResult.success) {
          const categoriesData = extractArrayFromResponse(categoriesResult.data);
          setCategories(categoriesData);
          console.log('Categories loaded:', categoriesData);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };
    
    loadCategories();
  }, []);
  
  // Загружаем задачи при изменении фильтров или начальную загрузку
  useEffect(() => {
    const loadTasks = async () => {
      // Если это начальная загрузка и у нас уже есть задачи из localStorage
      if (isInitialMount.current && !initialTasksLoaded) {
        const cachedTasks = localStorage.getItem('cachedTasks');
        if (cachedTasks) {
          try {
            const parsedTasks = JSON.parse(cachedTasks);
            setTasks(parsedTasks);
            console.log('Loaded cached tasks from localStorage');
          } catch (error) {
            console.error('Error parsing cached tasks:', error);
          }
        }
        setInitialTasksLoaded(true);
      }
      
      // Если фильтры не изменились, не загружаем заново
      if (location.search === prevLocationSearch.current && isInitialMount.current) {
        isInitialMount.current = false;
        return;
      }
      
      prevLocationSearch.current = location.search;
      
      setLoading(true);
      console.log('Loading tasks with params:', location.search);
      
      try {
        const params = new URLSearchParams(location.search);
        const requestParams = {};
        
        if (params.get('search')) requestParams.search = params.get('search');
        if (params.get('category_id')) requestParams.category_id = params.get('category_id');
        if (params.get('task_type')) requestParams.task_type = params.get('task_type');
        if (params.get('location_type')) requestParams.location_type = params.get('location_type');
        if (params.get('status')) requestParams.status = params.get('status');
        if (params.get('my') === 'true' && user) {
          requestParams.user_id = user.id;
        }
        
        const tasksResult = await tasksAPI.getAll(requestParams);
        console.log('Tasks API response:', tasksResult);
        
        if (tasksResult.success) {
          const tasksData = extractArrayFromResponse(tasksResult.data);
          console.log('Tasks loaded:', tasksData);
          
          // Сохраняем задачи в localStorage
          if (tasksData.length > 0) {
            localStorage.setItem('cachedTasks', JSON.stringify(tasksData));
          }
          
          setTasks(tasksData);
          
          if (tasksData.length === 0) {
            console.log('No tasks found');
          }
        } else {
          toast.error(tasksResult.message || 'Ошибка загрузки задач');
        }
      } catch (error) {
        console.error('Error loading tasks:', error);
        toast.error('Ошибка загрузки задач');
      } finally {
        setLoading(false);
        isInitialMount.current = false;
      }
    };
    
    loadTasks();
  }, [location.search, user]);
  
  // Функция для извлечения массива из различных структур ответа
  const extractArrayFromResponse = (data) => {
    if (!data) return [];
    
    // Если data уже массив
    if (Array.isArray(data)) {
      return data;
    }
    
    // Если data - объект, ищем свойства, которые могут содержать массив
    if (typeof data === 'object') {
      // Проверяем стандартную пагинационную структуру Laravel
      if (data.data && Array.isArray(data.data)) {
        return data.data;
      }
      
      // Проверяем возможные названия свойств
      const possibleArrayKeys = ['tasks', 'items', 'results'];
      
      for (const key of possibleArrayKeys) {
        if (data[key] && Array.isArray(data[key])) {
          return data[key];
        }
      }
      
      // Если не нашли, пробуем найти любое свойство, которое является массивом
      for (const key in data) {
        if (Array.isArray(data[key])) {
          return data[key];
        }
      }
    }
    
    return [];
  };
  
  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    // Обновляем URL с новыми фильтрами
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      // Не добавляем пустые значения и значения по умолчанию
      if (v && v !== '' && !(k === 'status' && v === 'active')) {
        params.set(k, v);
      }
    });
    
    const queryString = params.toString();
    navigate(queryString ? `/tasks?${queryString}` : '/tasks');
  };
  
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setFilters(prev => ({ ...prev, search: value }));
  };
  
  const handleSearchSubmit = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      // Не добавляем пустые значения и значения по умолчанию
      if (v && v !== '' && !(k === 'status' && v === 'active')) {
        params.set(k, v);
      }
    });
    
    const queryString = params.toString();
    navigate(queryString ? `/tasks?${queryString}` : '/tasks');
  };
  
  const clearFilters = () => {
    setFilters({
      search: '',
      category_id: '',
      task_type: '',
      location_type: '',
      status: 'active',
    });
    navigate('/tasks');
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return 'Дата не указана';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
    });
  };
  
  const getTaskTypeLabel = (type) => {
    switch (type) {
      case 'free': return 'Бесплатно';
      case 'paid': return 'Платно';
      case 'exchange': return 'Обмен';
      default: return type;
    }
  };
  
  const getTaskTypeColor = (type) => {
    switch (type) {
      case 'free': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'paid': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'exchange': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  // Функция для обновления задач (например, при создании новой задачи)
  const refreshTasks = async () => {
    setLoading(true);
    try {
      const tasksResult = await tasksAPI.getAll({});
      if (tasksResult.success) {
        const tasksData = extractArrayFromResponse(tasksResult.data);
        setTasks(tasksData);
        localStorage.setItem('cachedTasks', JSON.stringify(tasksData));
      }
    } catch (error) {
      console.error('Error refreshing tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  // Добавляем кнопку для ручного обновления
  const handleRefresh = () => {
    localStorage.removeItem('cachedTasks');
    refreshTasks();
  };

  return (
    <div className="min-h-screen py-8">
      {/* Анимированный фон */}
      <div className="fixed inset-0 -z-10">
        <div className={`absolute inset-0 transition-all duration-1000 ${
          isDarkMode 
            ? 'bg-gradient-to-br from-dark-background via-gray-900 to-slate-950' 
            : 'bg-gradient-to-br from-light-background via-blue-50/50 to-purple-50/30'
        }`} />
        
        {/* Геометрические элементы */}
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
        {/* Заголовок и поиск */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className={`text-3xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {location.search.includes('my=true') ? 'Мои задачи' : 'Все задачи'}
              </h1>
              <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {tasks.length} задач найдено
                {loading && <span className="ml-2 text-sm text-blue-500">(обновление...)</span>}
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleRefresh}
                className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Clock size={18} />
                <span>Обновить</span>
              </button>
              <button
                onClick={handleRefresh}
                to="/tasks"
                className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Home size={18} />
                <span>Все задачи</span>
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Filter size={18} />
                <span>Фильтры</span>
              </button>
              
              {user && (
                <Link
                  to="/tasks/create"
                  className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 font-medium ${
                    isDarkMode 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/20' 
                      : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-lg shadow-blue-500/30'
                  }`}
                >
                  <Sparkles size={18} />
                  <span>Создать задачу</span>
                </Link>
              )}
            </div>
          </div>
          
          {/* Поиск */}
          <div className="relative max-w-2xl">
            <Search className={`absolute left-4 top-3.5 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} size={20} />
            <input
              type="text"
              value={filters.search}
              onChange={handleSearchChange}
              onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit()}
              placeholder="Найти задачу по названию или описанию..."
              className={`w-full pl-12 pr-4 py-3 rounded-xl border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                isDarkMode 
                  ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-500' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
            />
            <button
              onClick={handleSearchSubmit}
              className={`absolute right-2 top-2 px-3 py-2 rounded-lg transition-all duration-300 ${
                isDarkMode 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              Найти
            </button>
          </div>
        </motion.div>
        
        {/* Фильтры */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`rounded-2xl p-6 mb-6 border overflow-hidden ${
                isDarkMode 
                  ? 'bg-gray-800/50 border-gray-700' 
                  : 'bg-white border-gray-200'
              }`}
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Категория
                  </label>
                  <select
                    value={filters.category_id}
                    onChange={(e) => handleFilterChange('category_id', e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    <option value="">Все категории</option>
                    {categories.map(category => (
                      <option key={category.id || category._id} value={category.id || category._id}>
                        {category.icon || '📋'} {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Тип задачи
                  </label>
                  <select
                    value={filters.task_type}
                    onChange={(e) => handleFilterChange('task_type', e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    <option value="">Все типы</option>
                    <option value="free">Бесплатные</option>
                    <option value="paid">Платные</option>
                    <option value="exchange">Обмен</option>
                  </select>
                </div>
                
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Статус
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border transition-colors ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  >
                    <option value="">Все статусы</option>
                    <option value="active">Активные</option>
                    <option value="completed">Завершенные</option>
                    <option value="pending">Ожидающие</option>
                  </select>
                </div>
                
                <div className="flex items-end gap-2">
                  <button
                    onClick={clearFilters}
                    className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all duration-300 flex-1 ${
                      isDarkMode 
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Сбросить фильтры
                  </button>
                </div>
              </div>
              
              {/* Быстрые фильтры */}
              <div className="mt-6 pt-6 border-t dark:border-gray-700">
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleFilterChange('task_type', 'free')}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all ${
                      filters.task_type === 'free'
                        ? 'bg-green-500 text-white'
                        : isDarkMode
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Heart size={16} />
                    Помочь соседям
                  </button>
                  <button
                    onClick={() => handleFilterChange('task_type', 'paid')}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all ${
                      filters.task_type === 'paid'
                        ? 'bg-blue-500 text-white'
                        : isDarkMode
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <DollarSign size={16} />
                    Платные задачи
                  </button>
                  <button
                    onClick={() => handleFilterChange('location_type', 'block')}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all ${
                      filters.location_type === 'block'
                        ? 'bg-purple-500 text-white'
                        : isDarkMode
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Home size={16} />
                    В моем районе
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Индикатор загрузки */}
        {loading && !initialTasksLoaded && (
          <div className="flex justify-center my-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        )}
        
        {/* Список задач */}
        {tasks.length > 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {tasks.map((task) => (
              <motion.div
                key={task.id || task._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className={`rounded-2xl border overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700 hover:border-gray-600' 
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => navigate(`/tasks/${task.id || task._id}`)}
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTaskTypeColor(task.task_type)}`}>
                          {getTaskTypeLabel(task.task_type)}
                        </span>
                        {task.task_type === 'paid' && task.price && (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full text-sm font-medium">
                            {task.price} ₽
                          </span>
                        )}
                      </div>
                      <h3 className={`text-lg font-bold mb-2 line-clamp-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {task.title}
                      </h3>
                      <p className={`text-sm mb-4 line-clamp-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {task.description}
                      </p>
                        <div className="flex items-center gap-1">
                          <span className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                             Автор: {task.user?.name}
                        </span>
                        </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <MapPin size={14} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} />
                          <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {task.location_type === 'block' ? 'Район' : 
                             task.location_type === 'house' ? 'Дом' : 'Город'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users size={14} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} />
                          <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {task.responses_count || task.responses?.length || 0} откликов
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-yellow-500" />
                        <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {task.user?.rating || 0}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-3 border-t dark:border-gray-700">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} />
                        <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {formatDate(task.created_at || task.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-blue-500">
                        <span className="text-sm font-medium">Подробнее</span>
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        ) : !loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`rounded-2xl p-12 text-center border ${
              isDarkMode 
                ? 'bg-gray-800/50 border-gray-700' 
                : 'bg-white border-gray-200'
            }`}
          >
            <AlertCircle className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Задачи не найдены
            </h3>
            <p className={`mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Попробуйте изменить параметры поиска или создать первую задачу
            </p>
            {user ? (
              <Link
                to="/tasks/create"
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/20' 
                    : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-lg shadow-blue-500/30'
                }`}
              >
                <Sparkles size={18} />
                Создать первую задачу
              </Link>
            ) : (
              <Link
                to="/login"
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/20' 
                    : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-lg shadow-blue-500/30'
                }`}
              >
                Войти, чтобы создать задачу
              </Link>
            )}
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}

export default TasksPage;