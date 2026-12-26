/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#D4FF00',
          600: '#84CC16',
          700: '#65A30D',
        },
        primarydark: '#A3E635',
      },
    },
  },
  plugins: [],
};

