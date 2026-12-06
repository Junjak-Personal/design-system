import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite-plus'
import { playwright } from 'vite-plus/test/browser-playwright'
import { egoTestBrowser } from './scripts/ego-test-browser'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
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
        optimizeDeps: { exclude: ['@iconify-icons/material-symbols'], include: ['react-dom/client', 'echarts'] },
        test: {
          name: 'browser',
          fileParallelism: false,
          api: { port: 0 },
          include: ['src/**/*.browser.test.{ts,tsx}'],
          browser: { enabled: true, headless: mode !== 'ego', provider: mode === 'ego' ? egoTestBrowser() : playwright(), instances: [{ browser: 'chromium' }] },
        },
      },
    ],
  },
  build: {
    assetsDir: '',
    lib: { entry: { index: 'src/library.ts', nivoca: 'src/nivoca.ts', charts: 'src/charts.tsx', maps: 'src/maps.tsx', mapbox: 'src/mapbox.tsx' }, formats: ['es'], fileName: (_format, entry) => entry + '.js', cssFileName: 'styles' },
    rolldownOptions: {
      external: ['mapbox-gl', 'leaflet', /^react(?:\/|$)/, /^react-dom(?:\/|$)/, /^echarts(?:\/|$)/, /^@visactor\/vtable(?:\/|$)/, '@iconify/react', '@radix-ui/react-slot', '@radix-ui/react-tooltip', 'clsx', 'tailwind-merge', 'class-variance-authority'],
    },
  },
}))
