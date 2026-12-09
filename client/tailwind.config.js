/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      jonquil: '#EAC800',
      arylide: '#EAD465',
      vanilla: '#F5EAB9',
      olive: '#7E8407',
      moss: '#254E06',
      paper: '#FBF6DF',
      ink: '#1A3804',
      clay: '#A8512B',
    },
    fontFamily: {
      display: ['"Bricolage Grotesque Variable"', '"Bricolage Grotesque"', 'sans-serif'],
      sans: ['"Instrument Sans Variable"', '"Instrument Sans"', 'sans-serif'],
      mono: ['"DM Mono"', 'monospace'],
    },
    borderRadius: {
      none: '0px',
      sm: '4px',
      DEFAULT: '4px',
      pill: '999px',
    },
    extend: {
      boxShadow: {
        hard: '6px 6px 0px #254E06',
        'hard-sm': '4px 4px 0px #254E06',
      },
    },
  },
  plugins: [],
};

