import { Match } from "effect"
import { mapPageToMarkdown } from "../content/content.pure.map.ts"
import type { Page, PageInputSchema } from "../content/content.schema.ts"
import {
  notFoundDescription,
  notFoundTitle,
  pages,
  redirects,
  siteDescription,
  siteTitle,
  siteUrl
} from "../app/app.constant.ts"
import { getPagePath, getRoutePage } from "../app/app.pure.ts"
import type { RouteInputSchema } from "../app/app.schema.ts"
import type {
  AllPagesInputSchema,
  PageShellInputSchema,
  RedirectsInputSchema,
  ShellFilesInputSchema,
  ShellInputSchema
} from "./markdown.schema.ts"

const isHomePage = ({ page }: { readonly page: Page }): boolean =>
  page.area === pages[0]?.area && page.id === pages[0]?.id

export const getMarkdownPath = ({ page }: typeof PageInputSchema.Type): string =>
  Match.value(getPagePath({ page })).pipe(
    Match.when("/", () => "/index.md"),
    Match.orElse((path) => `${path}.md`)
  )

export const getPageMarkdown = ({ route }: typeof RouteInputSchema.Type): string | undefined =>
  Match.value(getRoutePage({ route })).pipe(
    Match.when(undefined, () => undefined),
    Match.orElse((page) => mapPageToMarkdown({ page }))
  )

export const getLlmsIndex = ({ all }: typeof AllPagesInputSchema.Type): string =>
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

export const getLlmsFull = ({ all }: typeof AllPagesInputSchema.Type): string =>
  all.map((page) => mapPageToMarkdown({ page })).join("\n---\n\n")

export const getMarkdownFiles = ({
  all
}: typeof AllPagesInputSchema.Type): ReadonlyArray<{ readonly path: string; readonly content: string }> => [
  { path: "/llms.txt", content: getLlmsIndex({ all }) },
  { path: "/llms-full.txt", content: getLlmsFull({ all }) },
  ...all.map((page) => ({ path: getMarkdownPath({ page }), content: mapPageToMarkdown({ page }) }))
]

export const getPageTitle = ({ page }: typeof PageInputSchema.Type): string =>
  Match.value(isHomePage({ page })).pipe(
    Match.when(true, () => siteTitle),
    Match.orElse(() => `${page.title} · reed`)
  )

const getAttribute = ({ text }: { readonly text: string }) =>
  text
    .replaceAll("`", "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")

export const getPageShell = ({ page, shell }: typeof PageShellInputSchema.Type): string => {
  const title = getAttribute({ text: getPageTitle({ page }) })
  return shell
    .replace(
      `<title>${siteTitle}</title>`,
      `<title>${title}</title>\n    <link rel="canonical" href="${siteUrl}${getPagePath({ page })}" />`
    )
    .replaceAll(
      `content="${getAttribute({ text: siteDescription })}"`,
      `content="${getAttribute({ text: page.lead })}"`
    )
    .replace(`<meta property="og:title" content="${siteTitle}" />`, `<meta property="og:title" content="${title}" />`)
}

export const getNotFoundShell = ({ shell }: typeof ShellInputSchema.Type): string =>
  shell
    .replace(
      `<title>${siteTitle}</title>`,
      `<title>${notFoundTitle}</title>\n    <meta name="robots" content="noindex" />`
    )
    .replaceAll(
      `content="${getAttribute({ text: siteDescription })}"`,
      `content="${getAttribute({ text: notFoundDescription })}"`
    )
    .replace(
      `<meta property="og:title" content="${siteTitle}" />`,
      `<meta property="og:title" content="${notFoundTitle}" />`
    )

export const getRedirectsFile = ({ redirects: moves }: typeof RedirectsInputSchema.Type): string =>
  moves.map(({ from, to }) => `${from} ${to} 301`).join("\n") + "\n"

export const getSitemap = ({ all }: typeof AllPagesInputSchema.Type): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...all.map((page) => `  <url><loc>${siteUrl}${getPagePath({ page })}</loc></url>`),
    "</urlset>"
  ].join("\n") + "\n"

export const getShellFiles = ({
  all,
  shell
}: typeof ShellFilesInputSchema.Type): ReadonlyArray<{ readonly path: string; readonly content: string }> => [
  { path: "/sitemap.xml", content: getSitemap({ all }) },
  { path: "/404.html", content: getNotFoundShell({ shell }) },
  { path: "/_redirects", content: getRedirectsFile({ redirects }) },
  ...all.map((page) => ({
    path: Match.value(getPagePath({ page })).pipe(
      Match.when("/", () => "/index.html"),
      Match.orElse((path) => `${path}.html`)
    ),
    content: getPageShell({ page, shell })
  }))
]
