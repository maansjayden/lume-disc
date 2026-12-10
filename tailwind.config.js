/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          '"SF Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      colors: {
        obsidian: {
          950: '#050506',
          900: '#0A0A0C',
          850: '#101013',
          800: '#16161B',
          750: '#1D1D23',
          700: '#272730',
          600: '#373742',
        },
      },
      boxShadow: {
        subtle:
          '0 1px 0 0 rgba(255,255,255,0.06) inset, 0 24px 48px -20px rgba(0,0,0,0.85)',
        glass:
          '0 1px 0 0 rgba(255,255,255,0.08) inset, 0 0 0 1px rgba(255,255,255,0.04), 0 28px 60px -24px rgba(0,0,0,0.9)',
        glow: '0 0 40px -12px rgba(255, 255, 255, 0.16)',
        alert:
          '0 0 0 1px rgba(239, 68, 68, 0.65), 0 24px 56px -14px rgba(239, 68, 68, 0.42)',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-44px)', opacity: '0.2' },
          '50%': { transform: 'translateY(44px)', opacity: '1' },
          '100%': { transform: 'translateY(-44px)', opacity: '0.2' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        scanline: 'scanline 2.4s ease-in-out infinite',
        'fade-up': 'fadeUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
    },
  },
  plugins: [],
};
