import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import { 
  Search, Users, MapPin, Shield, Sparkles, Plus, ArrowRight,
  Wrench, Computer, PawPrint, Gift, Book, Car,
  Home, Calendar, Star, Clock, MessageSquare, CheckCircle
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { categoriesAPI, tasksAPI } from '../api';
import { formatDate, formatPrice, getCategoryIcon, getLocationText, truncateText } from '../utils/dataFormatter';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

// Функция для извлечения массива из различных структур ответа
const extractArrayFromResponse = (data) => {
  if (!data) return [];
  
  if (Array.isArray(data)) {
    return data;
  }
  
  if (typeof data === 'object') {
    // Проверяем стандартную пагинационную структуру Laravel
    if (data.data && Array.isArray(data.data)) {
      return data.data;
    }
    
    const possibleArrayKeys = ['tasks', 'items', 'results'];
    for (const key of possibleArrayKeys) {
      if (data[key] && Array.isArray(data[key])) {
        return data[key];
      }
    }
    
    for (const key in data) {
      if (Array.isArray(data[key])) {
        return data[key];
      }
    }
  }
  
  return [];
};

function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const { isDarkMode } = useTheme();
  const heroRef = useRef(null);
  const [realTasks, setRealTasks] = useState([]);
  const [realCategories, setRealCategories] = useState([]);
  const [tasksCountByCategory, setTasksCountByCategory] = useState({});
  const [loading, setLoading] = useState({
    tasks: false,
    categories: false
  });

  // Загружаем категории
const loadCategories = async () => {
  setLoading(prev => ({ ...prev, categories: true }));
  try {
    const categoriesResult = await categoriesAPI.getAll();
    if (categoriesResult.success) {
      const categoriesData = extractArrayFromResponse(categoriesResult.data);
      // Сортируем сразу и устанавливаем состояние один раз
      const sortedCategories = [...categoriesData].sort((a, b) => 
        (a.order || 999) - (b.order || 999)
      );
      setRealCategories(sortedCategories);
      console.log('Загруженные категории:', sortedCategories);
    }
  } catch (error) {
    console.error('Error loading categories:', error);
  } finally {
    setLoading(prev => ({ ...prev, categories: false }));
  }
};

  // Загружаем задачи
// Загружаем задачи
const loadTasks = async (params = {}) => {
  setLoading(prev => ({ ...prev, tasks: true }));
  try {
    // Убираем limit или ставим большое значение (например, 100) для получения ВСЕХ задач
    const tasksResult = await tasksAPI.getAll({
      ...params,
      limit: 100, // Или полностью удалите этот параметр, если API отдает все задачи без него
      // Убедитесь, что статус 'pending' корректен. Возможно, активные задачи имеют статус 'active'
      // status: 'pending' 
    });
    console.log('Полный ответ API задач:', tasksResult);
    
    if (tasksResult.success) {
      const tasksData = extractArrayFromResponse(tasksResult.data);
      console.log('Извлеченные задачи для подсчета:', tasksData);
      console.log('Всего задач для анализа:', tasksData.length);
      
      // Для отображения на главной можно оставить первые 6
      setRealTasks(tasksData.slice(0, 6));
      
      // Подсчитываем количество задач по категориям на основе ВСЕХ загруженных задач
      const countByCategory = {};
      tasksData.forEach(task => {
        const categoryId = task.category?.id || task.category_id;
        if (categoryId) {
          countByCategory[categoryId] = (countByCategory[categoryId] || 0) + 1;
        }
      });
      console.log('Итоговый подсчет задач по категориям:', countByCategory);
      setTasksCountByCategory(countByCategory);
    } else {
      console.error('Ошибка загрузки задач:', tasksResult.message);
    }
  } catch (error) {
    console.error('Ошибка при загрузке задач:', error);
  } finally {
    setLoading(prev => ({ ...prev, tasks: false }));
  }
};

  // Загружаем данные при монтировании
  useEffect(() => {
    loadCategories();
    loadTasks({ limit: 6, status: 'pending' }); // Используем status: 'pending' как активные задачи
  }, []);

  // Получаем количество задач для категории
const getTasksCountForCategory = (category) => {
  // Используйте то поле, которое точно есть в вашем объекте категории
  const categoryId = category.id || category._id;
  return tasksCountByCategory[categoryId] || 0;
};
  // Фильтруем популярные категории (первые 8)
  const popularCategories = Array.isArray(realCategories) 
    ? realCategories.slice(0, 8).map(category => ({
        ...category,
        tasks_count: getTasksCountForCategory(category)
      }))
    : [];

  // Особенности платформы
  const features = [
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Помощь соседей',
      description: 'Находите помощников в вашем доме или районе',
      color: 'from-blue-400 to-cyan-400'
    },
    {
      icon: <MapPin className="w-8 h-8" />,
      title: 'Локализовано',
      description: 'Задачи рядом с вами: дом, квартал, город',
      color: 'from-purple-400 to-pink-400'
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Безопасно',
      description: 'Проверенные пользователи и система репутации',
      color: 'from-green-400 to-emerald-400'
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'Умный помощник',
      description: 'AI помогает правильно описать задачу',
      color: 'from-orange-400 to-red-400'
    },
  ];

  // Функция для поиска
  const handleSearch = () => {
    if (searchQuery.trim()) {
      loadTasks({ search: searchQuery, limit: 6, status: 'pending' });
    } else {
      loadTasks({ limit: 6, status: 'pending' });
    }
  };

  // Функция для форматирования даты
  const formatDateSafe = (dateString) => {
    try {
      return formatDate(dateString);
    } catch (error) {
      return 'Недавно';
    }
  };

  return (
    <div className="min-h-screen overflow-hidden">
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

      {/* Герой секция */}
      <section ref={heroRef} className="relative py-20 md:py-28 lg:py-32 overflow-hidden">
        <div className="absolute top-0 left-0 w-full overflow-hidden leading-[0]">
          <svg className="relative block w-full h-[150px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" 
            className={isDarkMode ? "fill-dark-surface" : "fill-white"}></path>
          </svg>
        </div>

        <div className="container relative mx-auto px-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-6xl mx-auto"
          >
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Левая колонка */}
              <div>
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className={`inline-flex items-center px-4 py-2 rounded-full mb-6 ${
                    isDarkMode 
                      ? 'bg-dark-primary/20 text-dark-primary border border-dark-primary/30' 
                      : 'bg-light-primary/10 text-light-primary border border-light-primary/20'
                  }`}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  <span className="text-sm font-medium">Помощь по соседству</span>
                </motion.div>

                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                  Помогаем
                  <span className={`block mt-2 ${
                    isDarkMode ? 'text-dark-accent' : 'text-light-accent'
                  }`}>
                    друг другу
                  </span>
                </h1>
                
                <p className="text-xl mb-8 opacity-90 leading-relaxed">
                  Находите помощь по соседству или становитесь тем, кто помогает. 
                  Присоединяйтесь к нашему сообществу взаимопомощи.
                </p>

                {/* Поиск */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="mb-8"
                >
                  <div className="relative group">
                    <div className={`absolute -inset-1 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200 ${
                      isDarkMode ? 'bg-gradient-to-r from-dark-primary to-dark-accent' : 'bg-gradient-to-r from-light-primary to-light-accent'
                    }`}></div>
                    <div className="relative">
                      <Search className={`absolute left-5 top-1/2 transform -translate-y-1/2 ${
                        isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                      }`} size={22} />
                      <input
                        type="text"
                        placeholder="Найдите задачу или услугу..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        className={`w-full pl-14 pr-4 py-4 rounded-button text-lg border-0 focus:ring-2 focus:ring-offset-2 transition-all duration-300 ${
                          isDarkMode 
                            ? 'bg-dark-surface/80 backdrop-blur-sm text-dark-text placeholder-dark-text-muted focus:ring-dark-primary' 
                            : 'bg-white/90 backdrop-blur-sm text-light-text placeholder-light-text-muted focus:ring-light-primary'
                        }`}
                      />
                      <button
                        onClick={handleSearch}
                        className={`absolute right-2 top-2 px-6 py-3 rounded-button font-semibold transition-all duration-300 hover:scale-105 active:scale-95 ${
                          isDarkMode 
                            ? 'bg-gradient-to-r from-dark-primary to-dark-secondary text-white shadow-hard' 
                            : 'bg-gradient-to-r from-light-primary to-light-secondary text-white shadow-hard'
                        }`}
                      >
                        Найти
                      </button>
                    </div>
                  </div>
                </motion.div>

                <div className="flex flex-wrap gap-3">
                  {loading.categories ? (
                    <div className="flex gap-3">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className={`px-4 py-2 rounded-full text-sm font-medium ${
                          isDarkMode ? 'bg-dark-surface/50' : 'bg-white/60'
                        }`}>
                          <div className="w-12 h-4 bg-gray-300 dark:bg-gray-600 rounded animate-pulse"></div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    popularCategories.slice(0, 4).map((category, index) => (
                      <motion.button
                        key={category.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        onClick={() => setSearchQuery(category.name)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 backdrop-blur-sm ${
                          isDarkMode 
                            ? 'bg-dark-surface/50 text-dark-text hover:bg-dark-surface border border-dark-border' 
                            : 'bg-white/60 text-light-text hover:bg-white border border-light-border'
                        }`}
                      >
                        {category.name}
                      </motion.button>
                    ))
                  )}
                </div>
              </div>

              {/* Правая колонка - карточки категорий */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="grid grid-cols-2 gap-4 "
              >
                {loading.categories ? (
                  [...Array(4)].map((_, index) => (
                    <motion.div
                      key={index}
                      className={`rounded-2xl p-6 backdrop-blur-sm border ${
                        isDarkMode 
                          ? 'bg-dark-surface/50 border-dark-border/50' 
                          : 'bg-white/60 border-light-border/50'
                      } shadow-soft`}
                    >
                      <div className={`w-12 h-12 rounded-xl mb-4 ${
                        isDarkMode ? 'bg-dark-primary/20' : 'bg-light-primary/20'
                      } animate-pulse`}></div>
                      <div className={`h-4 w-20 mb-2 ${
                        isDarkMode ? 'bg-dark-primary/20' : 'bg-light-primary/20'
                      } rounded animate-pulse`}></div>
                      <div className={`h-3 w-16 ${
                        isDarkMode ? 'bg-dark-text-muted/30' : 'bg-light-text-muted/30'
                      } rounded animate-pulse`}></div>
                    </motion.div>
                  ))
                ) : (
                  popularCategories.slice(0, 4).map((category, index) => (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 + index * 0.1 }}
                      whileHover={{ y: -10 }}
                      className={`rounded-2xl p-6 backdrop-blur-sm border flex flex-col justify-between items-center ${
                        isDarkMode 
                          ? 'bg-dark-surface/50 border-dark-border/50' 
                          : 'bg-white/60 border-light-border/50'
                      } shadow-soft`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-2xl ${
                        isDarkMode ? 'bg-dark-primary/20' : 'bg-light-primary/20'
                      }`}>
                        {getCategoryIcon(category.name)}
                      </div>
                      <h3 className="font-semibold mb-2">{category.name}</h3>
                      <p className={`text-sm ${
                        isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                      }`}>
                        {category.tasks_count || 0} активных задач
                      </p>
                    </motion.div>
                  ))
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Особенности с анимацией */}
      <section className="py-20 relative">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Почему <span className={isDarkMode ? 'text-dark-primary' : 'text-light-primary'}>МойКвартал</span>?
            </h2>
            <p className={`text-xl max-w-2xl mx-auto ${
              isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
            }`}>
              Современная платформа для взаимопомощи с фокусом на удобство и безопасность
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -15 }}
                className="relative group"
              >
                <div className={`absolute -inset-0.5 rounded-3xl blur opacity-0 group-hover:opacity-70 transition duration-500 ${
                  feature.color
                }`}></div>
                <div className={`relative p-8 rounded-3xl backdrop-blur-sm border ${
                  isDarkMode 
                    ? 'bg-dark-surface/60 border-dark-border/50' 
                    : 'bg-white/60 border-light-border/50'
                }`}>
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${
                    isDarkMode ? 'bg-dark-primary/20' : 'bg-light-primary/20'
                  }`}>
                    <div className={`${isDarkMode ? 'text-dark-primary' : 'text-light-primary'}`}>
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className={isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}>
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Категории с Swiper */}
      <section className="py-20 relative">
        <div className="absolute top-0 left-0 w-full overflow-hidden rotate-180">
          <svg className="relative block w-full h-[100px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" 
            className={isDarkMode ? "fill-dark-surface" : "fill-gray-50"}></path>
          </svg>
        </div>

        <div className={`py-20 ${isDarkMode ? 'bg-dark-surface' : 'bg-gray-50'}`}>
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold">Популярные категории</h2>
                <p className={`mt-2 text-lg ${
                  isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                }`}>
                  Выберите интересующую вас категорию помощи
                </p>
              </div>
              <Link 
                to="/categories" 
                className={`inline-flex items-center px-6 py-3 rounded-button font-semibold transition-all duration-300 hover:scale-105 ${
                  isDarkMode 
                    ? 'bg-dark-primary text-white hover:bg-dark-primary/90' 
                    : 'bg-light-primary text-white hover:bg-light-primary/90'
                }`}
              >
                Все категории
                <ArrowRight className="ml-2" size={20} />
              </Link>
            </div>

            {loading.categories ? (
              <div className="flex justify-center py-12">
                <div className={`animate-spin rounded-full h-12 w-12 border-3 border-t-transparent ${
                  isDarkMode ? 'border-dark-primary' : 'border-light-primary'
                }`}></div>
              </div>
            ) : (
              <Swiper
                modules={[Navigation, Pagination, Autoplay]}
                spaceBetween={20}
                slidesPerView={1}
                breakpoints={{
                  640: { slidesPerView: 2 },
                  768: { slidesPerView: 3 },
                  1024: { slidesPerView: 4 },
                }}
                navigation
                pagination={{ clickable: true }}
                autoplay={{ delay: 3000 }}
                className="pb-12"
              >
                {popularCategories.map((category) => (
                  <SwiperSlide key={category.id}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className={`h-full rounded-2xl p-8 backdrop-blur-sm border flex flex-col justify-between items-center ${
                        isDarkMode 
                          ? 'bg-dark-surface/80 border-dark-border/50' 
                          : 'bg-white/80 border-light-border/50'
                      } shadow-soft`}
                    >
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-3xl ${
                        isDarkMode ? 'bg-dark-primary/20' : 'bg-light-primary/20'
                      }`}>
                        {getCategoryIcon(category.name)}
                      </div>
                      <h3 className="text-xl font-semibold mb-2">{category.name}</h3>
                      <p className={`mb-4 ${
                        isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                      }`}>
                        {category.tasks_count || 0} активных задач
                      </p>
                      <Link 
                        to={`/tasks?category=${category.id}`}
                        className={`inline-flex items-center text-sm font-medium transition-colors ${
                          isDarkMode 
                            ? 'text-dark-primary hover:text-dark-accent' 
                            : 'text-light-primary hover:text-light-accent'
                        }`}
                      >
                        Смотреть задачи
                        <ArrowRight className="ml-2" size={16} />
                      </Link>
                    </motion.div>
                  </SwiperSlide>
                ))}
              </Swiper>
            )}
          </div>
        </div>
      </section>

      {/* Последние задачи */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold">Свежие задачи рядом</h2>
              <p className={`mt-2 text-lg ${
                isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
              }`}>
                Недавно добавленные задачи в вашем районе
              </p>
            </div>
            <Link 
              to="/tasks" 
              className={`inline-flex items-center px-6 py-3 rounded-button font-semibold transition-all duration-300 hover:scale-105 ${
                isDarkMode 
                  ? 'bg-dark-primary text-white hover:bg-dark-primary/90' 
                  : 'bg-light-primary text-white hover:bg-light-primary/90'
              }`}
            >
              Все задачи
              <ArrowRight className="ml-2" size={20} />
            </Link>
          </div>

          {loading.tasks ? (
            <div className="text-center py-12">
              <div className={`inline-block animate-spin rounded-full h-12 w-12 border-3 border-t-transparent ${
                isDarkMode ? 'border-dark-primary' : 'border-light-primary'
              }`}></div>
            </div>
          ) : realTasks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {realTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10 }}
                  className={`rounded-2xl overflow-hidden backdrop-blur-sm border ${
                    isDarkMode 
                      ? 'bg-dark-surface/60 border-dark-border/50' 
                      : 'bg-white/60 border-light-border/50'
                  } shadow-soft`}
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                          isDarkMode ? 'bg-dark-primary/20' : 'bg-light-primary/20'
                        }`}>
                          {getCategoryIcon(task.category?.name || 'Другое')}
                        </div>
                        <div>
                          <span className={`text-sm font-medium ${
                            isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                          }`}>
                            {task.category?.name || 'Без категории'}
                          </span>
                          <div className="flex items-center space-x-1 mt-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-current" />
                            <span className={`text-xs ${
                              isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                            }`}>
                              5.0
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${
                        task.price && task.price > 0
                          ? (isDarkMode 
                            ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border border-green-500/30' 
                            : 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200')
                          : (isDarkMode 
                            ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 border border-blue-500/30' 
                            : 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 border border-blue-200')
                      }`}>
                        {formatPrice(task.price)}
                      </span>
                    </div>

                    <Link to={`/tasks/${task.id}`}>
                      <h3 className="text-lg font-semibold mb-3 hover:opacity-80 transition-opacity">
                        {task.title}
                      </h3>
                    </Link>

                    <p className={`mb-6 line-clamp-2 ${
                      isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                    }`}>
                      {truncateText(task.description, 120)}
                    </p>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isDarkMode ? 'bg-dark-primary/20' : 'bg-light-primary/20'
                        }`}>
                          <span className={`text-sm ${
                            isDarkMode ? 'text-dark-primary' : 'text-light-primary'
                          }`}>
                            👤
                          </span>
                        </div>
                        <span className={isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}>
                          {task.user?.name || 'Аноним'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span className={isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}>
                          {getLocationText(task.location_type)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className={`text-xs ${
                          isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                        }`}>
                          {formatDateSafe(task.created_at)}
                        </span>
                      </div>
                      {task.responses && task.responses.length > 0 && (
                        <div className="flex items-center space-x-1">
                          <MessageSquare className="w-4 h-4 text-gray-400" />
                          <span className={`text-xs ${
                            isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                          }`}>
                            {task.responses.length} откликов
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className={`text-center py-12 ${isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}`}>
              <div className="mb-4">
                <Search className="w-12 h-12 mx-auto opacity-50" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Задачи не найдены</h3>
              <p>Пока нет активных задач в вашем районе. Будьте первым!</p>
              <Link 
                to="/tasks/create" 
                className={`mt-4 inline-flex items-center px-6 py-3 rounded-button font-semibold transition-all duration-300 hover:scale-105 ${
                  isDarkMode 
                    ? 'bg-gradient-to-r from-dark-primary to-dark-secondary text-white' 
                    : 'bg-gradient-to-r from-light-primary to-light-secondary text-white'
                }`}
              >
                Создать первую задачу
              </Link>
            </div>
          )}

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mt-12"
          >
            <Link 
              to="/tasks/create" 
              className={`inline-flex items-center px-8 py-4 rounded-button font-semibold text-lg transition-all duration-300 hover:scale-105 active:scale-95 ${
                isDarkMode 
                  ? 'bg-gradient-to-r from-dark-primary to-dark-accent text-white shadow-glow hover:shadow-hard' 
                  : 'bg-gradient-to-r from-light-primary to-light-accent text-white shadow-glow hover:shadow-hard'
              }`}
            >
              <Plus className="mr-3" size={24} />
              Создать задачу
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA секция */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className={`absolute inset-0 ${
            isDarkMode 
              ? 'bg-gradient-to-br from-dark-primary/10 via-dark-secondary/5 to-dark-accent/10' 
              : 'bg-gradient-to-br from-light-primary/10 via-light-secondary/5 to-light-accent/10'
          }`} />
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        </div>

        <div className="container relative mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className={`max-w-3xl mx-auto p-12 rounded-3xl backdrop-blur-sm border ${
              isDarkMode 
                ? 'bg-dark-surface/60 border-dark-border/50' 
                : 'bg-white/60 border-light-border/50'
            } shadow-hard`}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Присоединяйтесь к сообществу
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Помогайте соседям и находите помощь в бытовых вопросах. 
              Создавайте задачи и помогайте другим!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link 
                  to="/register" 
                  className={`inline-flex items-center px-8 py-4 rounded-button font-semibold transition-all duration-300 ${
                    isDarkMode 
                      ? 'bg-dark-surface text-dark-text hover:bg-dark-surface/90 border border-dark-border' 
                      : 'bg-white text-light-text hover:bg-white/90 border border-light-border'
                  } shadow-soft`}
                >
                  Зарегистрироваться
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link 
                  to="/tasks/create" 
                  className={`inline-flex items-center px-8 py-4 rounded-button font-semibold transition-all duration-300 ${
                    isDarkMode 
                      ? 'bg-gradient-to-r from-dark-primary to-dark-secondary text-white hover:shadow-glow' 
                      : 'bg-gradient-to-r from-light-primary to-light-secondary text-white hover:shadow-glow'
                  }`}
                >
                  Создать задачу
                </Link>
              </motion.div>
            </div>
            <p className={`mt-8 text-sm ${
              isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
            }`}>
              Безопасно • Бесплатно • Удобно
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;