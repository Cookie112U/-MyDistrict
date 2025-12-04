import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Sparkles, MapPin, DollarSign, 
  Calendar, Clock, Tag, AlertCircle,
  Wand2, Loader
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { tasksAPI, categoriesAPI } from '../api';
import { toast } from 'react-hot-toast';

function CreateTaskPage() {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [aiImproving, setAiImproving] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    location_type: 'block',
    address: '',
    latitude: '',
    longitude: '',
    task_type: 'free',
    price: '',
    expires_at: '',
  });
  
  useEffect(() => {
    loadCategories();
  }, []);
  
// В CreateTaskPage.jsx, в функции loadCategories:
const loadCategories = async () => {
  try {
    const result = await categoriesAPI.getAll();
    if (result.success) {
      // Используем ту же функцию для извлечения массива
      const categoriesArray = extractArrayFromResponse(result.data);
      setCategories(categoriesArray);
    } else {
      setCategories([]);
      toast.error(result.message || 'Ошибка загрузки категорий');
    }
  } catch (error) {
    console.error('Error loading categories:', error);
    toast.error('Ошибка загрузки категорий');
    setCategories([]);
  }
};

// Добавьте эту функцию в компонент CreateTaskPage
const extractArrayFromResponse = (data) => {
  if (!data) return [];
  
  if (Array.isArray(data)) {
    return data;
  }
  
  if (typeof data === 'object') {
    const possibleArrayKeys = ['data', 'categories', 'items', 'results'];
    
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
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handleAiImprove = async () => {
    if (!formData.description.trim()) {
      toast.error('Введите описание для улучшения');
      return;
    }
    
    setAiImproving(true);
    try {
      // Здесь будет вызов AI API для улучшения описания
      // Временно используем имитацию
      setTimeout(() => {
        const improved = formData.description + 
          "\n\n✅ Выполню работу качественно и в срок\n" +
          "✅ Имею необходимый опыт и инструменты\n" +
          "✅ Готов предоставить рекомендации от других клиентов";
        setFormData(prev => ({ ...prev, description: improved }));
        toast.success('Описание улучшено с помощью ИИ');
        setAiImproving(false);
      }, 1500);
    } catch (error) {
      console.error('Error improving description:', error);
      toast.error('Ошибка улучшения описания');
      setAiImproving(false);
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Войдите, чтобы создать задачу');
      navigate('/login');
      return;
    }
    
    // Валидация
    if (!formData.title.trim()) {
      toast.error('Введите название задачи');
      return;
    }
    
    if (!formData.description.trim()) {
      toast.error('Введите описание задачи');
      return;
    }
    
    if (!formData.category_id) {
      toast.error('Выберите категорию');
      return;
    }
    
    if (formData.task_type === 'paid' && !formData.price) {
      toast.error('Укажите цену для платной задачи');
      return;
    }
    
    setLoading(true);
    try {
      // Подготавливаем данные
      const taskData = {
        ...formData,
        price: formData.task_type === 'paid' ? parseFloat(formData.price) : null,
        // Если есть дата окончания, преобразуем в правильный формат
        expires_at: formData.expires_at ? new Date(formData.expires_at).toISOString() : null,
      };
      
      const result = await tasksAPI.create(taskData);
      if (result.success) {
        toast.success('Задача успешно создана!');
        navigate(`/tasks/${result.data.id}`);
      } else {
        toast.error(result.message || 'Ошибка создания задачи');
      }
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error('Ошибка создания задачи');
    } finally {
      setLoading(false);
    }
  };
  
  // Если пользователь не авторизован
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Необходима авторизация
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Войдите, чтобы создать задачу
          </p>
          <button
            onClick={() => navigate('/login')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              isDarkMode 
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white' 
                : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white'
            }`}
          >
            Войти
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen py-8">
      {/* Анимированный фон */}
      <div className="fixed inset-0 -z-10">
        <div className={`absolute inset-0 transition-all duration-1000 ${
          isDarkMode 
            ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' 
            : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'
        }`} />
      </div>
      
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Шапка */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/tasks')}
            className={`mb-6 flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 hover:scale-105 ${
              isDarkMode 
                ? 'text-gray-300 hover:text-white hover:bg-gray-800' 
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <ArrowLeft size={18} />
            Назад к задачам
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-3xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Создать задачу
              </h1>
              <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Расскажите, какая помощь вам нужна
              </p>
            </div>
            <div className={`p-3 rounded-xl ${
              isDarkMode 
                ? 'bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-800/50' 
                : 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200'
            }`}>
              <div className="flex items-center gap-2">
                <Sparkles className="text-yellow-500" size={20} />
                <div>
                  <div className="text-xs text-yellow-600 dark:text-yellow-400">Ваш рейтинг</div>
                  <div className="text-lg font-bold text-yellow-700 dark:text-yellow-300">
                    {user.rating || 0} ⭐
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Основная форма */}
            <div className="lg:col-span-2 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-8 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Основная информация
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Название задачи *
                    </label>
                    <input
                      type="text"
                      name="title"
                      minLength={5}
                      maxLength={125}
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Что нужно сделать?"
                      className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                        isDarkMode 
                          ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-blue-500' 
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                      }`}
                      required
                    />
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Подробное описание *
                      </label>
                      <button
                        type="button"
                        onClick={handleAiImprove}
                        disabled={aiImproving}
                        className={`flex items-center gap-1 text-sm px-3 py-1 rounded-lg transition-all duration-300 ${
                          aiImproving
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:scale-105'
                        } ${
                          isDarkMode 
                            ? 'bg-purple-600/20 text-purple-400 hover:bg-purple-600/30' 
                            : 'bg-purple-100 text-purple-600 hover:bg-purple-200'
                        }`}
                      >
                        {aiImproving ? (
                          <>
                            <Loader className="animate-spin" size={14} />
                            <span>Улучшаем...</span>
                          </>
                        ) : (
                          <>
                            <Wand2 size={14} />
                            <span>Улучшить ИИ</span>
                          </>
                        )}
                      </button>
                    </div>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows={6}
                      minLength={12}
                      maxLength={1800}
                      placeholder="Опишите задачу подробно: что именно нужно сделать, в какие сроки, есть ли особые требования?"
                      className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                        isDarkMode 
                          ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-blue-500' 
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                      }`}
                      required
                    />
                    <div className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                      Чем подробнее описание, тем быстрее найдутся помощники
                    </div>
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Категория *
                    </label>
                    <select
                      name="category_id"
                      value={formData.category_id}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                        isDarkMode 
                          ? 'bg-gray-800 border-gray-700 text-white focus:border-blue-500' 
                          : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                      }`}
                      required
                    >
                      <option value="">Выберите категорию</option>
                      {categories.map(category => (
                        <option key={category.id} value={category.id}>
                          {category.icon} {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
              
              {/* Местоположение */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={`rounded-2xl p-8 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  <MapPin className="inline mr-2" size={20} />
                  Местоположение
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Тип местоположения
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {[
                        { value: 'house', label: 'В доме', icon: '🏠' },
                        { value: 'block', label: 'В районе', icon: '🏘️' },
                        { value: 'city', label: 'В городе', icon: '🏙️' },
                      ].map((option) => (
                        <button
                          type="button"
                          key={option.value}
                          onClick={() => setFormData(prev => ({ ...prev, location_type: option.value }))}
                          className={`p-4 rounded-xl border transition-all duration-300 ${
                            formData.location_type === option.value
                              ? isDarkMode
                                ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                                : 'bg-blue-50 border-blue-500 text-blue-600'
                              : isDarkMode
                                ? 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'
                                : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'
                          }`}
                        >
                          <div className="text-2xl mb-2">{option.icon}</div>
                          <div className="font-medium">{option.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Адрес (по желанию)
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Улица, дом, квартира"
                      className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                        isDarkMode 
                          ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                      }`}
                    />
                    <div className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                      Укажите для точного расположения
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
            
            {/* Боковая панель */}
            <div className="space-y-6">
              {/* Тип задачи */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`rounded-2xl p-6 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  <Tag className="inline mr-2" size={18} />
                  Тип задачи
                </h3>
                
                <div className="space-y-3">
                  {[
                    { 
                      value: 'free', 
                      label: 'Попросить помощи', 
                      description: 'Соседи помогут бесплатно',
                      icon: '🤝',
                      color: 'bg-green-500'
                    },
                    { 
                      value: 'paid', 
                      label: 'Нанять за деньги', 
                      description: 'Предложить оплату за работу',
                      icon: '💰',
                      color: 'bg-blue-500'
                    },
                    { 
                      value: 'exchange', 
                      label: 'Предложить обмен', 
                      description: 'Обмен услугами или вещами',
                      icon: '🔄',
                      color: 'bg-purple-500'
                    },
                  ].map((option) => (
                    <button
                      type="button"
                      key={option.value}
                      onClick={() => setFormData(prev => ({ 
                        ...prev, 
                        task_type: option.value,
                        price: option.value === 'paid' ? prev.price : ''
                      }))}
                      className={`w-full p-4 rounded-xl border text-left transition-all duration-300 ${
                        formData.task_type === option.value
                          ? isDarkMode
                            ? 'border-blue-500 bg-blue-600/10'
                            : 'border-blue-500 bg-blue-50'
                          : isDarkMode
                            ? 'border-gray-700 bg-gray-800 hover:border-gray-600'
                            : 'border-gray-300 bg-white hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white text-lg ${option.color}`}>
                          {option.icon}
                        </div>
                        <div>
                          <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {option.label}
                          </div>
                          <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {option.description}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                
                {formData.task_type === 'paid' && (
                  <div className="mt-4">
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Предлагаемая оплата
                    </label>
                    <div className="relative">
                      <span className={`absolute left-3 top-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>₽</span>
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="0"
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border ${
                          isDarkMode 
                            ? 'bg-gray-800 border-gray-700 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    </div>
                  </div>
                )}
              </motion.div>
              
              {/* Срок выполнения */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className={`rounded-2xl p-6 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  <Clock className="inline mr-2" size={18} />
                  Срок выполнения
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Желаемый срок (по желанию)
                    </label>
                    <input
                      type="datetime-local"
                      name="expires_at"
                      value={formData.expires_at}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 rounded-xl border ${
                        isDarkMode 
                          ? 'bg-gray-800 border-gray-700 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                  </div>
                  
                  <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Укажите срок, если задача срочная. Это поможет найти помощников быстрее.
                  </div>
                </div>
              </motion.div>
              
              {/* Создание задачи */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className={`rounded-2xl p-6 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Создание задачи
                </h3>
                
                <div className="space-y-4">
                  <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Проверьте все данные перед публикацией. После создания вы сможете управлять задачей и выбирать помощников.
                  </div>
                  
                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-4 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
                      loading
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:scale-[1.02] active:scale-[0.98]'
                    } ${
                      isDarkMode 
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/20' 
                        : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-lg shadow-blue-500/30'
                    }`}
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Публикую...
                      </>
                    ) : (
                      <>
                        <Sparkles size={20} />
                        Опубликовать задачу
                      </>
                    )}
                  </button>
                  
                  <div className={`text-xs text-center ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                    Нажимая кнопку, вы соглашаетесь с правилами сервиса
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTaskPage;