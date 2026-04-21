import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api-encr': {
        target: 'https://encr-decr.iserveu.online',
        changeOrigin: true,
        headers: {
          'User-Agent': 'PostmanRuntime/7.41.1'
        },
        rewrite: (path) => path.replace(/^\/api-encr/, ''),
      },
      '/api-services': {
        target: 'https://services-encr.iserveu.online',
        changeOrigin: true,
        headers: {
          'User-Agent': 'PostmanRuntime/7.41.1'
        },
        rewrite: (path) => path.replace(/^\/api-services/, ''),
      },
      '/api-util': {
        target: 'https://services.iserveu.online',
        changeOrigin: true,
        headers: {
          'User-Agent': 'PostmanRuntime/7.41.1'
        },
        rewrite: (path) => path.replace(/^\/api-util/, ''),
      },
      '/api-bank': {
        target: 'https://bankpratinidhi.nsdlbank.co.in',
        changeOrigin: true,
        headers: {
          'User-Agent': 'PostmanRuntime/7.41.1'
        },
        rewrite: (path) => path.replace(/^\/api-bank/, ''),
      },
      '/api-checker': {
        target: 'https://apidev-sdk.iserveu.online/NSDL',
        changeOrigin: true,
        headers: {
          'User-Agent': 'PostmanRuntime/7.41.1'
        },
        rewrite: (path) => path.replace(/^\/api-checker/, ''),
      },
      '/api-maker': {
        target: 'https://apidev.iserveu.online/NSDL',
        changeOrigin: true,
        headers: {
          'User-Agent': 'PostmanRuntime/7.41.1'
        },
        rewrite: (path) => path.replace(/^\/api-maker/, ''),
      }
    }
  }
})
