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
          darkSurface: '#151517',
          darkElevated: '#222225',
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
        bento: '1.625rem',
        sheet: '1.75rem',
      },
      boxShadow: {
        'apple-card':
          '0 1px 2px rgba(0, 0, 0, 0.03), 0 10px 28px -10px rgba(0, 0, 0, 0.06)',
        'apple-card-hover':
          '0 4px 14px rgba(0, 0, 0, 0.05), 0 22px 44px -14px rgba(0, 0, 0, 0.11)',
        'apple-dark-card':
          '0 1px 0 rgba(255, 255, 255, 0.06) inset, 0 16px 36px -14px rgba(0, 0, 0, 0.78)',
        'apple-sheet':
          '0 28px 90px -14px rgba(0, 0, 0, 0.3), 0 6px 20px rgba(0, 0, 0, 0.09)',
      },
    },
  },
  plugins: [],
};

export default config;
