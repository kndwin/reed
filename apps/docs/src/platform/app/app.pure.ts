import { Match } from "effect"
import { mapPageToMarkdown } from "../content/content.pure.map.ts"
import type { Area, Page } from "../content/content.schema.ts"
import {
  notFoundDescription,
  notFoundTitle,
  pages,
  redirects,
  siteDescription,
  siteTitle,
  siteUrl
} from "./app.constant.ts"
import { AppRoute } from "./app.route.ts"
import type { AppSearch, Mode } from "./app-search.schema.ts"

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

export const getMode = ({ chosen, system }: { readonly chosen: Mode | undefined; readonly system: Mode }): Mode =>
  chosen ?? system

export const getOtherMode = ({ mode }: { readonly mode: Mode }): Mode =>
  Match.value(mode).pipe(
    Match.when("light", () => "dark" as const),
    Match.orElse(() => "light" as const)
  )

export const getPageRoute = ({ page, search }: { readonly page: Page; readonly search: AppSearch }): AppRoute => {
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

export const getPagePath = ({ page }: { readonly page: Page }): string =>
  AppRoute.printPath(getPageRoute({ page, search: {} }))

export const getMarkdownPath = ({ page }: { readonly page: Page }): string =>
  Match.value(getPagePath({ page })).pipe(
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

export const getPageTitle = ({ page }: { readonly page: Page }): string =>
  Match.value(page === pages[0]).pipe(
    Match.when(true, () => siteTitle),
    Match.orElse(() => `${page.title} · reed`)
  )

const getAttribute = (text: string) =>
  text
    .replaceAll("`", "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")

export const getPageShell = ({ page, shell }: { readonly page: Page; readonly shell: string }): string => {
  const title = getAttribute(getPageTitle({ page }))
  return shell
    .replace(
      `<title>${siteTitle}</title>`,
      `<title>${title}</title>\n    <link rel="canonical" href="${siteUrl}${getPagePath({ page })}" />`
    )
    .replaceAll(`content="${getAttribute(siteDescription)}"`, `content="${getAttribute(page.lead)}"`)
    .replace(`<meta property="og:title" content="${siteTitle}" />`, `<meta property="og:title" content="${title}" />`)
}

export const getNotFoundShell = ({ shell }: { readonly shell: string }): string =>
  shell
    .replace(
      `<title>${siteTitle}</title>`,
      `<title>${notFoundTitle}</title>\n    <meta name="robots" content="noindex" />`
    )
    .replaceAll(`content="${getAttribute(siteDescription)}"`, `content="${getAttribute(notFoundDescription)}"`)
    .replace(
      `<meta property="og:title" content="${siteTitle}" />`,
      `<meta property="og:title" content="${notFoundTitle}" />`
    )

export const getRedirectsFile = (): string => redirects.map(({ from, to }) => `${from} ${to} 301`).join("\n") + "\n"

export const getSitemap = ({ all }: { readonly all: ReadonlyArray<Page> }): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...all.map((page) => `  <url><loc>${siteUrl}${getPagePath({ page })}</loc></url>`),
    "</urlset>"
  ].join("\n") + "\n"

export const getShellFiles = ({
  all,
  shell
}: {
  readonly all: ReadonlyArray<Page>
  readonly shell: string
}): ReadonlyArray<{ readonly path: string; readonly content: string }> => [
  { path: "/sitemap.xml", content: getSitemap({ all }) },
  { path: "/404.html", content: getNotFoundShell({ shell }) },
  { path: "/_redirects", content: getRedirectsFile() },
  ...all.map((page) => ({
    path: Match.value(getPagePath({ page })).pipe(
      Match.when("/", () => "/index.html"),
      Match.orElse((path) => `${path}.html`)
    ),
    content: getPageShell({ page, shell })
  }))
]
