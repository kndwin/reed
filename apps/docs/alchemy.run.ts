import * as Alchemy from "alchemy"
import * as Cloudflare from "@alchemy.run/cloudflare"
import * as Effect from "effect/Effect"

export default Alchemy.Stack(
  "reed-docs",
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* () {
    const site = yield* Cloudflare.Website.StaticSite("Docs", {
      name: "reed-docs",
      command: "pnpm run build",
      outdir: "dist",
      domain: "reed.kndwin.dev",
      assets: { notFoundHandling: "single-page-application" },
      memo: {
        include: ["**/*", "../../packages/*/src/**", "../../packages/*/registry/**", "../../+reed/**"],
        lockfile: true
      }
    })
    return { url: site.url }
  })
)
