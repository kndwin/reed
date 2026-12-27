import { rulePages } from "../../feature/catalog/catalog.constant.ts"
import { examplePages } from "../../feature/examples/examples.constant.ts"
import { guidePages } from "../../feature/guide/guide.constant.ts"
import { referencePages } from "../../feature/reference/reference.constant.ts"
import type { Page } from "../content/content.schema.ts"

export const pages: ReadonlyArray<Page> = [...guidePages, ...examplePages, ...rulePages, ...referencePages]

export const repoUrl = "https://github.com/kndwin/reed"
export const siteUrl = "https://reed.kndwin.dev"

export const siteTitle = "reed · conventions as code"

export const siteDescription =
  "Conventions as code: +reed/ folders whose rules lint and test themselves, and run through oxlint, ast-grep, Vitest and a dev-server explorer."

export const relatedSites = [
  { name: "weft", href: "https://weft.kndwin.dev" },
  { name: "warp", href: "https://warp.kndwin.dev" },
  { name: "will", href: "https://will.kndwin.dev" },
  { name: "plan", href: "https://plan.kndwin.dev" }
]

export const notFoundTitle = "Not found · reed"

export const notFoundDescription = "There's no page at this address."

export const redirects: ReadonlyArray<{ readonly from: string; readonly to: string }> = [
  { from: "/guide/overview", to: "/" },
  { from: "/guide/introduction", to: "/" }
]
