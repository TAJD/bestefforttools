import type { Config } from 'tailwindcss'
import animate from 'tailwindcss-animate'
import typography from '@tailwindcss/typography'

export default {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './viteapp/**/*.{js,ts,jsx,tsx,mdx}',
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
        'lime-dim': {
          DEFAULT: 'rgb(var(--lime-dim) / <alpha-value>)',
          2: 'rgb(var(--lime-dim-2) / <alpha-value>)',
        },
        iron: 'rgb(var(--iron) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        'danger-text': 'rgb(var(--danger-text) / <alpha-value>)',
        warning: 'rgb(var(--warning) / <alpha-value>)',
        'warning-text': 'rgb(var(--warning-text) / <alpha-value>)',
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

        // Shadcn compatibility aliases — use semantic tokens, not raw colors.
        background: 'rgb(var(--bg) / <alpha-value>)',
        foreground: 'rgb(var(--fg) / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(var(--brand) / <alpha-value>)',
          foreground: 'rgb(var(--brand-fg) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          foreground: 'rgb(var(--accent-fg) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'rgb(var(--surface-2) / <alpha-value>)',
          foreground: 'rgb(var(--fg-muted) / <alpha-value>)',
        },
      },
      fontFamily: {
        // CSS variables come from next/font in app/layout.tsx. Fallbacks
        // mimic the metrics of the loaded font so the swap is invisible.
        display: ['var(--font-display)', '"Bebas Neue"', 'Impact', 'sans-serif'],
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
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
