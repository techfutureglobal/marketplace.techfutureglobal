/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#0f766e',
          'primary-hover': '#115e59',
          'primary-subtle': '#ccfbf1',
          'primary-subtle-dark': '#134e4a',
          accent: '#0369a1',
          'accent-hover': '#075985',
          'accent-subtle': '#e0f2fe',
          'accent-subtle-dark': '#0c4a6e',
          success: '#15803d',
          'success-hover': '#166534',
          'success-subtle': '#dcfce7',
          'success-subtle-dark': '#14532d',
          warning: '#b45309',
          'warning-hover': '#92400e',
          'warning-subtle': '#fef3c7',
          'warning-subtle-dark': '#78350f',
          danger: '#b91c1c',
          'danger-hover': '#991b1b',
          'danger-subtle': '#fee2e2',
          'danger-subtle-dark': '#7f1d1d',
          'bg-light': '#f8fafc',
          'card-light': '#ffffff',
          'card-muted-light': '#f1f5f9',
          'border-light': '#cbd5e1',
          'bg-dark': '#0b0f19',
          'card-dark': '#111827',
          'card-muted-dark': '#1f2937',
          'border-dark': '#374151',
          'text-primary-light': '#0f172a',
          'text-secondary-light': '#475569',
          'text-muted-light': '#94a3b8',
          'text-primary-dark': '#f9fafb',
          'text-secondary-dark': '#9ca3af',
          'text-muted-dark': '#6b7280'
        }
      },
      fontFamily: {
        sans: ['"Hind Siliguri"', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      maxWidth: {
        '7xl': '1472px', // 1472px (smoothly widens from default 1280px to gently reduce side whitespace on broad screens)
      }
    },
  },
  plugins: [],
}
