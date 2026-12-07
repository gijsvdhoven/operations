import { defineConfig } from 'vite';

// Relatieve paden, zodat de build ook werkt vanuit een submap of als artifact.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    target: 'es2020',
  },
});
