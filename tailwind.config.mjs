import { type Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        border: '#2B2745',
        raised: '#1C1832',
        accent: {
          DEFAULT: '#9565E8',
          bright: '#A77AF5',
          deep: '#7651C9',
        },
        base: '#0A0815',
        surface: '#131024',
        'surface-raised': '#1C1832',
        text: {
          DEFAULT: '#F2EFFA',
          secondary: '#B9B2CB',
          muted: '#827B96',
        },
        amethystDark: '#0A0815',
        amethystLight: '#1A1436',
        amethystSystem: '#0e0a1f',
      },
      animation: {
        twinkle: 'twinkle 6s ease-in-out infinite',
        'twinkle-slow': 'twinkle 9s ease-in-out -3s infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
