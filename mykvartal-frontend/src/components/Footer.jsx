import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const Footer = () => {
  const { isDarkMode } = useTheme();

  return (
    <footer className={`mt-auto transition-colors duration-300
      ${isDarkMode 
        ? 'bg-dark-surface border-t border-dark-border' 
        : 'bg-light-surface border-t border-light-border'
      }`}
    >
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors
                ${isDarkMode ? 'bg-dark-primary' : 'bg-light-primary'}`}
              >
                <span className="text-white font-bold text-lg">М</span>
              </div>
              <span className={`text-xl font-bold transition-colors
                ${isDarkMode ? 'text-dark-primary' : 'text-light-primary'}`}
              >
                МойКвартал
              </span>
            </Link>
            <p className={`transition-colors
              ${isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}`}
            >
              Платформа соседской взаимопомощи для решения бытовых задач
            </p>
          </div>
          
          <div>
            <h3 className={`text-lg font-semibold mb-4 transition-colors
              ${isDarkMode ? 'text-dark-text' : 'text-light-text'}`}
            >
              Разделы
            </h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/tasks" 
                  className={`transition-colors hover:underline
                    ${isDarkMode ? 'text-dark-text-muted hover:text-dark-text' : 'text-light-text-muted hover:text-light-text'}`}
                >
                  Все задачи
                </Link>
              </li>
              <li>
                <Link 
                  to="/tasks/create" 
                  className={`transition-colors hover:underline
                    ${isDarkMode ? 'text-dark-text-muted hover:text-dark-text' : 'text-light-text-muted hover:text-light-text'}`}
                >
                  Создать задачу
                </Link>
              </li>
              <li>
                <Link 
                  to="/profile" 
                  className={`transition-colors hover:underline
                    ${isDarkMode ? 'text-dark-text-muted hover:text-dark-text' : 'text-light-text-muted hover:text-light-text'}`}
                >
                  Мой профиль
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className={`text-lg font-semibold mb-4 transition-colors
              ${isDarkMode ? 'text-dark-text' : 'text-light-text'}`}
            >
              Помощь
            </h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/help" 
                  className={`transition-colors hover:underline
                    ${isDarkMode ? 'text-dark-text-muted hover:text-dark-text' : 'text-light-text-muted hover:text-light-text'}`}
                >
                  Как это работает
                </Link>
              </li>
              <li>
                <Link 
                  to="/safety" 
                  className={`transition-colors hover:underline
                    ${isDarkMode ? 'text-dark-text-muted hover:text-dark-text' : 'text-light-text-muted hover:text-light-text'}`}
                >
                  Безопасность
                </Link>
              </li>
              <li>
                <Link 
                  to="/faq" 
                  className={`transition-colors hover:underline
                    ${isDarkMode ? 'text-dark-text-muted hover:text-dark-text' : 'text-light-text-muted hover:text-light-text'}`}
                >
                  Частые вопросы
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className={`text-lg font-semibold mb-4 transition-colors
              ${isDarkMode ? 'text-dark-text' : 'text-light-text'}`}>
              Контакты
            </h3>
            <ul className="space-y-2">
              <li className={isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}>
                 <a href="mailto:support@mykvartal.ru">support@mykvartal.ru</a>
              </li>
              <li className={isDarkMode ? 'text-dark-text-muted' : 'text-light-text-muted'}>
                 <a href="tel:+79126976350">+7 (XXX) XXX-XX-XX</a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className={`border-t mt-8 pt-8 text-center transition-colors
          ${isDarkMode ? 'border-dark-border text-dark-text-muted' : 'border-light-border text-light-text-muted'}`}
        >
          <p className="flex items-center justify-center">
            Сделано с <Heart className="w-4 h-4 mx-1 text-red-500" /> для соседей
          </p>
          <p className="mt-2">© 2025 МойКвартал. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;