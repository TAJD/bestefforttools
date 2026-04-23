import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'
import typography from '@tailwindcss/typography'

export default {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        paynes: '#5d737e', // Paynes Gray
        verdigris: '#64b6ac', // Verdigris
        celeste: '#c0fdfb', // Celeste
        mint: '#daffef', // Mint Green
        powder: '#fcfffd', // Baby Powder
        background: '#fcfffd', // Baby Powder as main background
        foreground: '#5d737e', // Paynes Gray as main text
        primary: {
          DEFAULT: '#64b6ac', // Verdigris as primary
          hover: '#52a198', // Darker verdigris for hover
        },
        accent: {
          DEFAULT: '#c0fdfb', // Celeste as accent
          hover: '#9cecea', // Darker celeste for hover
        },
        muted: {
          DEFAULT: '#daffef', // Mint Green for muted backgrounds
          foreground: '#5d737e', // Paynes Gray for muted text
        },
      },
      borderRadius: {
        lg: '1rem',
        md: '0.75rem',
        sm: '0.5rem',
        DEFAULT: '0.5rem',
      },
    },
  },
  plugins: [animate, typography],
} satisfies Config
