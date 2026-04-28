/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        solar: {
          50: '#fcfdfa',
          100: '#f6fdf1',
          200: '#e9fae0',
          300: '#d4f4c5',
          400: '#b6e99e',
          500: '#90d771',
          600: '#6ebd4c',
          700: '#529636',
          800: '#43772f',
          900: '#396329',
          950: '#1c3711',
        }
      }
    },
  },
  plugins: [],
}
