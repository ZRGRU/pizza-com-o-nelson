/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      colors: {
        'cream': '#FDFBF6',
        'brown-dark': '#402F23',
        'brand-yellow': '#F7B32B',
        'brand-red': '#D63447',
      }
    },
  },
  plugins: [],
};
