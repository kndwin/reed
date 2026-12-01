import { defineConfig } from "vite"

const api = process.env["TODO_API_URL"] ?? "http://127.0.0.1:3000"

export default defineConfig({
  server: { proxy: { "/api": { target: api, rewrite: (path) => path.replace(/^\/api/, "") } } }
})
