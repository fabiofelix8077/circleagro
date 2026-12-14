/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Verde agrícola: marca principal da Circle-Agro.
        agro: {
          50: '#f1f8ee',
          100: '#dcefd2',
          500: '#3f8f2e',
          600: '#2f7a22',
          700: '#26611b',
          900: '#143510',
        },
        terra: {
          100: '#f4ece1',
          500: '#a8703a',
        },
      },
      fontFamily: {
        sans: ['system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
