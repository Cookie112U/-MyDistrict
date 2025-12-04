// lib/ymaps.ts
import React from 'react';
import ReactDOM from 'react-dom';

let reactify: any;
let YMap: any;
let YMapDefaultSchemeLayer: any;
let YMapDefaultFeaturesLayer: any;
let YMapMarker: any;

// Асинхронная инициализация Яндекс Карт
export const initializeYmaps = async () => {
  if (typeof window === 'undefined') return;
  
  try {
    // Загружаем API Яндекс Карт
    const script = document.createElement('script');
    script.src = `https://api-maps.yandex.ru/v3/?apikey=ВАШ_API_КЛЮЧ&lang=ru_RU`;
    document.head.appendChild(script);
    
    // Ждем загрузки API
    await new Promise((resolve) => {
      script.onload = resolve;
    });
    
    // Загружаем reactify модуль
    const [ymaps3React] = await Promise.all([
      (window as any).ymaps3.import('@yandex/ymaps3-reactify'),
      (window as any).ymaps3.ready
    ]);
    
    reactify = ymaps3React.reactify.bindTo(React, ReactDOM);
    ({ YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapMarker } = reactify.module((window as any).ymaps3));
    
    return true;
  } catch (error) {
    console.error('Error initializing Yandex Maps:', error);
    return false;
  }
};

// Экспортируем инициализированные компоненты
export { reactify, YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapMarker };