/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Palette: warm ivory surfaces, deep charcoal type, Toronto materials.
        ivory: { DEFAULT: '#F5F3EE', deep: '#ECE8E0', line: '#DDD8CD' },
        charcoal: {
          DEFAULT: '#182126',
          800: '#2A343A',
          700: '#3C474E',
          600: '#56626A',
          500: '#6E7980',
        },
        lake: '#426D80',
        forest: '#354F46',
        stone: '#A7B0B5',
        sand: '#C4B49B',
        terracotta: { DEFAULT: '#B65A45', deep: '#9A4734' },
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        display: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.035em',
        label: '0.14em',
      },
      boxShadow: {
        panel: '0 1px 0 rgba(24,33,38,0.04), 0 24px 48px -24px rgba(24,33,38,0.35)',
      },
    },
  },
  plugins: [],
};
