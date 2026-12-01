import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { makePlugin } from "@weft/vite"
import { createServer, defineConfig, type Plugin, type ViteDevServer } from "vite"

const getMarkdownFiles = async (
  server: ViteDevServer
): Promise<ReadonlyArray<{ readonly path: string; readonly content: string }>> => {
  const markdown = await server.ssrLoadModule("/src/platform/markdown/markdown.pure.ts")
  const content = await server.ssrLoadModule("/src/platform/app/app.constant.ts")
  return markdown.getMarkdownFiles({ all: content.pages })
}

const getShellFiles = async (
  server: ViteDevServer,
  shell: string
): Promise<ReadonlyArray<{ readonly path: string; readonly content: string }>> => {
  const app = await server.ssrLoadModule("/src/platform/markdown/markdown.pure.ts")
  const content = await server.ssrLoadModule("/src/platform/app/app.constant.ts")
  return app.getShellFiles({ all: content.pages, shell })
}

const alias = { "@": fileURLToPath(new URL("./src", import.meta.url)) }

const getContentType = (path: string) =>
  (path.endsWith(".md") && "text/markdown; charset=utf-8") || "text/plain; charset=utf-8"

const makeMarkdownPlugin = (): Plugin => {
  const paths = { root: process.cwd(), outDir: "dist" }
  return {
    name: "reed-docs-markdown",
    configResolved: (config) => {
      paths.root = config.root
      paths.outDir = resolve(config.root, config.build.outDir)
    },
    configureServer: (server) => {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? "").split("?")[0] ?? ""
        if (!/\.(md|txt)$/.test(path)) {
          next()
          return
        }
        getMarkdownFiles(server).then((files) => {
          const file = files.find((entry) => entry.path === path)
          if (file === undefined) {
            next()
            return
          }
          res.setHeader("content-type", getContentType(path))
          res.end(file.content)
        }, next)
      })
    },
    closeBundle: {
      sequential: true,
      handler: async () => {
        const server = await createServer({
          root: paths.root,
          configFile: false,
          resolve: { alias },
          appType: "custom",
          logLevel: "warn",
          server: { middlewareMode: true, hmr: false, ws: false }
        })
        try {
          const shell = await readFile(join(paths.outDir, "index.html"), "utf8")
          const files = [...(await getMarkdownFiles(server)), ...(await getShellFiles(server, shell))]
          for (const file of files) {
            const target = join(paths.outDir, file.path)
            await mkdir(dirname(target), { recursive: true })
            await writeFile(target, file.content)
          }
        } finally {
          await server.close()
        }
      }
    }
  }
}

export default defineConfig({
  resolve: { alias },
  plugins: [makePlugin(), makeMarkdownPlugin()]
})
