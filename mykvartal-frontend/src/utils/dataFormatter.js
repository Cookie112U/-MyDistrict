// Функция для форматирования даты
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffTime / (1000 * 60));

  if (diffMinutes < 1) return 'только что';
  if (diffMinutes < 60) return `${diffMinutes} мин назад`;
  if (diffHours < 24) return `${diffHours} ч назад`;
  if (diffDays < 7) return `${diffDays} дн назад`;
  
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

// Функция для форматирования цены
export const formatPrice = (price) => {
  if (!price) return 'Бесплатно';
  return `${price.toLocaleString('ru-RU')} ₽`;
};

// Функция для получения иконки категории
export const getCategoryIcon = (categoryName) => {
  const icons = {
    'Ремонт и дом': '🛠️',
    'Технологии': '💻',
    'Животные': '🐾',
    'Отдам даром': '🎁',
    'Обучение': '📚',
    'Транспорт': '🚗',
    'Уборка': '🧹',
    'Красота': '💄',
    'Здоровье': '❤️',
    'Другое': '📦',
  };
  return icons[categoryName] || '📦';
};

// Функция для получения локации
export const getLocationText = (locationType) => {
  const locations = {
    'house': '🏠 Дом',
    'block': '🏘️ Квартал',
    'city': '🏙️ Город',
  };
  return locations[locationType] || '🏙️ Город';
};

// Функция для обрезки текста
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};


// Функция для разбиения полного имени на части
export const splitFullName = (fullName) => {
  if (!fullName) return { firstName: '', lastName: '', middleName: '' };
  
  const parts = fullName.trim().split(' ');
  return {
    lastName: parts[0] || '',
    firstName: parts[1] || '',
    middleName: parts[2] || '',
  };
};

// Функция для склейки полного имени
export const joinFullName = (lastName, firstName, middleName) => {
  return [lastName, firstName, middleName]
    .filter(part => part && part.trim())
    .join(' ')
    .trim();
};