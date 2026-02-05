/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'sea-deep': '#0A0D14',
        'sea-shallow': '#1c202a',
        'parchment-light': '#F5EEDC',
        'parchment-dark': '#E8DAB2',
        'ink-brown': '#4A2E2C',
        'gold-coin': '#FFD700',
        'ocean-blue': '#3B82F6',
        'bull-green': '#10B981',
        'bear-red': '#EF4444',
        'neutral-gray': '#9CA3AF',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        'parchment': '0 4px 6px -1px rgba(74, 46, 44, 0.2), 0 2px 4px -2px rgba(74, 46, 44, 0.1)',
        'parchment-lg': '0 10px 15px -3px rgba(74, 46, 44, 0.2), 0 4px 6px -4px rgba(74, 46, 44, 0.1)',
      }
    }
  },
  plugins: [],
}
