/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0B1220',
        panel: '#111B2E',
        border: '#1E2D45',
        'accent-green': '#00C076',
        'accent-red': '#FF4D4F',
        warning: '#F5A524',
        'text-primary': '#E6EDF7',
        'text-secondary': '#8FA3BF',
        'panel-hover': '#162338',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
