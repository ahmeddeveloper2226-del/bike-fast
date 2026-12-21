import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

/**
 * Public base path.
 * - GitHub Pages project site: "/<repo-name>/" (set automatically by the deploy workflow)
 * - Custom domain / local dev: "/"
 */
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'static-hosting-support',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) return;
        const distDir = path.resolve(import.meta.dirname, 'dist');
        if (!fs.existsSync(distDir)) return;

        // Images referenced as "/src/assets/..." (also stored in Firestore) must exist in the build.
        const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
        if (fs.existsSync(srcAssets)) {
          fs.cpSync(srcAssets, path.resolve(distDir, 'src/assets'), { recursive: true, force: true });
        }

        // GitHub Pages serves 404.html for unknown paths, so "<site>/admin" loads the app,
        // which then shows the admin panel from the URL path.
        fs.copyFileSync(path.resolve(distDir, 'index.html'), path.resolve(distDir, '404.html'));

        // Serve files as-is (no Jekyll processing on GitHub Pages).
        fs.writeFileSync(path.resolve(distDir, '.nojekyll'), '');
      },
    },
  ],
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) return 'firebase';
          if (id.includes('node_modules/react')) return 'react';
          return undefined;
        },
      },
    },
  },
});
