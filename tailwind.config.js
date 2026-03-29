/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
        body: ['var(--font-lora)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        ink: {
          950: '#0a0608',
          900: '#120d10',
          800: '#1e1419',
          700: '#2e1f27',
          600: '#3d2935',
        },
        crimson: {
          300: '#f87185',
          400: '#e8435a',
          500: '#c41a33',
          600: '#9b0f24',
          700: '#730a1a',
        },
        parchment: {
          50: '#fdf6ee',
          100: '#f5e6d3',
          200: '#e8ceac',
          300: '#d4ae84',
        },
      },
      typography: {
        DEFAULT: {
          css: {
            color: '#e8ceac',
            fontFamily: 'var(--font-lora)',
          },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
