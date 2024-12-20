import type { Config } from 'tailwindcss'

export default {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        // primary: {
        //   DEFAULT: 'hsl(var(--primary))',
        //   foreground: 'hsl(var(--primary-foreground))'
        // },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        // accent: {
        //   DEFAULT: 'hsl(var(--accent))',
        //   foreground: 'hsl(var(--accent-foreground))'
        // },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        // Light mode
        background: {
          DEFAULT: '#ffffff',
          secondary: '#f5f7fa',
        },
        primary: {
          DEFAULT: '#2563eb', // Energetic blue
          hover: '#1d4ed8',
          light: '#dbeafe',
        },
        accent: {
          DEFAULT: '#16a34a', // Success green
          hover: '#15803d',
          light: '#dcfce7',
        },
        // Dark mode
        dark: {
          background: {
            DEFAULT: '#0f172a', // Deep navy
            secondary: '#1e293b',
          },
          primary: {
            DEFAULT: '#3b82f6',
            hover: '#2563eb',
            light: '#1e40af',
          },
          accent: {
            DEFAULT: '#22c55e',
            hover: '#16a34a',
            light: '#166534',
          },
          text: {
            background: '#0f172a', // Deep navy for text-dark-background
          },
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config
