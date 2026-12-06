/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fbf5f8',
          100: '#f5e8ef',
          200: '#eacfdc',
          300: '#d8a8c0',
          400: '#c17da1',
          500: '#a14f7b',
          600: '#873a67',
          700: '#702e55',
          800: '#5c2648',
          900: '#481d39',
        },
      },
    },
  },
  plugins: [],
};
