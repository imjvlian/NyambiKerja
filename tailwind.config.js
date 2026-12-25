/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,jsx,ts,tsx}',
    './src/components/**/*.{js,jsx,ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        lime: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          400: '#86EFAC',
          500: '#D4FF00',
          600: '#A3E635',
        },
        slate: {
          900: '#0F172A',
          800: '#1E293B',
          700: '#334155',
          50: '#F8FAFC',
        },
      },
    },
  },
  plugins: [],
}
