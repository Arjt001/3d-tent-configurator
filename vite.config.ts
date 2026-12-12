import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  server: {
    host: '0.0.0.0',
    port: 5173,
  },

  build: {
    target: 'es2022',
    sourcemap: true,

    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-vendor',
              test: /node_modules[\\/](?:three|three-stdlib|@react-three[\\/](?:fiber|drei))(?:[\\/]|$)/,
              priority: 30,
            },
            {
              name: 'pdf-vendor',
              test: /node_modules[\\/](?:jspdf|html2canvas|dompurify|canvg)(?:[\\/]|$)/,
              priority: 25,
            },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](?:react|react-dom|scheduler)(?:[\\/]|$)/,
              priority: 20,
            },
            {
              name: 'icons-vendor',
              test: /node_modules[\\/]lucide-react(?:[\\/]|$)/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
