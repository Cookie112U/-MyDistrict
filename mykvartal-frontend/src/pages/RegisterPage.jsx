import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Lock, 
  Phone, 
  Eye, 
  EyeOff,
  Sparkles,
  ArrowRight,
  Home,
  Check,
  X
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const { isDarkMode } = useTheme();
  const { register } = useAuth();
  const navigate = useNavigate();

  const passwordRequirements = [
    { id: 1, text: 'Минимум 6 символов', regex: /.{6,}/ },
    { id: 2, text: 'Хотя бы одна заглавная буква', regex: /[A-Z]/ },
    { id: 3, text: 'Хотя бы одна цифра', regex: /\d/ },
  ];

  const checkPasswordStrength = (password) => {
    return passwordRequirements.map(req => ({
      ...req,
      met: req.regex.test(password),
    }));
  };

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

    if (!formData.name.trim()) {
      newErrors.name = 'Имя обязательно';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Имя должно быть не менее 2 символов';
    }

    if (!formData.email) {
      newErrors.email = 'Email обязателен';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    if (formData.phone && !/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(formData.phone)) {
      newErrors.phone = 'Введите телефон в формате +7 (999) 999-99-99';
    }

    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else {
      const requirements = checkPasswordStrength(formData.password);
      const unmetRequirements = requirements.filter(req => !req.met);
      if (unmetRequirements.length > 0) {
        newErrors.password = 'Пароль не соответствует требованиям';
      }
    }

    if (!formData.password_confirmation) {
      newErrors.password_confirmation = 'Подтверждение пароля обязательно';
    } else if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = 'Пароли не совпадают';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePhoneInput = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    let formattedValue = '+7 ';
    
    if (value.length > 1) {
      const phoneNumber = value.substring(1);
      if (phoneNumber.length > 0) {
        formattedValue += '(' + phoneNumber.substring(0, 3);
      }
      if (phoneNumber.length >= 4) {
        formattedValue += ') ' + phoneNumber.substring(3, 6);
      }
      if (phoneNumber.length >= 7) {
        formattedValue += '-' + phoneNumber.substring(6, 8);
      }
      if (phoneNumber.length >= 9) {
        formattedValue += '-' + phoneNumber.substring(8, 10);
      }
    }
    
    setFormData(prev => ({ ...prev, phone: formattedValue }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      // Форматируем данные для отправки
      const registrationData = {
        name: formData.name.trim(),
        email: formData.email,
        phone: formData.phone || null,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
      };

      const result = await register(registrationData);
      
      if (result.success) {
        navigate('/');
      }
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = checkPasswordStrength(formData.password);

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
              className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4 bg-gradient-to-r from-green-500 to-emerald-500 shadow-lg"
            >
              <Sparkles className="text-white" size={32} />
            </motion.div>
            <h1 className="text-3xl font-bold">Создайте аккаунт</h1>
            <p className={`mt-2 ${isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}`}>
              Присоединяйтесь к сообществу взаимопомощи
            </p>
          </div>

          {/* Форма */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Имя */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-dark-text' : 'text-light-text'
              }`}>
                ФИО
              </label>
              <div className="relative">
                <User className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                }`} size={20} />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 rounded-button border transition-all duration-300 ${
                    errors.name 
                      ? 'border-red-500' 
                      : isDarkMode 
                        ? 'bg-dark-surface/50 border-dark-border text-dark-text placeholder-dark-text-muted focus:border-dark-primary' 
                        : 'bg-white/50 border-light-border text-light-text placeholder-light-text-muted focus:border-light-primary'
                  } focus:outline-none focus:ring-2 focus:ring-opacity-30`}
                  placeholder="Иванов Иван Иванович"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name}</p>
              )}
            </div>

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

            {/* Телефон */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-dark-text' : 'text-light-text'
              }`}>
                Телефон <span className="text-gray-400 text-sm">(необязательно)</span>
              </label>
              <div className="relative">
                <Phone className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                }`} size={20} />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handlePhoneInput}
                  className={`w-full pl-10 pr-4 py-3 rounded-button border transition-all duration-300 ${
                    errors.phone 
                      ? 'border-red-500' 
                      : isDarkMode 
                        ? 'bg-dark-surface/50 border-dark-border text-dark-text placeholder-dark-text-muted focus:border-dark-primary' 
                        : 'bg-white/50 border-light-border text-light-text placeholder-light-text-muted focus:border-light-primary'
                  } focus:outline-none focus:ring-2 focus:ring-opacity-30`}
                  placeholder="+7 (999) 999-99-99"
                  maxLength="18"
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-sm text-red-500">{errors.phone}</p>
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
                  placeholder="Создайте надежный пароль"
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
              
              {/* Требования к паролю */}
              {formData.password && (
                <div className="mt-2 space-y-1">
                  {passwordStrength.map((req) => (
                    <div key={req.id} className="flex items-center">
                      {req.met ? (
                        <Check className="w-4 h-4 text-green-500 mr-2" />
                      ) : (
                        <X className="w-4 h-4 text-red-500 mr-2" />
                      )}
                      <span className={`text-xs ${req.met ? 'text-green-500' : 'text-gray-500'}`}>
                        {req.text}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">{errors.password}</p>
              )}
            </div>

            {/* Подтверждение пароля */}
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-dark-text' : 'text-light-text'
              }`}>
                Подтверждение пароля
              </label>
              <div className="relative">
                <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${
                  isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
                }`} size={20} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="password_confirmation"
                  value={formData.password_confirmation}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-12 py-3 rounded-button border transition-all duration-300 ${
                    errors.password_confirmation 
                      ? 'border-red-500' 
                      : isDarkMode 
                        ? 'bg-dark-surface/50 border-dark-border text-dark-text placeholder-dark-text-muted focus:border-dark-primary' 
                        : 'bg-white/50 border-light-border text-light-text placeholder-light-text-muted focus:border-light-primary'
                  } focus:outline-none focus:ring-2 focus:ring-opacity-30`}
                  placeholder="Повторите пароль"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full transition-colors ${
                    isDarkMode 
                      ? 'text-dark-text-muted hover:text-dark-text hover:bg-dark-primary/20' 
                      : 'text-light-text-muted hover:text-light-text hover:bg-light-primary/20'
                  }`}
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password_confirmation && (
                <p className="mt-1 text-sm text-red-500">{errors.password_confirmation}</p>
              )}
            </div>

            {/* Соглашение */}
            <div className="flex items-start">
              <input
                type="checkbox"
                id="terms"
                required
                className={`w-4 h-4 rounded border mt-1 ${
                  isDarkMode 
                    ? 'bg-dark-surface border-dark-border text-dark-primary' 
                    : 'bg-white border-light-border text-light-primary'
                }`}
              />
              <label htmlFor="terms" className={`ml-2 text-sm ${
                isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
              }`}>
                Я соглашаюсь с{' '}
                <Link 
                  to="/terms" 
                  className="text-blue-500 hover:underline"
                >
                  условиями использования
                </Link>{' '}
                и{' '}
                <Link 
                  to="/privacy" 
                  className="text-blue-500 hover:underline"
                >
                  политикой конфиденциальности
                </Link>
              </label>
            </div>

            {/* Кнопка регистрации */}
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
                    Регистрация...
                  </>
                ) : (
                  <>
                    Создать аккаунт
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
                Уже есть аккаунт?
              </span>
            </div>
          </div>

          {/* Ссылка на вход */}
          <div className="text-center">
            <Link 
              to="/login" 
              className={`inline-flex items-center px-6 py-3 rounded-button font-semibold transition-all duration-300 ${
                isDarkMode 
                  ? 'bg-dark-surface/50 text-dark-text hover:bg-dark-surface border border-dark-border' 
                  : 'bg-white text-light-text hover:bg-gray-50 border border-light-border'
              }`}
            >
              Войти в существующий аккаунт
            </Link>
          </div>

          {/* Преимущества */}
          <div className={`mt-8 p-4 rounded-2xl ${
            isDarkMode ? 'bg-dark-primary/10' : 'bg-light-primary/10'
          }`}>
            <h4 className={`font-semibold mb-2 ${
              isDarkMode ? 'text-dark-primary' : 'text-light-primary'
            }`}>
              Преимущества регистрации:
            </h4>
            <ul className="space-y-1 text-sm">
              <li className="flex items-center">
                <Check className="w-4 h-4 text-green-500 mr-2" />
                <span className={isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}>
                  Создавайте задачи и находите помощников
                </span>
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 text-green-500 mr-2" />
                <span className={isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}>
                  Получайте уведомления о новых задачах
                </span>
              </li>
              <li className="flex items-center">
                <Check className="w-4 h-4 text-green-500 mr-2" />
                <span className={isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}>
                  Накапливайте репутацию в сообществе
                </span>
              </li>
            </ul>
          </div>
        </motion.div>

        {/* Информационный блок */}
        <div className={`mt-6 text-center text-sm ${
          isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'
        }`}>
          <p>© 2024 МойКвартал. Все права защищены.</p>
          <p className="mt-1">
            Регистрируясь, вы подтверждаете свое согласие с нашими правилами
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;