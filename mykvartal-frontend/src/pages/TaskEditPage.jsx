import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Save, X, AlertCircle,
  MapPin, Calendar, Tag, FileText, Shield
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { tasksAPI, categoriesAPI } from '../api';
import { toast } from 'react-hot-toast';
import { StaticMap } from '../components/StaticMap';

function TaskEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const { user } = useAuth();
  
  const [saving, setSaving] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    address: '',
    task_type: 'free',
    status: 'active',
    location_type: 'city',
    urgency: 'normal',
    complexity: 'medium',
    estimated_time: '',
    expires_at: '',
    tags: '',
    category_id: ''
  });
  
  const [categories, setCategories] = useState([]);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  
  const addressInputRef = useRef(null);
  
  // Функция нормализации данных задачи
  const normalizeTaskData = useCallback((taskData) => {
    return {
      title: taskData.title || '',
      description: taskData.description || '',
      price: taskData.price || '',
      address: taskData.address || '',
      task_type: taskData.task_type || 'free',
      status: taskData.status || 'active',
      location_type: taskData.location_type || 'city',
      urgency: taskData.urgency || 'normal',
      complexity: taskData.complexity || 'medium',
      estimated_time: taskData.estimated_time || '',
      expires_at: taskData.expires_at ? 
        new Date(taskData.expires_at).toISOString().split('T')[0] : '',
      tags: Array.isArray(taskData.tags) ? 
        taskData.tags.join(', ') : (taskData.tags || ''),
      category_id: taskData.category?.id || taskData.category_id || ''
    };
  }, []);
  
  // Функция проверки прав доступа к задаче
  const checkTaskOwnership = useCallback((taskData) => {
    const taskUserId = taskData.user_id || taskData.user?.id || taskData.author_id;
    const currentUserId = user?.id || user?._id;
    
    if (!currentUserId) {
      toast.error('Пользователь не найден');
      navigate('/login');
      return false;
    }
    
    if (String(taskUserId) !== String(currentUserId)) {
      toast.error('Вы не можете редактировать эту задачу');
      navigate(`/tasks/${id}`);
      return false;
    }
    
    return true;
  }, [user, id, navigate]);

  // Основной useEffect для загрузки данных
  useEffect(() => {
    if (!id || !user) return;
    
    const loadData = async () => {
      try {
        // Параллельно загружаем категории и задачу
        const [categoriesResult, taskResult] = await Promise.all([
          categoriesAPI.getAll(),
          tasksAPI.getById(id)
        ]);

        // Обрабатываем категории
        if (categoriesResult.success) {
          const categoriesData = categoriesResult.data?.data || categoriesResult.data || [];
          setCategories(categoriesData);
        }

        // Обрабатываем задачу
        if (!taskResult.success) {
          throw new Error(taskResult.message || 'Задача не найдена');
        }

        const taskData = taskResult.data?.data || taskResult.data;
        if (!taskData) {
          throw new Error('Данные задачи отсутствуют');
        }

        // Проверяем права доступа
        if (!checkTaskOwnership(taskData)) {
          return;
        }

        // Нормализуем и сохраняем данные
        const normalizedData = normalizeTaskData(taskData);
        setFormData(normalizedData);
        setIsDataLoaded(true);
        
      } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        
        if (error.message.includes('не найдена') || error.message.includes('не можете')) {
          toast.error(error.message);
          navigate('/tasks');
        } else {
          toast.error('Ошибка загрузки данных задачи. Попробуйте обновить страницу.');
          setIsDataLoaded(true);
        }
      }
    };
    
    loadData();
  }, [id, user, checkTaskOwnership, normalizeTaskData, navigate]);
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name === 'price') {
      const cleanedValue = value.replace(/[^\d.]/g, '');
      
      const parts = cleanedValue.split('.');
      if (parts.length > 1 && parts[1].length > 2) {
        return;
      }
      
      const numValue = parseFloat(cleanedValue);
      if (!isNaN(numValue) && numValue > 10000.999) {
        toast.error('Максимальная сумма - 10,000.99 ₽');
        setFormData(prev => ({
          ...prev,
          [name]: '10000.99'
        }));
        return;
      }
      
      setFormData(prev => ({
        ...prev,
        [name]: cleanedValue
      }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddressSelect = (addressData) => {
    const fullAddress = `${addressData.city}, ${addressData.address}`;
    setFormData(prev => ({
      ...prev,
      address: fullAddress
    }));
    setShowMapModal(false);
    toast.success(`Выбран адрес: ${fullAddress}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Введите название задачи');
      return;
    }
    
    if (!formData.description.trim()) {
      toast.error('Введите описание задачи');
      return;
    }
    
    if (formData.task_type === 'paid' && formData.price) {
      const priceNum = parseFloat(formData.price);
      if (isNaN(priceNum) || priceNum > 10000.999) {
        toast.error('Максимальная сумма - 10,000.99 ₽');
        return;
      }
    }
    
    setSaving(true);
    try {
      const dataToSend = {
        ...formData,
        tags: formData.tags ? 
          formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        price: formData.price ? parseFloat(formData.price) : 0,
        expires_at: formData.expires_at || null
      };
      
      const result = await tasksAPI.update(id, dataToSend);
      
      if (result.success) {
        toast.success('Задача успешно обновлена!');
        navigate(`/tasks/${id}`);
      } else {
        toast.error(result.message || 'Ошибка обновления задачи');
      }
    } catch (error) {
      console.error('Ошибка обновления задачи:', error);
      toast.error('Ошибка обновления задачи');
    } finally {
      setSaving(false);
    }
  };
  
  return (
    <div className="min-h-screen py-8">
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
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={() => navigate(`/tasks/${id}`)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 hover:scale-105 ${
              isDarkMode 
                ? 'text-gray-300 hover:text-white hover:bg-gray-800' 
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <ArrowLeft size={18} />
            Назад к задаче
          </button>
          
          <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Редактирование задачи
          </h1>
        </div>
        
        {!isDataLoaded && (
          <div className="flex justify-center mb-8">
            <div className="animate-pulse flex items-center gap-3">
              <div className="h-8 w-8 bg-blue-200 rounded-full"></div>
              <div className="h-6 w-48 bg-gray-200 rounded"></div>
            </div>
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-6 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className={`text-xl font-bold flex items-center gap-2 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    <FileText size={20} />
                    Основная информация
                  </h2>
                  {!isDataLoaded && (
                    <div className="animate-pulse h-4 w-20 bg-gray-300 dark:bg-gray-700 rounded"></div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Название задачи *
                    </label>
                    {!isDataLoaded ? (
                      <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                    ) : (
                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                        placeholder="Например: Помощь с переездом"
                        required
                      />
                    )}
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Подробное описание *
                    </label>
                    {!isDataLoaded ? (
                      <div className="animate-pulse h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                    ) : (
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={6}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                        placeholder="Опишите детали задачи, что нужно сделать, требования..."
                        required
                      />
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Тип задачи
                      </label>
                      {!isDataLoaded ? (
                        <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                      ) : (
                        <select
                          name="task_type"
                          value={formData.task_type}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            isDarkMode 
                              ? 'bg-gray-800 border-gray-700 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        >
                          <option value="free">Бесплатная помощь</option>
                          <option value="paid">Платная задача</option>
                          <option value="exchange">Обмен услугами</option>
                        </select>
                      )}
                    </div>
                    
                    {formData.task_type === 'paid' && (
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-700'
                        }`}>
                          Бюджет (₽)
                        </label>
                        {!isDataLoaded ? (
                          <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                        ) : (
                          <>
                            <div className="relative">
                              <div className={`absolute left-3 top-3 flex items-center justify-center w-5 h-5 ${
                                isDarkMode ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                                ₽
                              </div>
                              <input
                                type="text"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                className={`w-full pl-10 pr-4 py-3 rounded-xl border ${
                                  isDarkMode 
                                    ? 'bg-gray-800 border-gray-700 text-white' 
                                    : 'bg-white border-gray-300 text-gray-900'
                                }`}
                                placeholder="0.00"
                                maxLength="9"
                              />
                            </div>
                            <div className={`mt-1 text-xs ${
                              isDarkMode ? 'text-gray-500' : 'text-gray-600'
                            }`}>
                              Максимум: 10,000.99 ₽
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={`rounded-2xl p-6 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className={`text-xl font-bold flex items-center gap-2 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    <MapPin size={20} />
                    Местоположение
                  </h2>
                  {!isDataLoaded && (
                    <div className="animate-pulse h-4 w-20 bg-gray-300 dark:bg-gray-700 rounded"></div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Адрес
                    </label>
                    <div className="flex gap-2">
                      {!isDataLoaded ? (
                        <>
                          <div className="flex-1 animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                          <div className="animate-pulse h-12 w-40 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                        </>
                      ) : (
                        <>
                          <input
                            ref={addressInputRef}
                            type="text"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            className={`flex-1 px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              isDarkMode 
                                ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                            }`}
                            placeholder="Улица, дом, квартира"
                          />
                          <button
                            type="button"
                            onClick={() => setShowMapModal(true)}
                            className={`px-4 py-3 rounded-xl flex items-center gap-2 transition-colors ${
                              isDarkMode 
                                ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30' 
                                : 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200'
                            }`}
                          >
                            <MapPin size={18} />
                            Выбрать на карте
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Тип местоположения
                    </label>
                    {!isDataLoaded ? (
                      <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                    ) : (
                      <select
                        name="location_type"
                        value={formData.location_type}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-700 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="city">Город</option>
                        <option value="block">Район</option>
                        <option value="house">Дом</option>
                      </select>
                    )}
                  </div>
                  
                  {/* Предпросмотр выбранного адреса */}
                  {formData.address && isDataLoaded && (
                    <div className={`p-4 rounded-xl border ${
                      isDarkMode 
                        ? 'bg-gray-800 border-gray-700' 
                        : 'bg-gray-50 border-gray-200'
                    }`}>
                      <h4 className={`font-medium mb-2 ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        Выбранный адрес:
                      </h4>
                      <p className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>
                        {formData.address}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
            
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className={`rounded-2xl p-6 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className={`text-xl font-bold flex items-center gap-2 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    <Calendar size={20} />
                    Сроки и сложность
                  </h2>
                  {!isDataLoaded && (
                    <div className="animate-pulse h-4 w-20 bg-gray-300 dark:bg-gray-700 rounded"></div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Срочность
                      </label>
                      {!isDataLoaded ? (
                        <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                      ) : (
                        <select
                          name="urgency"
                          value={formData.urgency}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            isDarkMode 
                              ? 'bg-gray-800 border-gray-700 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        >
                          <option value="low">Не срочно</option>
                          <option value="normal">Обычная</option>
                          <option value="high">Срочно</option>
                        </select>
                      )}
                    </div>
                    
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Сложность
                      </label>
                      {!isDataLoaded ? (
                        <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                      ) : (
                        <select
                          name="complexity"
                          value={formData.complexity}
                          onChange={handleChange}
                          className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            isDarkMode 
                              ? 'bg-gray-800 border-gray-700 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        >
                          <option value="low">Низкая</option>
                          <option value="medium">Средняя</option>
                          <option value="high">Высокая</option>
                        </select>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Примерное время выполнения
                    </label>
                    {!isDataLoaded ? (
                      <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                    ) : (
                      <input
                        type="text"
                        name="estimated_time"
                        value={formData.estimated_time}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                        placeholder="Например: 2-3 часа, 1 день"
                      />
                    )}
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Срок выполнения (до)
                    </label>
                    {!isDataLoaded ? (
                      <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                    ) : (
                      <input
                        type="date"
                        name="expires_at"
                        value={formData.expires_at}
                        onChange={handleChange}
                        min={new Date().toISOString().split('T')[0]}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-700 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    )}
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className={`rounded-2xl p-6 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className={`text-xl font-bold flex items-center gap-2 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    <Tag size={20} />
                    Категории и теги
                  </h2>
                  {!isDataLoaded && (
                    <div className="animate-pulse h-4 w-20 bg-gray-300 dark:bg-gray-700 rounded"></div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Категория
                    </label>
                    {!isDataLoaded ? (
                      <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                    ) : (
                      <select
                        name="category_id"
                        value={formData.category_id}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-700 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="">Выберите категорию</option>
                        {Array.isArray(categories) && categories.map(category => (
                          <option 
                            key={category.id || category._id} 
                            value={category.id || category._id}
                          >
                            {category.name || 'Без названия'}
                          </option>
                        ))}
                      </select>
                    )}
                    {!Array.isArray(categories) && isDataLoaded && (
                      <div className="text-red-500 text-sm mt-2">
                        Ошибка загрузки категорий
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Теги (через запятую)
                    </label>
                    {!isDataLoaded ? (
                      <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                    ) : (
                      <input
                        type="text"
                        name="tags"
                        value={formData.tags}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                        placeholder="ремонт, помощь, переезд, мебель"
                      />
                    )}
                    {isDataLoaded && (
                      <div className={`mt-1 text-xs ${
                        isDarkMode ? 'text-gray-500' : 'text-gray-600'
                      }`}>
                        Теги помогают лучше найти вашу задачу
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className={`rounded-2xl p-6 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className={`text-xl font-bold flex items-center gap-2 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    <Shield size={20} />
                    Статус задачи
                  </h2>
                  {!isDataLoaded && (
                    <div className="animate-pulse h-4 w-20 bg-gray-300 dark:bg-gray-700 rounded"></div>
                  )}
                </div>
                
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Статус
                  </label>
                  {!isDataLoaded ? (
                    <div className="animate-pulse h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                  ) : (
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        isDarkMode 
                          ? 'bg-gray-800 border-gray-700 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="active">Активна</option>
                      <option value="pending">Ожидает</option>
                      <option value="in_progress">В работе</option>
                      <option value="completed">Завершена</option>
                      <option value="cancelled">Отменена</option>
                    </select>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className={`mt-8 rounded-2xl p-6 border ${
              isDarkMode 
                ? 'bg-gray-800/50 border-gray-700' 
                : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => navigate(`/tasks/${id}`)}
                className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <X size={18} />
                Отмена
              </button>
              
              <div className="flex gap-3">
                {!isDataLoaded ? (
                  <div className="animate-pulse h-12 w-48 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                ) : (
                  <button
                    type="submit"
                    disabled={saving}
                    className={`px-8 py-3 rounded-xl font-medium flex items-center gap-2 transition-all duration-300 ${
                      saving
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:scale-[1.02] active:scale-[0.98] shadow-lg'
                    } ${
                      isDarkMode 
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                        : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                    }`}
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Сохранение...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Сохранить изменения
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
            
            {isDataLoaded && (
              <div className={`mt-4 p-4 rounded-xl border ${
                isDarkMode 
                  ? 'bg-blue-900/20 border-blue-800/50' 
                  : 'bg-blue-50 border-blue-200'
              }`}>
                <div className="flex items-start gap-3">
                  <AlertCircle className={`mt-0.5 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} size={20} />
                  <div>
                    <div className={`font-medium mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Советы по редактированию:
                    </div>
                    <ul className={`text-sm space-y-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      <li>• Обновляйте статус задачи, чтобы другие пользователи видели актуальную информацию</li>
                      <li>• Добавляйте подробное описание для лучшего понимания задачи</li>
                      <li>• Уточняйте сроки выполнения для планирования</li>
                      <li>• Максимальная сумма платной задачи - 10,000.99 ₽</li>
                      <li>• Используйте карту для выбора адреса из списка доступных городов</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </form>
      </div>

      {/* Модальное окно карты */}
      {showMapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`relative w-full max-w-6xl h-5/6 rounded-2xl overflow-hidden ${
              isDarkMode ? 'bg-gray-900' : 'bg-white'
            }`}
          >
            <div className={`flex justify-between items-center p-6 border-b ${
              isDarkMode ? 'border-gray-800' : 'border-gray-200'
            }`}>
              <h2 className={`text-2xl font-bold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Выберите адрес на карте
              </h2>
              <button
                onClick={() => setShowMapModal(false)}
                className={`p-2 rounded-lg hover:bg-opacity-20 transition-colors ${
                  isDarkMode 
                    ? 'text-gray-400 hover:text-white hover:bg-gray-800' 
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="h-[calc(100%-80px)]">
              <StaticMap onAddressSelect={handleAddressSelect} />
            </div>
            
            <div className={`p-4 border-t ${
              isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-gray-50'
            }`}>
              <p className={`text-sm text-center ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                Доступные города: Екатеринбург и Нижний Тагил
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default TaskEditPage;