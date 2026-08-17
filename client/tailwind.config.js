/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1E2A33',      // near-black slate for text and headers
        slate: {
          950: '#141C24',
        },
        brick: {
          50: '#FBF1EC',
          100: '#F4DCCF',
          500: '#B4552E',    // muted terracotta roof-tile accent, used sparingly
          600: '#9A4626',
        },
        canvas: '#F7F6F3',    // warm paper background, not the cliché cream
        line: '#E1DED7',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
