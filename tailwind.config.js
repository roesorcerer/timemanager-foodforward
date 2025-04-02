/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./screens/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: { //all colors for the design we are working with 
        titlePrimary: '#001B2E',
        secondary: '#002037',
        screenBg: '#eef3f9',
        accent: '#F59E0B'
      },
      fontFamily: {//the styles for the text 
        sans: ["Helvetica", "Arial", "sans-serif"],

      },
    },
  },
  plugins: [],
}

