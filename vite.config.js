import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  build: {
    lib: {
      entry: 'src/rdf-entity.js',
      formats: ['es']
    },
    rolldownOptions: {
      external: /^lit-element/
    },
    target: ['es2020']
  }
})
