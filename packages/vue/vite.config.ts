import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { dependencies, peerDependencies } from './package.json'

const external = Object.keys({ ...dependencies, ...peerDependencies })
  .filter(name => name !== '@iconify-icons/material-symbols')

export default defineConfig({
  base: './',
  plugins: [vue(), tailwindcss()],
  build: {
    assetsDir: '',
    lib: {
      entry: {
        index: 'src/library.ts', nivoca: 'src/nivoca.ts', maps: 'src/maps.ts',
        charts: 'src/charts.ts', mapbox: 'src/mapbox.ts',
      },
      formats: ['es'],
      fileName: (_format, entry) => entry + '.js',
      cssFileName: 'styles',
    },
    rolldownOptions: { external: id => external.some(name => id === name || id.startsWith(name + '/')) },
  },
})
