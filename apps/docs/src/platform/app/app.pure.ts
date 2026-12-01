import { Match } from "effect"
import { mapPageToMarkdown } from "../content/content.pure.map.ts"
import type { Area, Page } from "../content/content.schema.ts"
import { pages, siteUrl } from "./app.constant.ts"
import { AppRoute } from "./app.route.ts"
import type { Mode } from "./app-search.schema.ts"

const getAreaPage = (area: Area, id: string): Page | undefined =>
  pages.find((page) => page.area === area && page.id === id)

export const getRoutePage = ({ route }: { readonly route: AppRoute }): Page | undefined =>
  AppRoute.match(route, {
    Home: () => pages[0],
    Guide: ({ params }) => getAreaPage("Guide", params.id),
    Rule: ({ params }) => getAreaPage("Rules", params.id),
    Reference: ({ params }) => getAreaPage("Reference", params.id),
    NotFound: () => undefined
  })

export const getPageRoute = ({ page, mode }: { readonly page: Page; readonly mode: Mode }): AppRoute => {
  const search = { mode }
  const params = { id: page.id }
  return Match.value(page.area).pipe(
    Match.when("Guide", () =>
      Match.value(page === pages[0]).pipe(
        Match.when(true, () => AppRoute.Home({ search })),
        Match.orElse(() => AppRoute.Guide({ params, search }))
      )
    ),
    Match.when("Rules", () => AppRoute.Rule({ params, search })),
    Match.when("Reference", () => AppRoute.Reference({ params, search })),
    Match.exhaustive
  )
}

export const getMarkdownPath = ({ page }: { readonly page: Page }): string =>
  Match.value(AppRoute.printPath(getPageRoute({ page, mode: "light" }))).pipe(
    Match.when("/", () => "/index.md"),
    Match.orElse((path) => `${path}.md`)
  )

export const getPageMarkdown = ({ route }: { readonly route: AppRoute }): string | undefined =>
  Match.value(getRoutePage({ route })).pipe(
    Match.when(undefined, () => undefined),
    Match.orElse((page) => mapPageToMarkdown({ page }))
  )

export const getLlmsIndex = ({ all }: { readonly all: ReadonlyArray<Page> }): string =>
  [
    "# Reed",
    "> Conventions as code: a convention is one *.rule.ts file in a +reed/ folder that describes itself, declares the file kinds it introduces, and lists the lints that enforce it. The same object drives oxlint, ast-grep, Vitest and a dev-server explorer.",
    `Every page is also Markdown: add .md to its address. The whole site in one file: ${siteUrl}/llms-full.txt`,
    ...[...new Set(all.map((page) => `${page.area} · ${page.section}`))].map((group) =>
      [
        `## ${group}`,
        ...all
          .filter((page) => `${page.area} · ${page.section}` === group)
          .map((page) => `- [${page.title}](${siteUrl}${getMarkdownPath({ page })}): ${page.lead}`)
      ].join("\n")
    )
  ].join("\n\n") + "\n"

export const getLlmsFull = ({ all }: { readonly all: ReadonlyArray<Page> }): string =>
  all.map((page) => mapPageToMarkdown({ page })).join("\n---\n\n")

export const getMarkdownFiles = ({
  all
}: {
  readonly all: ReadonlyArray<Page>
}): ReadonlyArray<{ readonly path: string; readonly content: string }> => [
  { path: "/llms.txt", content: getLlmsIndex({ all }) },
  { path: "/llms-full.txt", content: getLlmsFull({ all }) },
  ...all.map((page) => ({ path: getMarkdownPath({ page }), content: mapPageToMarkdown({ page }) }))
]
