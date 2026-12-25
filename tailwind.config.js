/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cinzel"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Space Grotesk"', '"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cosmos: '#03040a',
        gold: {
          100: '#fff6d6',
          200: '#ffe494',
          300: '#f7c948',
          400: '#e8a825',
          500: '#c98212',
        },
        aurora: {
          cyan: '#38e8ff',
          blue: '#4d7cff',
          violet: '#8f4dff',
          magenta: '#d94dff',
        },
      },
    },
  },
  plugins: [],
};
