import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  build: {
    // Self-contained bundle (dependencies included), usable directly in a browser
    lib: {
      entry: 'src/rdf-entity.ts',
      formats: ['es'],
      fileName: 'rdf-entity-webcomponent'
    },
    target: ['es2022']
  }
})
