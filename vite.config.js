import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: 'src/index.js',
      name: 'QuasarSchemaForm',
      formats: ['es', 'umd'],
      fileName: (format) => `quasar-schema-form.${format}.js`,
    },
    rollupOptions: {
      external: ['vue', 'quasar'],
      output: {
        globals: { vue: 'Vue', quasar: 'Quasar' },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    css: false,
  },
})
