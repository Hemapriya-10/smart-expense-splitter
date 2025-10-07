import colors from 'tailwindcss/colors'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary brand (indigo-like)
        primary: colors.indigo,
        // Accent (teal-like)
        accent: colors.teal,
        // Danger (red/rose)
        danger: colors.rose,
        // Neutral (gray)
        neutral: colors.neutral
      }
    },
  },
  plugins: [],
};
