/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-base': 'var(--color-bg-base)',
        'surface': 'var(--color-surface)',
        'recessed': 'var(--color-recessed)',
        'border-strong': 'var(--color-border-strong)',
        'border-soft': 'var(--color-border-soft)',
        'text-primary': 'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
        'text-tertiary': 'var(--color-text-tertiary)',
        'accent': 'var(--color-accent)',
        'accent-tan': 'var(--color-accent-tan)',
        'success': 'var(--color-success)',
        'warning': 'var(--color-warning)',
        'error': 'var(--color-error)',
        'amber': 'var(--color-amber)',
        'purple': 'var(--color-purple)'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      fontSize: {
        'micro': '12px',
        'body': '14px',
        'sub': '16px',
        'head': '20px',
        'page': '28px',
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0,0,0,0.4)',
      },
      borderRadius: {
        'card': '6px',
        'badge': '4px',
      },
      transitionDuration: {
        'fast': '150ms',
      },
      width: {
        'sidebar': '220px',
        'panel': '480px',
      },
      height: {
        'topbar': '56px',
      },
    },
  },
  plugins: [],
}
