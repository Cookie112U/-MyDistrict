import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Sparkles,
  ArrowRight,
  Home
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const { isDarkMode } = useTheme();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: value 
    }));
    // Очищаем ошибку при вводе
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email обязателен';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Пароль должен быть не менее 6 символов';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await login(formData);
      
      if (result.success) {
        // Перенаправляем на предыдущую страницу или на главную
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true });
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 relative overflow-hidden">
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

      {/* Кнопка назад на главную */}
      <Link 
        to="/" 
        className={`absolute top-6 left-6 flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
          isDarkMode 
            ? 'bg-dark-surface/50 text-dark-text hover:bg-dark-surface border border-dark-border/50' 
            : 'bg-white/50 text-light-text hover:bg-white border border-light-border/50'
        } backdrop-blur-sm`}
      >
        <Home size={18} />
        <span className="hidden sm:inline">На главную</span>
      </Link>

      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={`rounded-3xl p-8 backdrop-blur-sm border ${
            isDarkMode 
              ? 'bg-dark-surface/60 border-dark-border/50' 
              : 'bg-white/60 border-light-border/50'
          } shadow-hard`}
        >
          {/* Заголовок */}
          <div className="text-center mb-8">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4 bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg"
            >
              <Sparkles className="text-white" size={32} />
            </motion.div>
            <h1 className="text-3xl font-bold">Добро пожаловать!</h1>
            <p className={`mt-2 ${isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}`}>
              Войдите в свой аккаунт, чтобы продолжить
            </p>
          </div>

          {/* Форма */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-dark-text' : 'text-light-text'
              }`}>
                Email
              </label>
              <div className="relative">
                <Mail className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                }`} size={20} />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 rounded-button border transition-all duration-300 ${
                    errors.email 
                      ? 'border-red-500' 
                      : isDarkMode 
                        ? 'bg-dark-surface/50 border-dark-border text-dark-text placeholder-dark-text-muted focus:border-dark-primary' 
                        : 'bg-white/50 border-light-border text-light-text placeholder-light-text-muted focus:border-light-primary'
                  } focus:outline-none focus:ring-2 focus:ring-opacity-30`}
                  placeholder="example@email.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            {/* Пароль */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-dark-text' : 'text-light-text'
              }`}>
                Пароль
              </label>
              <div className="relative">
                <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                }`} size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-12 py-3 rounded-button border transition-all duration-300 ${
                    errors.password 
                      ? 'border-red-500' 
                      : isDarkMode 
                        ? 'bg-dark-surface/50 border-dark-border text-dark-text placeholder-dark-text-muted focus:border-dark-primary' 
                        : 'bg-white/50 border-light-border text-light-text placeholder-light-text-muted focus:border-light-primary'
                  } focus:outline-none focus:ring-2 focus:ring-opacity-30`}
                  placeholder="Введите пароль"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full transition-colors ${
                    isDarkMode 
                      ? 'text-dark-text-muted hover:text-dark-text hover:bg-dark-primary/20' 
                      : 'text-light-text-muted hover:text-light-text hover:bg-light-primary/20'
                  }`}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">{errors.password}</p>
              )}
            </div>

            {/* Дополнительные опции */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="remember"
                  className={`w-4 h-4 rounded border ${
                    isDarkMode 
                      ? 'bg-dark-surface border-dark-border text-dark-primary' 
                      : 'bg-white border-light-border text-light-primary'
                  }`}
                />
                <label htmlFor="remember" className={`ml-2 text-sm ${
                  isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                }`}>
                  Запомнить меня
                </label>
              </div>
              <Link 
                to="/password/forgot" 
                className={`text-sm font-medium transition-colors ${
                  isDarkMode 
                    ? 'text-dark-primary hover:text-dark-accent' 
                    : 'text-light-primary hover:text-light-accent'
                }`}
              >
                Забыли пароль?
              </Link>
            </div>

            {/* Кнопка входа */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-button font-semibold transition-all duration-300 relative overflow-hidden group ${
                isLoading
                  ? 'opacity-50 cursor-not-allowed'
                  : ''
              } ${
                isDarkMode 
                  ? 'bg-gradient-to-r from-dark-primary to-dark-secondary text-white' 
                  : 'bg-gradient-to-r from-light-primary to-light-secondary text-white'
              } shadow-lg`}
            >
              <span className="relative z-10 flex items-center justify-center">
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Вход...
                  </>
                ) : (
                  <>
                    Войти
                    <ArrowRight className="ml-2" size={20} />
                  </>
                )}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
            </motion.button>
          </form>

          {/* Разделитель */}
          <div className="relative my-8">
            <div className={`absolute inset-0 flex items-center ${
              isDarkMode ? 'border-dark-border' : 'border-light-border'
            }`}>
              <div className="w-full border-t"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className={`px-2 ${isDarkMode ? 'bg-dark-surface text-dark-text-muted' : 'bg-white text-light-text-muted'}`}>
                Или продолжите через
              </span>
            </div>
          </div>

          {/* Социальные кнопки (заглушки) */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              className={`py-3 rounded-button font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                isDarkMode 
                  ? 'bg-dark-surface/50 text-dark-text hover:bg-dark-surface border border-dark-border' 
                  : 'bg-white text-light-text hover:bg-gray-50 border border-light-border'
              }`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              <span>Facebook</span>
            </button>
            <button
              type="button"
              className={`py-3 rounded-button font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
                isDarkMode 
                  ? 'bg-dark-surface/50 text-dark-text hover:bg-dark-surface border border-dark-border' 
                  : 'bg-white text-light-text hover:bg-gray-50 border border-light-border'
              }`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z"/>
                <path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z"/>
                <path fill="#4A90E2" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.182h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z"/>
                <path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.96 11.96 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z"/>
              </svg>
              <span>Google</span>
            </button>
          </div>

          {/* Ссылка на регистрацию */}
          <div className="text-center">
            <p className={isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}>
              Еще нет аккаунта?{' '}
              <Link 
                to="/register" 
                className={`font-semibold transition-colors ${
                  isDarkMode 
                    ? 'text-dark-primary hover:text-dark-accent' 
                    : 'text-light-primary hover:text-light-accent'
                }`}
              >
                Зарегистрироваться
              </Link>
            </p>
          </div>
        </motion.div>

        {/* Информационный блок */}
        <div className={`mt-6 text-center text-sm ${
          isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
        }`}>
          <p>© 2024 МойКвартал. Все права защищены.</p>
          <p className="mt-1">
            <Link 
              to="/terms" 
              className="hover:underline"
            >
              Условия использования
            </Link>{' '}
            •{' '}
            <Link 
              to="/privacy" 
              className="hover:underline"
            >
              Политика конфиденциальности
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;