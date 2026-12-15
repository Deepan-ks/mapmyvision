/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lightbox: '#E8ECEF',
        print: '#FFFFFF',
        ink: '#0E1630',
        slate: '#59647A',
        mist: '#CBD3DE',
        cobalt: { DEFAULT: '#2433F0', deep: '#1A27C4', wash: '#E4E7FF' },
        marigold: '#FFC233',
        danger: '#B3261E',
        ok: '#17714A',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: { control: '14px', sheet: '24px', print: '6px' },
      boxShadow: {
        print: '0 1px 0 rgba(14,22,48,.06), 0 10px 30px -12px rgba(14,22,48,.28)',
        dock: '0 -1px 0 rgba(14,22,48,.08)',
      },
    },
  },
  plugins: [],
}
