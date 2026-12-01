import { rulePages } from "../../feature/catalog/catalog.constant.ts"
import { guidePages } from "../../feature/guide/guide.constant.ts"
import { referencePages } from "../../feature/reference/reference.constant.ts"
import type { Page } from "../content/content.schema.ts"

export const pages: ReadonlyArray<Page> = [...guidePages, ...rulePages, ...referencePages]

export const repoUrl = "https://github.com/kndwin/reed"
export const siteUrl = "https://reed.kndwin.dev"
