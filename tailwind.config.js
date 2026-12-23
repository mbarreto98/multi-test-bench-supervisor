/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#2563EB',
          green: '#22C55E',
          red: '#EF4444',
          yellow: '#EAB308',
        },
        surface: {
          0: 'rgb(var(--surface-0) / <alpha-value>)',
          1: 'rgb(var(--surface-1) / <alpha-value>)',
          2: 'rgb(var(--surface-2) / <alpha-value>)',
          3: 'rgb(var(--surface-3) / <alpha-value>)',
        },
        tx: {
          primary:   'rgb(var(--tx-primary) / <alpha-value>)',
          secondary: 'rgb(var(--tx-secondary) / <alpha-value>)',
          muted:     'rgb(var(--tx-muted) / <alpha-value>)',
          faint:     'rgb(var(--tx-faint) / <alpha-value>)',
          faintest:  'rgb(var(--tx-faintest) / <alpha-value>)',
        },
        input: {
          bg:     'rgb(var(--input-bg) / <alpha-value>)',
          border: 'rgb(var(--input-border) / <alpha-value>)',
        },
      },
      borderColor: {
        border:  'rgb(var(--border-default) / <alpha-value>)',
        'border-subtle': 'rgb(var(--border-subtle) / <alpha-value>)',
        'border-strong': 'rgb(var(--border-strong) / <alpha-value>)',
      },
    },
  },
  plugins: [],
};
