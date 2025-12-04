import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => {
  // Загружаем env файлы
  const env = loadEnv(mode, process.cwd(), '')
  
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      host: true,
      open: true, // Автоматически открывать браузер
      // Добавляем CORS заголовки
      headers: {
        'Access-Control-Allow-Origin': '*',
      }
    },
    // Для правильной работы с переменными окружения
    define: {
      'process.env': {}
    },
    // Отключаем HMR для тестирования
    hmr: false
  }
})