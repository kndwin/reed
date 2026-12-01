import { watch } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { createServer, type ServerResponse } from "node:http"
import { basename, join, resolve } from "node:path"
import { loadState, runStateProcess, type State } from "../../platform/state/state.build.ts"
import { getDocsPages } from "./docs.pure.ts"

const isRelevant = (file: string) => /\.(ts|tsx)$/.test(file) && !file.includes("node_modules")

export const runDocsWrite = async (options: { readonly root: string; readonly out: string }) => {
  const state = await loadState(options.root)
  const pages = getDocsPages({ name: basename(state.root), rules: state.rules, live: false })
  const out = resolve(options.root, options.out)
  await mkdir(out, { recursive: true })
  await Promise.all(pages.map((page) => writeFile(join(out, page.path), page.html)))
  return { out, pages: pages.length }
}

export const runDocsServer = async (options: { readonly root: string; readonly port: number }) => {
  const clients = new Set<ServerResponse>()
  const watcher = watch(options.root, { recursive: true }, (_event, file) => {
    if (file !== null && isRelevant(file)) {
      for (const client of clients) {
        client.write("data: update\n\n")
      }
    }
  })
  const server = createServer((req, res) => {
    const url = req.url?.split("?")[0] ?? "/"
    if (url === "/__reed/events") {
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" })
      clients.add(res)
      req.on("close", () => clients.delete(res))
      return
    }
    const path = (url === "/" && "index.html") || url.slice(1).replace(/(\.html)?$/, ".html")
    runStateProcess(options.root)
      .then((json) => {
        const state: State = JSON.parse(json)
        const pages = getDocsPages({ name: basename(state.root), rules: state.rules, live: true })
        const page = pages.find((p) => p.path === path)
        res.writeHead((page && 200) || 404, { "content-type": "text/html; charset=utf-8" })
        res.end(page?.html ?? "Not found")
      })
      .catch((error: unknown) => {
        res.writeHead(500, { "content-type": "text/plain; charset=utf-8" })
        res.end(String(error))
      })
  })
  await new Promise<void>((done) => server.listen(options.port, done))
  return {
    url: `http://localhost:${options.port}/`,
    close: () => {
      watcher.close()
      for (const client of clients) {
        client.end()
      }
      return new Promise<void>((done) => server.close(() => done()))
    }
  }
}
