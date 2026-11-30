/// <reference types="vitest/config" />
import { defineConfig, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

const APP_URL = 'https://portfolio.desakedungpari.com'

const backendProxy: ProxyOptions = {
  target: APP_URL,
  changeOrigin: true,
  secure: true,
  cookieDomainRewrite: '',
  configure: (proxy) => {
    proxy.on('proxyRes', (proxyRes) => {
      // Strip Secure attribute in local HTTP dev so localhost:3000 stores XSRF-TOKEN & session cookies.
      const setCookie = proxyRes.headers['set-cookie']
      if (Array.isArray(setCookie)) {
        proxyRes.headers['set-cookie'] = setCookie.map((cookie) =>
          cookie
            .replace(/;\s*Secure/gi, '')
            .replace(/;\s*SameSite=None/gi, '; SameSite=Lax')
        )
      }
    })
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': backendProxy,
      '/sanctum': backendProxy,
      '/storage': backendProxy,
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
})
