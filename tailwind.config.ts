import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Inter"',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
        mono: [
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
        apple: {
          canvas: '#F5F5F7',
          surface: '#FFFFFF',
          darkCanvas: '#000000',
          darkSurface: '#1D1D1F',
          darkElevated: '#2C2C2E',
          ink: '#1D1D1F',
          inkSecondary: '#6E6E73',
          inkTertiary: '#86868B',
          darkInk: '#F5F5F7',
          darkInkSecondary: '#A1A1A6',
          blue: '#0071E3',
          blueDark: '#2997FF',
        },
      },
      borderRadius: {
        bento: '1.5rem',
        sheet: '1.75rem',
      },
      boxShadow: {
        'apple-card':
          '0 1px 2px rgba(0, 0, 0, 0.03), 0 8px 24px -8px rgba(0, 0, 0, 0.06)',
        'apple-card-hover':
          '0 4px 12px rgba(0, 0, 0, 0.05), 0 20px 40px -12px rgba(0, 0, 0, 0.12)',
        'apple-dark-card':
          '0 1px 0 rgba(255, 255, 255, 0.06) inset, 0 12px 32px -12px rgba(0, 0, 0, 0.65)',
        'apple-sheet':
          '0 24px 80px -12px rgba(0, 0, 0, 0.28), 0 4px 16px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
