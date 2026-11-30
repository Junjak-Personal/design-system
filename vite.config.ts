import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite-plus'
import { preview } from 'vite-plus/test/browser-preview'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'unit', include: ['src/**/*.test.{ts,tsx}'], exclude: ['**/*.browser.test.{ts,tsx}'] },
      },
      {
        extends: true,
        optimizeDeps: { exclude: ['@iconify-icons/material-symbols'], include: ['react-dom/client'] },
        test: {
          name: 'browser',
          include: ['src/**/*.browser.test.{ts,tsx}'],
          browser: { enabled: true, headless: false, provider: preview(), instances: [{ browser: 'chromium' }] },
        },
      },
    ],
  },
  build: {
    assetsDir: '',
    lib: { entry: { index: 'src/library.ts', nivoca: 'src/nivoca.ts' }, formats: ['es'], fileName: (_format, entry) => entry + '.js', cssFileName: 'styles' },
    rolldownOptions: {
      external: [/^react(?:\/|$)/, /^react-dom(?:\/|$)/, /^@visactor\/vtable(?:\/|$)/, '@iconify/react', '@radix-ui/react-slot', '@radix-ui/react-tooltip', 'clsx', 'tailwind-merge', 'class-variance-authority'],
    },
  },
})
