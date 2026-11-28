import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // 代理配置
    proxy: {
      "/baidu-api": {
        // 目标服务域名
        target: "https://aip.baidubce.com/",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/baidu-api/, "")
      }
    }
  }
})
