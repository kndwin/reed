import { rulePages } from "../../feature/catalog/catalog.constant.ts"
import { guidePages } from "../../feature/guide/guide.constant.ts"
import type { Page } from "../content/content.schema.ts"

export const pages: ReadonlyArray<Page> = [...guidePages, ...rulePages]

export const repoUrl = "https://github.com/kndwin/rule"
