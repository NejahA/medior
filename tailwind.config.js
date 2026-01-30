/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}", // all files in app/ directory
    "./components/**/*.{js,jsx,ts,tsx}", // if you later create a components/ folder
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#4F46E5", // indigo-600
        background: "#F3F4F6", // gray-100
        card: "#FFFFFF",
        text: "#1F2937",
      },
    },
  },
  plugins: [],
};
