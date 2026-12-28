import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        // Keep rarely changing dependencies out of the app chunk, so returning
        // visitors can reuse them after an app update.
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-dom/client', 'react-router-dom'],
          icons: ['lucide-react'],
        },
      },
    },
  },
  plugins: [
    react(),
    {
      name: 'hema-offline-assets',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        const files = ['/index.html', '/manifest.json', '/hema-logo.png', '/hema-logo.svg', '/offline.html']
        for (const name of Object.keys(bundle)) {
          if (name.startsWith('assets/')) files.push('/' + name)
        }
        // Chunk names are content-hashed by Vite. Include the unversioned files too.
        const hash = createHash('sha256').update(JSON.stringify(files))
        hash.update(bundle['index.html'].source)
        for (const file of files) {
          if (!bundle[file.slice(1)]) hash.update(readFileSync(new URL('./public' + file, import.meta.url)))
        }
        const version = hash.digest('hex').slice(0, 16)
        this.emitFile({
          type: 'asset',
          fileName: 'offline-assets.js',
          source: `self.hemaShell = ${JSON.stringify({ files, version })}`,
        })
      },
    },
  ],
})
