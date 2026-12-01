import { spawn } from "node:child_process"
import type { IncomingMessage, ServerResponse } from "node:http"
import { join } from "node:path"
import type { Plugin, ViteDevServer } from "vite"

export interface Options {
  readonly root?: string
  readonly base?: string
}

export const packageDir = join(import.meta.dirname, "..", "..", "..")
const binPath = join(packageDir, "bin", "reed.ts")
const clientPath = join(import.meta.dirname, "dev.client.ts")

const getState = (cwd: string): Promise<string> =>
  new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [binPath, "state"], { cwd })
    let out = ""
    let err = ""
    child.stdout.on("data", (d) => (out += d))
    child.stderr.on("data", (d) => (err += d))
    child.on("close", (code) => {
      if (code === 0) {
        resolve(out)
      } else {
        reject(new Error(err || `reed state exited with ${code}`))
      }
    })
  })

const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke-width="3.2" stroke-linecap="round"><path d="M12 4.5V27.5M20 4.5V27.5" stroke="#a1a1aa"/><rect x="5" y="10.5" width="22" height="11" rx="3.5" stroke="#18181b"/></svg>`

const getHtml = (base: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>reed</title>
    <link rel="icon" href="data:image/svg+xml,${encodeURIComponent(logo)}" />
  </head>
  <body>
    <div id="app" data-base="${base}"></div>
    <script type="module" src="/@fs${clientPath}"></script>
  </body>
</html>`

const isRelevant = (file: string) => /\.(ts|tsx)$/.test(file) && !file.includes("/node_modules/")

export const make = (options: Options = {}): Plugin => {
  const base = options.base ?? "/__rule/"
  return {
    name: "reed-dev",
    configureServer: (server: ViteDevServer) => {
      const root = options.root ?? server.config.root
      server.watcher.add(root)
      server.watcher.on("all", (_event, file) => {
        if (isRelevant(file)) {
          server.ws.send({ type: "custom", event: "rule:update", data: { file } })
        }
      })
      server.middlewares.use((req, res, next) => {
        void handle(req, res, next).catch(next)
      })
      const handle = async (req: IncomingMessage, res: ServerResponse, next: (error?: unknown) => void) => {
        const url = req.url?.split("?")[0] ?? ""
        if (url === `${base}api/state`) {
          try {
            const state = await getState(root)
            res.setHeader("content-type", "application/json")
            res.end(state)
          } catch (error) {
            res.statusCode = 500
            res.setHeader("content-type", "application/json")
            res.end(JSON.stringify({ error: String(error) }))
          }
          return
        }
        if (url === base || url === base.replace(/\/$/, "")) {
          const html = await server.transformIndexHtml(url, getHtml(base))
          res.setHeader("content-type", "text/html")
          res.end(html)
          return
        }
        next()
      }
    }
  }
}
