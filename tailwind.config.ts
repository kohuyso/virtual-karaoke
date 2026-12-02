import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          pink: '#FF007F',
          purple: '#8A2BE2',
          cyan: '#00F0FF',
          gold: '#FFD700',
        },
      },
    },
  },
  plugins: [],
};

export default config;

