/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Современная палитра с акцентами
        light: {
          primary: { 
            DEFAULT: '#4361EE',
            light: '#E0E7FF',
            dark: '#3730A3'
          },
          secondary: { 
            DEFAULT: '#3A0CA3',
            light: '#F5F3FF',
            dark: '#2D0689'
          },
          accent: { 
            DEFAULT: '#FF6B6B',
            light: '#FFE5E5',
            dark: '#D64545'
          },
          background: '#F8FAFC',
          surface: '#FFFFFF',
          text: { 
            DEFAULT: '#1E293B',
            muted: '#64748B',
            subtle: '#94A3B8'
          },
          border: '#E2E8F0',
          success: '#10B981',
          warning: '#F59E0B',
        },
        dark: {
          primary: { 
            DEFAULT: '#6366F1',
            light: '#818CF8',
            dark: '#4F46E5'
          },
          secondary: { 
            DEFAULT: '#8B5CF6',
            light: '#A78BFA',
            dark: '#7C3AED'
          },
          accent: { 
            DEFAULT: '#F87171',
            light: '#FCA5A5',
            dark: '#EF4444'
          },
          background: '#0F172A',
          surface: '#1E293B',
          text: { 
            DEFAULT: '#F1F5F9',
            muted: '#CBD5E1',
            subtle: '#94A3B8'
          },
          border: '#334155',
          success: '#34D399',
          warning: '#FBBF24',
        },
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        'card': '1.25rem',
        'button': '0.75rem',
        'full': '9999px',
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0, 0, 0, 0.05)',
        'medium': '0 8px 30px rgba(0, 0, 0, 0.08)',
        'hard': '0 20px 60px rgba(0, 0, 0, 0.15)',
        'glow': '0 0 30px rgba(99, 102, 241, 0.2)',
        'inner-glow': 'inset 0 2px 10px rgba(255, 255, 255, 0.1)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.5s ease-out',
        'fade-in': 'fade-in 0.8s ease-out',
        'wave': 'wave 3s ease-in-out infinite',
        'gradient-shift': 'gradient-shift 3s ease infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.7 },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        'fade-in': {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        wave: {
          '0%': { transform: 'translateX(0) translateZ(0) scaleY(1)' },
          '50%': { transform: 'translateX(-25%) translateZ(0) scaleY(0.95)' },
          '100%': { transform: 'translateX(-50%) translateZ(0) scaleY(1)' },
        },
        'gradient-shift': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-wave': 'linear-gradient(90deg, transparent, var(--tw-gradient-from), transparent)',
      },
    },
  },
  plugins: [],
}