import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        bg: 'var(--color-bg)',
        panel: 'var(--color-panel)',
        panel2: 'var(--color-panel-2)',
        text: 'var(--color-text)',
        muted: 'var(--color-muted)',
        border: 'var(--color-border)',
        primary: 'var(--color-primary)',
        accent: 'var(--color-accent)',
        positive: 'var(--color-positive)',
        neutral: 'var(--color-neutral)',
        negative: 'var(--color-negative)',
      },
      boxShadow: {
        ledger: '0 14px 35px rgba(27, 42, 74, 0.08)',
      },
    },
  },
  plugins: [],
} satisfies Config;
