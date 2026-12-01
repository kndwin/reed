import { rulePages } from "../../feature/catalog/catalog.constant.ts"
import { guidePages } from "../../feature/guide/guide.constant.ts"
import { referencePages } from "../../feature/reference/reference.constant.ts"
import type { Page } from "../content/content.schema.ts"

export const pages: ReadonlyArray<Page> = [...guidePages, ...rulePages, ...referencePages]

export const repoUrl = "https://github.com/kndwin/reed"
export const siteUrl = "https://reed.kndwin.dev"

export const siteTitle = "reed · conventions as code"

export const siteDescription =
  "Conventions as code: +reed/ folders whose rules lint and test themselves, and run through oxlint, ast-grep, Vitest and a dev-server explorer."

export const relatedSites = [
  { name: "weft", href: "https://weft.kndwin.dev" },
  { name: "warp", href: "https://warp.kndwin.dev" }
]
