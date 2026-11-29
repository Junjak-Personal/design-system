import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite-plus'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    assetsDir: '',
    lib: { entry: { index: 'src/library.ts', nivoca: 'src/nivoca.ts' }, formats: ['es'], fileName: (_format, entry) => entry + '.js', cssFileName: 'styles' },
    rolldownOptions: {
      external: [/^react(?:\/|$)/, /^react-dom(?:\/|$)/, '@iconify/react', '@radix-ui/react-slot', 'clsx', 'tailwind-merge', 'class-variance-authority'],
    },
  },
})
