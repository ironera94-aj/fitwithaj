import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

function preloadMainFontPlugin() {
  return {
    name: 'preload-main-font',
    enforce: 'post',
    generateBundle(_, bundle) {
      const fontAsset = Object.keys(bundle).find(
        (key) => key.includes('inter-latin-wght-normal') && key.endsWith('.woff2')
      )
      const htmlAsset = bundle['index.html']
      if (!fontAsset || !htmlAsset || typeof htmlAsset.source !== 'string') return
      const href = `/fitwithaj/${fontAsset.replace(/^\/+/, '')}`
      htmlAsset.source = htmlAsset.source.replace(
        '</head>',
        `    <link rel="preload" as="font" type="font/woff2" href="${href}" crossorigin />\n  </head>`
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/fitwithaj/',
  plugins: [react(), tailwindcss(), preloadMainFontPlugin()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/html5-qrcode')) {
            return 'qr-scanner';
          }
          if (id.includes('node_modules/jspdf')) {
            return 'pdf';
          }
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) {
            return 'charts';
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'motion';
          }
          if (id.includes('node_modules/react-router')) {
            return 'router';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons';
          }
          if (id.includes('node_modules/react')) {
            return 'react-vendor';
          }
        },
      },
    },
  },
})
