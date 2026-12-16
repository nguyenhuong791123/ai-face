import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    // Deploy Demo の外部公開 URL (cloudflared) からのアクセスを許可する
    allowedHosts: ['.trycloudflare.com'],
    proxy: {
      '/api': {
        // Docker では backend サービスへ転送する (docker-compose.yml の API_PROXY_TARGET)
        target: process.env.API_PROXY_TARGET || 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});