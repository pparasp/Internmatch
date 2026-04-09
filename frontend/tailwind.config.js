/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        surface: {
          900: '#0a0a0f',
          800: '#0f0f1a',
          700: '#13131f',
          600: '#1a1a2e',
          500: '#22223b',
          400: '#2d2d4e',
          300: '#3d3d6b',
        },
        accent: {
          blue:   '#3b82f6',
          cyan:   '#06b6d4',
          purple: '#7c3aed',
          pink:   '#ec4899',
          green:  '#10b981',
          amber:  '#f59e0b',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        display: ['"Syne"', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'mesh-gradient': 'radial-gradient(at 40% 20%, hsla(270,80%,30%,0.3) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(220,80%,40%,0.3) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(280,70%,20%,0.3) 0px, transparent 50%)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          from: { boxShadow: '0 0 20px rgba(124,58,237,0.3)' },
          to: { boxShadow: '0 0 40px rgba(124,58,237,0.6), 0 0 80px rgba(59,130,246,0.2)' },
        },
      },
      boxShadow: {
        'glow-sm': '0 0 15px rgba(124,58,237,0.3)',
        'glow-md': '0 0 30px rgba(124,58,237,0.4)',
        'glow-lg': '0 0 60px rgba(124,58,237,0.5)',
      },
    },
  },
  plugins: [],
};
