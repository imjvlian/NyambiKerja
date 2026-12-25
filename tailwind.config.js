/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/app/**/*.{js,jsx,ts,tsx}',
    './src/components/**/*.{js,jsx,ts,tsx}',
    './src/styles/**/*.css',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        lime: {
          50: '#F0FDF4',
          100: '#DCFCE7',
          400: '#86EFAC',
          500: '#22C55E',
          600: '#16A34A',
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
