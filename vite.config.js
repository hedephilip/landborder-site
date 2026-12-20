import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from a GitHub project page (https://hedephilip.github.io/landborder-site/),
// so every emitted asset URL needs that prefix. The user site
// hedephilip.github.io is already occupied by another project and must not be
// overwritten.
export default defineConfig({
  plugins: [react()],
  base: '/landborder-site/',
  server: {
    host: '127.0.0.1',
  },
});
