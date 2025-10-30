import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "localhost",
    port: 8080,
    allowedHosts: [
      "localhost",
      "127.0.0.1",
      "benignantly-suppressive-elli.ngrok-free.dev",
      "cuddly-chicken-stare.loca.lt",
      ".loca.lt", // Allow all localtunnel subdomains
      ".ngrok-free.app", // Allow all ngrok free app domains
      ".ngrok.io" // Allow all ngrok domains
    ],
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'react-core': ['react', 'react-dom', 'react-router-dom'],
          'ui-libs': [
            '@radix-ui/react-dialog',
            '@radix-ui/react-dropdown-menu',
            '@radix-ui/react-tabs',
            '@radix-ui/react-tooltip',
            '@radix-ui/react-accordion',
            'next-themes'
          ],
          'form-libs': [
            'react-hook-form',
            '@hookform/resolvers',
            'zod'
          ],
          'utils': [
            'axios',
            '@tanstack/react-query',
            'date-fns',
            'clsx',
            'class-variance-authority'
          ]
        }
      }
    },
    target: 'es2015',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    chunkSizeWarningLimit: 1000
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom']
  }
}));
