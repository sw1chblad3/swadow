import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': 'rgb(var(--bg-primary) / <alpha-value>)',
        'bg-secondary': 'rgb(var(--bg-secondary) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--accent-primary) / <alpha-value>)',
          soft: 'rgb(var(--accent-soft) / <alpha-value>)',
          deep: 'rgb(var(--accent-deep) / <alpha-value>)',
        },
        ink: {
          DEFAULT: '#F4F4F5',
          muted: '#A1A1AA',
          faint: '#71717A',
        },
      },
      fontFamily: {
        display: ['"Unbounded Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Manrope Variable"', 'system-ui', 'sans-serif'],
        mono: ['"Manrope Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 44px -12px rgb(var(--accent-primary) / 0.55)',
        'glow-sm': '0 0 22px -8px rgb(var(--accent-primary) / 0.5)',
      },
      animation: {
        'spin-slow': 'spin 14s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;