/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#050d1a',
          800: '#0a1628',
          700: '#0f1f38',
          600: '#1a2744',
          500: '#243356',
        },
        gold: {
          400: '#d4b87c',
          500: '#c9a96e',
          600: '#b8955a',
          700: '#a07d45',
        },
        text: {
          primary: '#f5f0e8',
          secondary: '#b8b0a4',
          muted: '#7a7268',
        }
      },
      fontFamily: {
        cinzel: ['Cinzel', 'serif'],
        sans: ['Noto Serif TC', 'serif'],
      },
      animation: {
        'twinkle': 'twinkle 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin-slow 20s linear infinite',
        'shimmer': 'shimmer 3s linear infinite',
        'pulse-gold': 'pulse-gold 3s ease-in-out infinite',
        'card-flip': 'card-flip 0.8s ease-out forwards',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200%' },
          '100%': { backgroundPosition: '200%' },
        },
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 20px #c9a96e33' },
          '50%': { boxShadow: '0 0 40px #c9a96e66, 0 0 80px #c9a96e1a' },
        },
        'card-flip': {
          '0%': { transform: 'perspective(1000px) rotateY(180deg) scale(0.8)' },
          '60%': { transform: 'perspective(1000px) rotateY(0) scale(1.05)' },
          '100%': { transform: 'perspective(1000px) rotateY(0) scale(1)' },
        }
      }
    },
  },
  plugins: [],
}
