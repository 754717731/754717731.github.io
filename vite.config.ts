import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base path ('./') so static builds work seamlessly on:
// - https://flyingcx.github.io/ (root user site)
// - https://flyingcx.github.io/<repo>/ (project subpath)
// - Cloudflare Pages (*.pages.dev), Vercel (*.vercel.app), or local preview
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          motion: ['framer-motion'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});
