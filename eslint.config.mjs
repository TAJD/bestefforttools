import nextPlugin from '@next/eslint-plugin-next'
import tseslint from 'typescript-eslint'
import reactPlugin from 'eslint-plugin-react'
import reactHooksPlugin from 'eslint-plugin-react-hooks'
import unusedImports from 'eslint-plugin-unused-imports'

export default [
  {
    ignores: [
      '.next/**',
      '.open-next/**',
      '.wrangler/**',
      'node_modules/**',
      'out/**',
      '.contentlayer/**',
      'coverage/**',
      'public/timer.js',
      '.claude/worktrees/**',
      '.worktrees/**',
      'dist/**',
      '.vite-ssr/**',
    ],
  },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      '@next/next': nextPlugin,
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
      'unused-imports': unusedImports,
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      ...reactPlugin.configs.recommended.rules,
      ...reactHooksPlugin.configs.recommended.rules,
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        { vars: 'all', varsIgnorePattern: '^_', args: 'after-used', argsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    files: ['viteapp/mdxPosts.ts', 'viteapp/pages/BlogPost.tsx'],
    rules: {
      'react-hooks/static-components': 'off',
    },
  },
  {
    files: ['components/Image.tsx', 'viteapp/**/*.{ts,tsx}'],
    rules: {
      '@next/next/no-img-element': 'off',
    },
  },
  {
    files: ['components/**/*.{ts,tsx}', 'app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'JSXAttribute[name.name="className"] Literal[value=/\\b(?:bg|text|border|ring|fill|stroke)-(?:gray|red|amber|slate|zinc|neutral|stone)-\\d+\\b/]',
          message:
            'Raw Tailwind palette color in className — use a semantic design token instead (ink/bone/fg/surface/danger/warning/etc, see app/globals.css).',
        },
        {
          selector:
            'JSXAttribute[name.name="className"] TemplateElement[value.raw=/\\b(?:bg|text|border|ring|fill|stroke)-(?:gray|red|amber|slate|zinc|neutral|stone)-\\d+\\b/]',
          message:
            'Raw Tailwind palette color in className — use a semantic design token instead (ink/bone/fg/surface/danger/warning/etc, see app/globals.css).',
        },
      ],
    },
  },
]
