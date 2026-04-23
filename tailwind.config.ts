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
        // Brutalist tokens — role-based, CSS-var driven so dark mode swaps seamlessly.
        ink: {
          DEFAULT: 'rgb(var(--ink) / <alpha-value>)',
          2: 'rgb(var(--ink-2) / <alpha-value>)',
          3: 'rgb(var(--ink-3) / <alpha-value>)',
        },
        bone: {
          DEFAULT: 'rgb(var(--bone) / <alpha-value>)',
          2: 'rgb(var(--bone-2) / <alpha-value>)',
          3: 'rgb(var(--bone-3) / <alpha-value>)',
        },
        lime: {
          DEFAULT: 'rgb(var(--lime) / <alpha-value>)',
          2: 'rgb(var(--lime-2) / <alpha-value>)',
        },
        iron: 'rgb(var(--iron) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        surface: {
          DEFAULT: 'rgb(var(--surface) / <alpha-value>)',
          2: 'rgb(var(--surface-2) / <alpha-value>)',
        },
        fg: {
          DEFAULT: 'rgb(var(--fg) / <alpha-value>)',
          muted: 'rgb(var(--fg-muted) / <alpha-value>)',
        },
        brand: {
          DEFAULT: 'rgb(var(--brand) / <alpha-value>)',
          fg: 'rgb(var(--brand-fg) / <alpha-value>)',
        },

        // Legacy tokens — existing components still reference these. Kept as aliases
        // so unmigrated pages keep compiling during the rollout.
        paynes: 'rgb(var(--fg) / <alpha-value>)',
        verdigris: 'rgb(var(--accent) / <alpha-value>)',
        celeste: 'rgb(var(--surface-2) / <alpha-value>)',
        mint: 'rgb(var(--surface-2) / <alpha-value>)',
        powder: 'rgb(var(--surface) / <alpha-value>)',

        background: 'rgb(var(--background) / <alpha-value>)',
        foreground: 'rgb(var(--foreground) / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(var(--primary) / <alpha-value>)',
          hover: 'rgb(var(--primary-hover) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          hover: 'rgb(var(--accent-hover) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--muted) / <alpha-value>)',
          foreground: 'rgb(var(--muted-foreground) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        // Brutalist = sharp corners. Defaults drop to near-zero.
        lg: '4px',
        md: '2px',
        sm: '0px',
        DEFAULT: '2px',
      },
      boxShadow: {
        brutal: '4px 4px 0 0 rgb(var(--fg))',
        'brutal-lg': '8px 8px 0 0 rgb(var(--fg))',
      },
    },
  },
  plugins: [animate, typography],
} satisfies Config
