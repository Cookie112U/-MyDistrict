import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, MapPin, Calendar, Clock, DollarSign, 
  Star, Users, MessageSquare, CheckCircle, Phone, 
  Mail, Shield, AlertTriangle, Share2, Heart,
  Building, Navigation, User as UserIcon,
  ExternalLink, Eye, Flag, ThumbsUp, Edit, Trash2,
  CheckSquare, UserCheck, MessageCircle, Download,
  PhoneCall, Mail as MailIcon, Award, TrendingUp,
  HelpCircle, Clock as ClockIcon, Target, Home,
  Leaf, // Добавлено для категорий
  MessageCircle as ReviewIcon,
  X
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { tasksAPI } from '../api';
import { toast } from 'react-hot-toast';

function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const { user, isAuthenticated } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState(null);
  const [responding, setResponding] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [proposedPrice, setProposedPrice] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  
  useEffect(() => {
    if (id) {
      loadTask();
    }
  }, [id]);
  
  const loadTask = async () => {
    setLoading(true);
    try {
      const result = await tasksAPI.getById(id);
      console.log('Task API response:', result);
      
      if (result.success) {
        // Извлекаем данные из правильного места
        const taskData = result.data.data || result.data;
        console.log('Task data:', taskData);
        
        if (!taskData) {
          toast.error('Задача не найдена');
          navigate('/tasks');
          return;
        }
        
        // Правильная нормализация данных
        const normalizedTask = {
          id: taskData.id || taskData._id,
          user_id: taskData.user_id || taskData.user?.id || taskData.author_id,
          title: taskData.title || '',
          description: taskData.description || '',
          price: taskData.price || 0,
          address: taskData.address || taskData.location || '',
          task_type: taskData.task_type || 'free',
          status: taskData.status || 'active',
          location_type: taskData.location_type || 'city',
          urgency: taskData.urgency || 'normal',
          complexity: taskData.complexity || 'medium',
          estimated_time: taskData.estimated_time || taskData.time_estimate,
          expires_at: taskData.expires_at || taskData.expiresAt || taskData.due_date,
          created_at: taskData.created_at || taskData.createdAt || taskData.created_date,
          updated_at: taskData.updated_at || taskData.updatedAt,
          category: taskData.category || taskData.category_id || {},
          tags: taskData.tags || [],
          attachments: taskData.attachments || [],
          views: taskData.views || 0,
          responses_count: taskData.responses_count || taskData.responses?.length || 0,
          
          // Правильно извлекаем данные пользователя
          user: {
            id: taskData.user?.id || taskData.user_id || taskData.author_id,
            _id: taskData.user?._id || taskData.user_id || taskData.author_id,
            name: taskData.user?.name || taskData.user?.username || taskData.author_name || 'Пользователь',
            avatar: taskData.user?.avatar || taskData.user?.profile_picture,
            rating: taskData.user?.rating || 0,
            completed_tasks: taskData.user?.completed_tasks || 0,
            helpful_tasks: taskData.user?.helpful_tasks || 0,
            created_at: taskData.user?.created_at || taskData.user?.createdAt,
            phone: taskData.user?.phone,
            email: taskData.user?.email,
            verified: taskData.user?.verified || false,
            bio: taskData.user?.bio || taskData.user?.description,
            skills: taskData.user?.skills || [],
            location: taskData.user?.location,
          },
          
          responses: taskData.responses || [],
          reviews: taskData.reviews || [], // Добавляем отзывы
        };
        
        console.log('Normalized task with user:', {
          taskId: normalizedTask.id,
          taskUserId: normalizedTask.user_id,
          taskUser: normalizedTask.user,
          taskUserName: normalizedTask.user.name
        });
        
        setTask(normalizedTask);
        
        // Фиксируем просмотр, если пользователь авторизован и не владелец
        if (isAuthenticated && user && !isTaskOwner(normalizedTask)) {
          trackView();
        }
      } else {
        toast.error(result.message || 'Задача не найдена');
        navigate('/tasks');
      }
    } catch (error) {
      console.error('Error loading task:', error);
      toast.error('Ошибка загрузки задачи');
      navigate('/tasks');
    } finally {
      setLoading(false);
    }
  };
  
  // Улучшенная функция для проверки владельца задачи
  const isTaskOwner = (taskToCheck = task) => {
    if (!user || !taskToCheck) return false;
    
    // Получаем ID текущего пользователя
    const currentUserId = user.id || user._id;
    if (!currentUserId) return false;
    
    // Получаем ID автора задачи (проверяем несколько мест)
    const authorId = taskToCheck.user_id || taskToCheck.user?.id || taskToCheck.user?._id;
    if (!authorId) return false;
    
    // Сравниваем ID как строки
    const isOwner = String(currentUserId) === String(authorId);
    console.log('Ownership check:', {
      currentUserId,
      authorId,
      isOwner,
      currentUser: user,
      taskUser: taskToCheck.user
    });
    
    return isOwner;
  };
  
  // Функция для фиксации просмотра
  const trackView = async () => {
    try {
      // Проверяем, что у нас есть API метод для отслеживания
      if (tasksAPI.trackView) {
        const result = await tasksAPI.trackView(id);
        if (result.success) {
          console.log('View tracked');
        }
      }
    } catch (error) {
      console.error('Error tracking view:', error);
    }
  };
  
  const handleTakeTask = async () => {
    if (!isAuthenticated) {
      toast.error('Войдите, чтобы откликнуться на задачу');
      navigate('/login');
      return;
    }
    
    if (!responseMessage.trim()) {
      toast.error('Напишите сообщение автору');
      return;
    }
    
    setResponding(true);
    try {
      const responseData = {
        message: responseMessage.trim(),
      };
      
      // Добавляем предложенную цену только для платных задач
      if (task.task_type === 'paid' && proposedPrice) {
        responseData.proposed_price = parseFloat(proposedPrice);
      }
      
      const result = await tasksAPI.respond(id, responseData);
      
      if (result.success) {
        toast.success('Отклик успешно отправлен!');
        setResponseMessage('');
        setProposedPrice('');
        loadTask(); // Обновляем данные
      } else {
        toast.error(result.message || 'Ошибка отправки отклика');
      }
    } catch (error) {
      console.error('Error responding to task:', error);
      toast.error('Ошибка отправки отклика');
    } finally {
      setResponding(false);
    }
  };
  
  // Функция для копирования ссылки на задачу
  const handleShare = async () => {
    const taskUrl = `${window.location.origin}/tasks/${id}`;
    
    try {
      await navigator.clipboard.writeText(taskUrl);
      toast.success('Ссылка скопирована в буфер обмена!');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      // Fallback для старых браузеров
      const textArea = document.createElement('textarea');
      textArea.value = taskUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('Ссылка скопирована!');
    }
  };
  
  const handleEditTask = () => {
    navigate(`/tasks/${id}/edit`);
  };
  
  const handleDeleteTask = async () => {
    if (!window.confirm('Вы уверены, что хотите удалить задачу? Это действие нельзя отменить.')) {
      return;
    }
    
    try {
      const result = await tasksAPI.delete(id);
      if (result.success) {
        toast.success('Задача удалена');
        navigate('/tasks');
      } else {
        toast.error(result.message || 'Ошибка удаления задачи');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Ошибка удаления задачи');
    }
  };
  
  // Функция для отправки отзыва
  const handleSubmitReview = async () => {
    if (!reviewText.trim()) {
      toast.error('Напишите текст отзыва');
      return;
    }
    
    setSubmittingReview(true);
    try {
      // Здесь нужно добавить API метод для отправки отзыва
      const result = await tasksAPI.addReview(id, {
        rating: reviewRating,
        text: reviewText.trim(),
      });
      
      if (result.success) {
        toast.success('Отзыв успешно отправлен!');
        setReviewText('');
        setReviewRating(5);
        setShowReviewForm(false);
        loadTask();
      } else {
        toast.error(result.message || 'Ошибка отправки отзыва');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Ошибка отправки отзыва');
    } finally {
      setSubmittingReview(false);
    }
  };
  
  // Проверяем, может ли пользователь оставить отзыв
  const canLeaveReview = () => {
    if (!user || !task) return false;
    
    // Проверяем, что пользователь не владелец и задача завершена
    const isOwner = isTaskOwner();
    const isCompleted = task.status === 'completed';
    
    // Проверяем, не оставлял ли уже пользователь отзыв
    const hasReviewed = task.reviews?.some(review => {
      const reviewUserId = review.user_id || review.user?.id || review.user?._id;
      const currentUserId = user.id || user._id;
      return reviewUserId && String(reviewUserId) === String(currentUserId);
    });
    
    return !isOwner && isCompleted && !hasReviewed;
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return 'Не указана';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Не указана';
      
      return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return 'Не указана';
    }
  };
  
  const formatExpiresDate = (dateString) => {
    if (!dateString) return 'Бессрочно';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Бессрочно';
      
      const now = new Date();
      const diffTime = date.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) return 'Просрочено';
      if (diffDays === 0) return 'Сегодня';
      if (diffDays === 1) return 'Завтра';
      if (diffDays <= 7) return `Через ${diffDays} дней`;
      
      return date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
      });
    } catch (error) {
      return 'Бессрочно';
    }
  };
  
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'completed': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
    }
  };
  
  const getStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'Активна';
      case 'pending': return 'Ожидает';
      case 'in_progress': return 'В работе';
      case 'completed': return 'Завершена';
      case 'cancelled': return 'Отменена';
      default: return status || 'Активна';
    }
  };
  
  const getTaskTypeLabel = (type) => {
    switch (type?.toLowerCase()) {
      case 'free': return 'Бесплатная помощь';
      case 'paid': return 'Платная задача';
      case 'exchange': return 'Обмен услугами';
      default: return type || 'Помощь соседям';
    }
  };
  
  const getTaskTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'free': return <Heart size={16} className="text-green-500" />;
      case 'paid': return <DollarSign size={16} className="text-yellow-500" />;
      case 'exchange': return <ThumbsUp size={16} className="text-purple-500" />;
      default: return <Heart size={16} className="text-blue-500" />;
    }
  };
  
  const getUrgencyColor = (urgency) => {
    switch (urgency?.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400';
    }
  };
  
  const getUrgencyLabel = (urgency) => {
    switch (urgency?.toLowerCase()) {
      case 'high': return 'Срочно';
      case 'medium': return 'Средняя срочность';
      case 'low': return 'Не срочно';
      default: return 'Обычная';
    }
  };
  
  // Проверка, откликнулся ли пользователь
  const hasResponded = () => {
    if (!user || !task?.responses) return false;
    
    const currentUserId = user.id || user._id;
    if (!currentUserId) return false;
    
    return task.responses.some(response => {
      const responseUserId = response.user_id || response.user?.id || response.user?._id;
      return responseUserId && String(responseUserId) === String(currentUserId);
    });
  };
  
  const handleCompleteTask = async () => {
    if (!isTaskOwner()) return;
    
    try {
      const result = await tasksAPI.complete(id);
      if (result.success) {
        toast.success('Задача завершена!');
        loadTask();
      } else {
        toast.error(result.message || 'Ошибка завершения задачи');
      }
    } catch (error) {
      console.error('Error completing task:', error);
      toast.error('Ошибка завершения задачи');
    }
  };
  
  const handleCancelTask = async () => {
    if (!isTaskOwner()) return;
    
    if (!window.confirm('Вы уверены, что хотите отменить задачу?')) return;
    
    try {
      const result = await tasksAPI.updateStatus(id, 'cancelled');
      if (result.success) {
        toast.success('Задача отменена!');
        loadTask();
      } else {
        toast.error(result.message || 'Ошибка отмены задачи');
      }
    } catch (error) {
      console.error('Error cancelling task:', error);
      toast.error('Ошибка отмены задачи');
    }
  };
  
  const handleShowOnMap = () => {
    if (!task?.address) {
      toast.error('Адрес не указан');
      return;
    }
    
    // Формируем URL для Google Maps
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.address)}`;
    window.open(mapsUrl, '_blank');
  };
  
  const handleContactUser = (type) => {
    if (!showContactInfo) {
      setShowContactInfo(true);
      return;
    }
    
    if (type === 'phone' && task.user?.phone) {
      window.open(`tel:${task.user.phone}`, '_blank');
    } else if (type === 'email' && task.user?.email) {
      window.open(`mailto:${task.user.email}`, '_blank');
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  if (!task) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Задача не найдена</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">Возможно, задача была удалена или перемещена</p>
          <button
            onClick={() => navigate('/tasks')}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 mx-auto ${
              isDarkMode 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            <ArrowLeft size={18} />
            Вернуться к задачам
          </button>
        </div>
      </div>
    );
  }
  
  const isOwner = isTaskOwner();
  const canRespond = !isOwner && task.status === 'active' && !hasResponded();
  
  console.log('Render with:', {
    isOwner,
    canRespond,
    userId: user?.id || user?._id,
    taskUserId: task.user_id,
    taskUser: task.user,
    taskUserName: task.user?.name
  });
  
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
      
      <div className="container mx-auto px-4">
        {/* Кнопка назад */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate('/tasks')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 hover:scale-105 ${
              isDarkMode 
                ? 'text-gray-300 hover:text-white hover:bg-gray-800' 
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <ArrowLeft size={18} />
            Назад к задачам
          </button>
          
          {isOwner && (
            <div className="flex gap-2">
              <button
                onClick={handleEditTask}
                className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30' 
                    : 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200'
                }`}
              >
                <Edit size={18} />
                Редактировать
              </button>
              <button
                onClick={handleDeleteTask}
                className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/30' 
                    : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                }`}
              >
                <Trash2 size={18} />
                Удалить
              </button>
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Основная информация */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl p-8 border mb-6 ${
                isDarkMode 
                  ? 'bg-gray-800/50 border-gray-700' 
                  : 'bg-white border-gray-200'
              }`}
            >
              {/* Заголовок и статус */}
              <div className="flex flex-col relative sm:flex-row sm:items-start justify-between gap-4 mb-3">
                <div className="flex-1 ">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                      {getStatusLabel(task.status)}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${
                      task.task_type === 'paid' 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                        : task.task_type === 'free'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                    }`}>
                      {getTaskTypeIcon(task.task_type)}
                      {getTaskTypeLabel(task.task_type)}
                    </span>
                    {task.urgency && (
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getUrgencyColor(task.urgency)}`}>
                        <ClockIcon size={14} className="inline mr-1" />
                        {getUrgencyLabel(task.urgency)}
                      </span>
                    )}
                  </div>
                  <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {task.title}
                  </h1>
                </div>
                
                {task.task_type === 'paid' && task.price > 0 && (
                  <div className={`px-4 py-2 absolute right-0 top-0 rounded-xl min-w-[180px] ${
                    isDarkMode 
                      ? 'bg-gradient-to-r from-yellow-900/30 to-yellow-800/30 border border-yellow-800/50' 
                      : 'bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      <DollarSign className="text-yellow-600 dark:text-yellow-500" size={20} />
                      <div>
                        <div className="text-xs text-yellow-600 dark:text-yellow-400">Бюджет задачи</div>
                        <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{task.price} ₽</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Описание */}
              <div className="mb-8">
                <h2 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Подробное описание
                </h2>
                <div className={`prose prose-lg max-w-none ${
                  isDarkMode 
                    ? 'prose-invert text-gray-300' 
                    : 'text-gray-700'
                }`}>
                  <p className="whitespace-pre-line">{task.description}</p>
                </div>
              </div>   
              
              {/* Информация об авторе в заголовке */}
              <div className={`flex items-center gap-2 mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                <UserIcon size={16} />
                <span>
                  {isOwner ? 'Вы создали эту задачу' : `Автор: ${task.user?.name || 'Пользователь'}`}
                </span>
                {task.user?.rating > 0 && (
                  <div className="flex items-center gap-1 ml-2">
                    <Star size={14} className="text-yellow-500" />
                    <span className="text-sm">{task.user.rating.toFixed(1)}</span>
                  </div>
                )}
              </div>
              
              {/* Детали задачи */}
              <div className={`rounded-xl p-6 mb-6 ${
                isDarkMode 
                  ? 'bg-gray-900/50 border border-gray-700' 
                  : 'bg-gray-50 border border-gray-200'
              }`}>
                <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Детали задачи
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      isDarkMode ? 'bg-gray-800' : 'bg-white'
                    }`}>
                      <MapPin className={isDarkMode ? 'text-blue-400' : 'text-blue-600'} size={20} />
                    </div>
                    <div>
                      <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Местоположение</div>
                      <div className={`font-medium flex ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {task.address || 'Не указан'}
                        <span className={`ml-2 text-sm px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          task.location_type === 'block' 
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                            : task.location_type === 'house'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {task.location_type === 'block' ? <><Home size={12} /> Район</> : 
                           task.location_type === 'house' ? <><Building size={12} /> Дом</> : 
                           <><MapPin size={12} /> Город</>}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      isDarkMode ? 'bg-gray-800' : 'bg-white'
                    }`}>
                      <Calendar className={isDarkMode ? 'text-purple-400' : 'text-purple-600'} size={20} />
                    </div>
                    <div>
                      <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Создана</div>
                      <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {formatDate(task.created_at)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      isDarkMode ? 'bg-gray-800' : 'bg-white'
                    }`}>
                      <Clock className={isDarkMode ? 'text-yellow-400' : 'text-yellow-600'} size={20} />
                    </div>
                    <div>
                      <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Срок выполнения</div>
                      <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {formatExpiresDate(task.expires_at)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      isDarkMode ? 'bg-gray-800' : 'bg-white'
                    }`}>
                      <Users className={isDarkMode ? 'text-green-400' : 'text-green-600'} size={20} />
                    </div>
                    <div>
                      <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Отклики</div>
                      <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {task.responses_count || 0} человек
                      </div>
                    </div>
                  </div>
                  
                  {task.estimated_time && (
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        isDarkMode ? 'bg-gray-800' : 'bg-white'
                      }`}>
                        <ClockIcon className={isDarkMode ? 'text-blue-400' : 'text-blue-600'} size={20} />
                      </div>
                      <div>
                        <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Примерное время</div>
                        <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {task.estimated_time}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {task.complexity && (
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        isDarkMode ? 'bg-gray-800' : 'bg-white'
                      }`}>
                        <Target className={isDarkMode ? 'text-orange-400' : 'text-orange-600'} size={20} />
                      </div>
                      <div>
                        <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Сложность</div>
                        <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {task.complexity === 'high' ? 'Высокая' : 
                           task.complexity === 'medium' ? 'Средняя' : 'Низкая'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Теги */}
                {task.tags && task.tags.length > 0 && (
                  <div className="mt-4 pt-4 border-t dark:border-gray-700">
                    <div className="flex flex-wrap gap-2">
                      {task.tags.map((tag, index) => (
                        <span 
                          key={index}
                          className={`px-3 py-1 rounded-full text-sm ${
                            isDarkMode 
                              ? 'bg-gray-700 text-gray-300' 
                              : 'bg-gray-200 text-gray-700'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Отклики (если есть и это владелец) */}
              {isOwner && task.responses && task.responses.length > 0 && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Отклики ({task.responses.length})
                    </h3>
                    <button
                      onClick={() => navigate(`/tasks/${id}/responses`)}
                      className={`px-4 py-2 rounded-xl flex items-center gap-2 text-sm ${
                        isDarkMode 
                          ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30' 
                          : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                      }`}
                    >
                      <MessageCircle size={16} />
                      Управление откликами
                    </button>
                  </div>
                  <div className="space-y-3">
                    {task.responses.slice(0, 3).map((response) => (
                      <div key={response.id || response._id} className={`p-4 rounded-xl border ${
                        isDarkMode 
                          ? 'bg-gray-900/30 border-gray-700' 
                          : 'bg-white border-gray-200'
                      }`}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                              isDarkMode ? 'bg-gray-800' : 'bg-gray-100'
                            }`}>
                              {response.user?.avatar ? (
                                <img 
                                  src={response.user.avatar} 
                                  alt={response.user.name} 
                                  className="w-full h-full rounded-xl object-cover"
                                />
                              ) : (
                                <UserIcon className={isDarkMode ? 'text-gray-400' : 'text-gray-600'} size={20} />
                              )}
                            </div>
                            <div>
                              <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {response.user?.name || 'Аноним'}
                              </div>
                              <div className="flex items-center gap-1">
                                <Star size={14} className="text-yellow-500" />
                                <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                  {response.user?.rating || 0} рейтинг
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            {response.proposed_price && (
                              <span className="px-3 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full text-sm font-medium">
                                {response.proposed_price} ₽
                              </span>
                            )}
                            <span className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                              {formatDate(response.created_at || response.createdAt)}
                            </span>
                          </div>
                        </div>
                        <p className={`mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {response.message}
                        </p>
                        <div className="flex gap-2 mt-3">
                          <button
                            className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 ${
                              isDarkMode 
                                ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30' 
                                : 'bg-green-50 text-green-600 hover:bg-green-100'
                            }`}
                          >
                            <UserCheck size={14} />
                            Выбрать исполнителя
                          </button>
                          <button
                            className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 ${
                              isDarkMode 
                                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            <MessageSquare size={14} />
                            Написать
                          </button>
                        </div>
                      </div>
                    ))}
                    
                    {task.responses.length > 3 && (
                      <button
                        onClick={() => navigate(`/tasks/${id}/responses`)}
                        className={`w-full py-3 rounded-xl border ${
                          isDarkMode 
                            ? 'bg-gray-800/50 border-gray-700 text-gray-300 hover:bg-gray-800' 
                            : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        Показать все отклики ({task.responses.length})
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
            
            {/* Форма отклика (для чужих задач) */}
            {!isOwner && task.status === 'active' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-8 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                {!isAuthenticated ? (
                  <div className="text-center py-6">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                      <UserCheck className="text-white" size={32} />
                    </div>
                    <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Хотите помочь?
                    </h3>
                    <p className={`mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Войдите, чтобы взять задание и связаться с автором
                    </p>
                    <div className="flex gap-3 justify-center">
                      <Link
                        to="/login"
                        className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                          isDarkMode 
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/20' 
                            : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-400 hover:to-purple-400 text-white shadow-lg shadow-blue-500/30'
                        }`}
                      >
                        Войти
                      </Link>
                      <Link
                        to="/register"
                        className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                          isDarkMode 
                            ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Зарегистрироваться
                      </Link>
                    </div>
                  </div>
                ) : hasResponded() ? (
                  <div className="text-center py-6">
                    <CheckCircle className="w-20 h-20 mx-auto text-green-500 mb-4" />
                    <h3 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Вы уже откликнулись
                    </h3>
                    <p className={`mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Автор задачи уведомлен о вашем отклике. Ожидайте ответа.
                    </p>
                    <button
                      onClick={() => setShowContactInfo(true)}
                      className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 mx-auto ${
                        isDarkMode 
                          ? 'bg-blue-600 text-white hover:bg-blue-700' 
                          : 'bg-blue-500 text-white hover:bg-blue-600'
                      }`}
                    >
                      <PhoneCall size={18} />
                      Связаться с автором
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                        <CheckSquare className="text-white" size={24} />
                      </div>
                      <h3 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Откликнуться на задачу
                      </h3>
                      <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Напишите автору, как вы можете помочь с этой задачей
                      </p>
                      <div className={`mt-2 text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                        Автор: <span className="font-semibold">{task.user?.name || 'Пользователь'}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          Ваше сообщение автору *
                        </label>
                        <textarea
                          value={responseMessage}
                          onChange={(e) => setResponseMessage(e.target.value)}
                          rows={4}
                          placeholder="Расскажите о своем опыте, как планируете выполнить задачу, предложите варианты решения..."
                          className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            isDarkMode 
                              ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                              : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                          }`}
                          required
                        />
                        <div className={`mt-1 text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                          Опишите подробно, почему вы подходите для этой задачи
                        </div>
                      </div>
                      
                      {task.task_type === 'paid' && (
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                            Ваша цена (опционально)
                          </label>
                          <div className="relative">
                            <DollarSign className={`absolute left-3 top-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} size={20} />
                            <input
                              type="number"
                              value={proposedPrice}
                              onChange={(e) => setProposedPrice(e.target.value)}
                              placeholder="Предложите свою цену, если хотите"
                              className={`w-full pl-10 pr-4 py-3 rounded-xl border ${
                                isDarkMode 
                                  ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                              }`}
                            />
                          </div>
                          <div className={`mt-1 text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                            Оставьте пустым, если согласны на цену автора
                          </div>
                        </div>
                      )}
                      
                      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-4 rounded-xl">
                        <div className="flex items-start gap-3">
                          <CheckCircle className="text-green-500 mt-0.5" size={20} />
                          <div>
                            <div className={`font-medium mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                              Советы для хорошего отклика:
                            </div>
                            <ul className={`text-sm space-y-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                              <li>• Опишите свой опыт работы с подобными задачами</li>
                              <li>• Предложите план решения задачи</li>
                              <li>• Укажите примерные сроки выполнения</li>
                              <li>• Будьте вежливы и профессиональны</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          После отправки автор сможет связаться с вами
                        </div>
                        <button
                          onClick={handleTakeTask}
                          disabled={responding || !responseMessage.trim()}
                          className={`px-8 py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                            responding || !responseMessage.trim()
                              ? 'opacity-50 cursor-not-allowed'
                              : 'hover:scale-[1.02] active:scale-[0.98] shadow-lg'
                          } ${
                            isDarkMode 
                              ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white' 
                              : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                          }`}
                        >
                          {responding ? (
                            <>
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                              Отправка...
                            </>
                          ) : (
                            <>
                              <CheckSquare size={20} />
                              Откликнуться на задачу
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
            {/* Форма комментария (всегда для авторизованных пользователей) */}
          {isAuthenticated && !isOwner && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl p-8 border mt-6 ${
                isDarkMode 
                  ? 'bg-gray-800/50 border-gray-700' 
                  : 'bg-white border-gray-200'
              }`}
            >
              <div className="space-y-4">
                <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Написать комментарий
                </h3>
                
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Ваш комментарий
                  </label>
                  <textarea
                    rows={3}
                    className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      isDarkMode 
                        ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    }`}
                    placeholder="Задайте вопрос автору или уточните детали задачи..."
                  />
                </div>
                
                <div className="flex justify-end">
                  <button
                    className={`px-6 py-2 rounded-xl font-medium transition-all duration-300 ${
                      isDarkMode 
                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    Отправить комментарий
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Секция существующих комментариев */}
          {task.comments && task.comments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl p-8 border mt-6 ${
                isDarkMode 
                  ? 'bg-gray-800/50 border-gray-700' 
                  : 'bg-white border-gray-200'
              }`}
            >
              <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Комментарии ({task.comments.length})
              </h3>
              
              <div className="space-y-4">
                {task.comments.map((comment, index) => (
                  <div 
                    key={index}
                    className={`p-4 rounded-xl border ${
                      isDarkMode 
                        ? 'bg-gray-900/30 border-gray-700' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          isDarkMode ? 'bg-gray-800' : 'bg-gray-100'
                        }`}>
                          {comment.user?.avatar ? (
                            <img 
                              src={comment.user.avatar} 
                              alt={comment.user.name} 
                              className="w-full h-full rounded-xl object-cover"
                            />
                          ) : (
                            <UserIcon className={isDarkMode ? 'text-gray-400' : 'text-gray-600'} size={20} />
                          )}
                        </div>
                        <div>
                          <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {comment.user?.name || 'Аноним'}
                          </div>
                          <div className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                            {formatDate(comment.created_at)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className={`mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {comment.text}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
            {/* Форма отзыва (для завершенных задач, если не владелец) */}
            {canLeaveReview() && !showReviewForm && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-8 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 flex items-center justify-center">
                    <ReviewIcon className="text-white" size={24} />
                  </div>
                  <h3 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Оставить отзыв
                  </h3>
                  <p className={`mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Задача завершена. Поделитесь своим мнением о выполнении
                  </p>
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 mx-auto ${
                      isDarkMode 
                        ? 'bg-purple-600 text-white hover:bg-purple-700' 
                        : 'bg-purple-500 text-white hover:bg-purple-600'
                    }`}
                  >
                    <ReviewIcon size={18} />
                    Написать отзыв
                  </button>
                </div>
              </motion.div>
            )}
            
            {showReviewForm && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-8 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Оставить отзыв
                  </h3>
                  <button
                    onClick={() => setShowReviewForm(false)}
                    className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
                  >
                    <X size={20} className={isDarkMode ? 'text-gray-400' : 'text-gray-600'} />
                  </button>
                </div>
                
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-lg font-medium mb-2">Ваша оценка</div>
                    <div className="flex justify-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1"
                        >
                          <Star 
                            size={32} 
                            className={
                              star <= reviewRating 
                                ? 'text-yellow-500 fill-yellow-500' 
                                : 'text-gray-300 dark:text-gray-600'
                            } 
                          />
                        </button>
                      ))}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                      {reviewRating === 5 ? 'Отлично' : 
                       reviewRating === 4 ? 'Хорошо' : 
                       reviewRating === 3 ? 'Нормально' : 
                       reviewRating === 2 ? 'Плохо' : 'Ужасно'}
                    </div>
                  </div>
                  
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Ваш отзыв *
                    </label>
                    <textarea
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      rows={4}
                      placeholder="Расскажите о своем опыте выполнения задачи, как все прошло, что понравилось или не понравилось..."
                      className={`w-full px-4 py-3 rounded-xl border transition-colors focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        isDarkMode 
                          ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' 
                          : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                      }`}
                      required
                    />
                  </div>
                  
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowReviewForm(false)}
                      className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex-1 ${
                        isDarkMode 
                          ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' 
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Отмена
                    </button>
                    <button
                      onClick={handleSubmitReview}
                      disabled={submittingReview || !reviewText.trim()}
                      className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex-1 ${
                        submittingReview || !reviewText.trim()
                          ? 'opacity-50 cursor-not-allowed'
                          : isDarkMode 
                            ? 'bg-purple-600 text-white hover:bg-purple-700' 
                            : 'bg-purple-500 text-white hover:bg-purple-600'
                      }`}
                    >
                      {submittingReview ? 'Отправка...' : 'Отправить отзыв'}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* Для владельца - блок управления задачей */}
            {isOwner && task.status === 'active' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl p-8 border ${
                  isDarkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                    <TrendingUp className="text-white" size={32} />
                  </div>
                  <h3 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Управление задачей
                  </h3>
                  <p className={`mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {task.responses_count || 0} человек откликнулись на вашу задачу
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      onClick={() => navigate(`/tasks/${id}/responses`)}
                      className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 ${
                        isDarkMode 
                          ? 'bg-blue-600/20 border-blue-500/30 text-blue-400 hover:bg-blue-600/30' 
                          : 'bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100'
                      }`}
                    >
                      <MessageCircle size={24} />
                      <span className="font-medium">Просмотреть отклики</span>
                      <span className="text-sm">({task.responses_count || 0})</span>
                    </button>
                    
                    <button
                      onClick={handleCompleteTask}
                      className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 ${
                        isDarkMode 
                          ? 'bg-green-600/20 border-green-500/30 text-green-400 hover:bg-green-600/30' 
                          : 'bg-green-50 border-green-200 text-green-600 hover:bg-green-100'
                      }`}
                    >
                      <CheckCircle size={24} />
                      <span className="font-medium">Завершить задачу</span>
                    </button>
                    
                    <button
                      onClick={handleCancelTask}
                      className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 ${
                        isDarkMode 
                          ? 'bg-red-600/20 border-red-500/30 text-red-400 hover:bg-red-600/30' 
                          : 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100'
                      }`}
                    >
                      <AlertTriangle size={24} />
                      <span className="font-medium">Отменить задачу</span>
                    </button>
                  </div>
                  
                  <div className="mt-6 text-sm text-gray-500 dark:text-gray-400">
                    Последнее обновление: {formatDate(task.updated_at)}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
          
          {/* Боковая панель */}
          <div className="space-y-6">
            {/* Автор задачи */}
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
                {isOwner ? 'Вы автор задачи' : 'Автор задачи'}
              </h3>
              
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${
                  isDarkMode ? 'bg-gray-800' : 'bg-gray-100'
                }`}>
                  {task.user?.avatar ? (
                    <img 
                      src={task.user.avatar} 
                      alt={task.user.name} 
                      className="w-full h-full rounded-xl object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(task.user.name)}&background=random&color=fff`;
                      }}
                    />
                  ) : (
                    <div className="w-full h-full rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                      {task.user?.name?.charAt(0) || 'П'}
                    </div>
                  )}
                </div>
                <div>
                  <div className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {task.user?.name || 'Пользователь'}
                    {task.user?.verified && (
                      <Shield size={14} className="inline ml-1 text-blue-500" />
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Star size={16} className="text-yellow-500" />
                    <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {task.user?.rating?.toFixed(1) || 0} рейтинг
                    </span>
                  </div>
                  <div className={`text-sm mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                    {isOwner ? 'Вы создали эту задачу' : 'Создал эту задачу'}
                  </div>
                </div>
              </div>
              
              <div className={`space-y-2 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                <div className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" />
                  <span>Выполнено задач: {task.user?.completed_tasks || 0}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart size={16} className="text-red-500" />
                  <span>Помог соседям: {task.user?.helpful_tasks || 0}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-purple-500" />
                  <span>На сайте с: {formatDate(task.user?.created_at)}</span>
                </div>
                {task.user?.location && (
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-blue-500" />
                    <span>{task.user.location}</span>
                  </div>
                )}
              </div>
              
              {task.user?.bio && (
                <div className={`mt-3 pt-3 border-t dark:border-gray-700 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {task.user.bio}
                </div>
              )}
              
              {/* Контактная информация - показываем только если не владелец */}
              {!isOwner && (
                <>
                  {showContactInfo ? (
                    <div className="mt-4 pt-4 border-t dark:border-gray-700 space-y-3">
                      <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        Контактная информация:
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        {task.user?.phone && (
                          <button
                            onClick={() => handleContactUser('phone')}
                            className={`p-3 rounded-xl flex flex-col items-center justify-center gap-2 transition-all duration-300 ${
                              isDarkMode 
                                ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30' 
                                : 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200'
                            }`}
                          >
                            <PhoneCall size={20} />
                            <span className="text-sm font-medium">Позвонить</span>
                          </button>
                        )}
                        
                        {task.user?.email && (
                          <button
                            onClick={() => handleContactUser('email')}
                            className={`p-3 rounded-xl flex flex-col items-center justify-center gap-2 transition-all duration-300 ${
                              isDarkMode 
                                ? 'bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 border border-purple-500/30' 
                                : 'bg-purple-50 text-purple-600 hover:bg-purple-100 border border-purple-200'
                            }`}
                          >
                            <MailIcon size={20} />
                            <span className="text-sm font-medium">Написать</span>
                          </button>
                        )}
                      </div>
                      
                      <div className={`text-xs text-gray-500 dark:text-gray-400 pt-2`}>
                        Контакты показываются только после отклика на задачу
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowContactInfo(true)}
                      disabled={!hasResponded()}
                      className={`w-full mt-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 ${
                        !hasResponded()
                          ? 'opacity-50 cursor-not-allowed'
                          : isDarkMode 
                            ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white' 
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                      }`}
                    >
                      <Shield size={16} />
                      {hasResponded() ? 'Показать контакты' : 'Откликнитесь, чтобы увидеть контакты'}
                    </button>
                  )}
                </>
              )}
            </motion.div>
            
            {/* Быстрые действия */}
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
                Действия
              </h3>
              
              <div className="space-y-3">
                <button
                  onClick={handleShare}
                  className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.02] ${
                    isDarkMode 
                      ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30' 
                      : 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200'
                  }`}
                >
                  <Share2 size={18} />
                  Поделиться задачей
                </button>
                
                {task?.address && (
                  <button
                    onClick={handleShowOnMap}
                    className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.02] ${
                      isDarkMode 
                        ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                    }`}
                  >
                    <Navigation size={18} />
                    Показать на карте
                  </button>
                )}
                
                {!isOwner && !hasResponded() && canRespond && (
                  <button
                    onClick={() => document.querySelector('textarea')?.focus()}
                    className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.02] ${
                      isDarkMode 
                        ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30 border border-green-500/30' 
                        : 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-200'
                    }`}
                  >
                    <CheckSquare size={18} />
                    Откликнуться на задачу
                  </button>
                )}
                
                {canLeaveReview() && (
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.02] ${
                      isDarkMode 
                        ? 'bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 border border-purple-500/30' 
                        : 'bg-purple-50 text-purple-600 hover:bg-purple-100 border border-purple-200'
                    }`}
                  >
                    <ReviewIcon size={18} />
                    Оставить отзыв
                  </button>
                )}
                
                {!isOwner && (
                  <button
                    onClick={() => toast.success('Жалоба отправлена модераторам')}
                    className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.02] ${
                      isDarkMode 
                        ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                    }`}
                  >
                    <Flag size={18} />
                    Пожаловаться
                  </button>
                )}
                
                <button
                  onClick={() => window.print()}
                  className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.02] ${
                    isDarkMode 
                      ? 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
                  }`}
                >
                  <Download size={18} />
                  Сохранить задачу
                </button>
              </div>
            </motion.div>
            
            {/* Категория */}
            {task.category && (task.category.name || task.category.id) && (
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
                  Категория
                </h3>
                
                <div className={`flex items-center gap-3 p-3 rounded-xl ${
                  isDarkMode ? 'bg-gray-800' : 'bg-gray-50'
                }`}>
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl`}>
                    {task.category.icon === 'leaf' ? (
                      <Leaf className="text-green-600 dark:text-green-400" size={24} />
                    ) : task.category.icon ? (
                      <span>{task.category.icon}</span>
                    ) : (
                      '📋'
                    )}
                  </div>
                  <div>
                    <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {task.category.name || 'Без категории'}
                    </div>
                    <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {task.category.description || 'Категория задачи'}
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t dark:border-gray-700">
                  <Link
                    to={`/tasks?category_id=${task.category.id || task.category._id}`}
                    className={`text-sm flex items-center gap-1 ${
                      isDarkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
                    }`}
                  >
                    Посмотреть все задачи в этой категории
                    <ArrowLeft size={14} className="rotate-180" />
                  </Link>
                </div>
              </motion.div>
            )}
            
            {/* Статистика */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className={`rounded-2xl p-6 border ${
                isDarkMode 
                  ? 'bg-gray-800/50 border-gray-700' 
                  : 'bg-white border-gray-200'
              }`}
            >
              <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Статистика
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className={isDarkMode ? 'text-gray-500' : 'text-gray-600'} size={16} />
                    <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Просмотров</span>
                  </div>
                  <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {task.views || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className={isDarkMode ? 'text-gray-500' : 'text-gray-600'} size={16} />
                    <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Откликов</span>
                  </div>
                  <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {task.responses_count || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className={isDarkMode ? 'text-gray-500' : 'text-gray-600'} size={16} />
                    <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Создана</span>
                  </div>
                  <span className={`${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {formatDate(task.created_at)}
                  </span>
                </div>
                {task.updated_at && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className={isDarkMode ? 'text-gray-500' : 'text-gray-600'} size={16} />
                      <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Обновлена</span>
                    </div>
                    <span className={`${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {formatDate(task.updated_at)}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskDetailPage;