/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mauri: {
          green: '#006633',
          'green-dark': '#004d26',
          gold: '#D4AF37',
          'gold-light': '#ebd694',
          dark: '#111827',
          sand: '#fbf8f3'
        }
      }
    },
  },
  plugins: [],
}
