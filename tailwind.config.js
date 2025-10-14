/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography';
import forms from '@tailwindcss/forms';
import animate from 'tailwindcss-animate';

const colors = require('tailwindcss/colors');

export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    screens: {
      'xs': '475px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: 'hsl(var(--card))',
        'card-foreground': 'hsl(var(--card-foreground))',
        // Semantic palette mapped to CSS variables
        muted: 'hsl(var(--muted))',
        'muted-foreground': 'hsl(var(--muted-foreground))',
        primary: {
          ...colors.orange,
          DEFAULT: '#FF6B35',  // Vibrant orange
          foreground: '#ffffff',
          50: '#FFF5F0',
          100: '#FFE8D9',
          200: '#FFCBB3',
          300: '#FFA57D',
          400: '#FF7F4D',
          500: '#FF6B35', // Main orange
          600: '#E65100',
          700: '#BF360C',
          800: '#992B09',
          900: '#7B1C00',
        },
        // Override blue colors to use orange
        blue: colors.orange,
        indigo: colors.orange,
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'custom-lg': '0 5px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
    },
  },
  plugins: [
    typography,
    forms,
    animate,
  ],
}
