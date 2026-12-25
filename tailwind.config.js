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
          600: '#4D7C0F',
          700: '#3F6212',
        },
        primarydark: '#A3E635',
      },
    },
  },
  plugins: [],
};
