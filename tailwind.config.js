/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Map Tailwind colors to our CSS variables
        cream: {
          100: 'var(--vintage-cream)',
          200: '#ebe7da', // slightly darker cream
        },
        paper: 'var(--vintage-paper)',
        vdark: 'var(--vintage-dark)',
        sepia: {
          DEFAULT: 'var(--vintage-sepia)',
          light: '#b5a89c'
        },
        accent: 'var(--vintage-accent)',
      },
      fontFamily: {
        // The retro serif title font
        serif: ['"Playfair Display"', 'serif'],
        // The clean body font
        sans: ['Inter', 'sans-serif'],
        // The technical "camera settings" font
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}