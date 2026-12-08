import type { DocsInputSchema, DocsKindSchema, DocsPageSchema, DocsRuleSchema, SlugInputSchema } from "./docs.schema.ts"

export type DocsKind = typeof DocsKindSchema.Type

export type DocsRule = typeof DocsRuleSchema.Type

export type DocsInput = typeof DocsInputSchema.Type

export type DocsPage = typeof DocsPageSchema.Type

const getEscaped = ({ text }: { readonly text: string }) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

const getInline = ({ text }: { readonly text: string }) => getEscaped({ text }).replace(/`([^`]+)`/g, "<code>$1</code>")

const getScopeLabel = ({ scope }: { readonly scope: string }) => (scope === "" && "+reed") || `${scope}/+reed`

const getGroup = ({ rule }: { readonly rule: DocsRule }) =>
  rule.description.category ?? getScopeLabel({ scope: rule.scope })

const getGroups = ({ rules }: { readonly rules: ReadonlyArray<DocsRule> }) => [
  ...new Set(rules.map((rule) => getGroup({ rule })))
]

const getGroupRules = ({ rules, group }: { readonly rules: ReadonlyArray<DocsRule>; readonly group: string }) =>
  rules
    .filter((r) => getGroup({ rule: r }) === group)
    .toSorted((a, b) => a.description.title.localeCompare(b.description.title))

export const getSlug = ({ rule, rules }: typeof SlugInputSchema.Type) => {
  const shared = rules.filter((r) => r.id === rule.id).length > 1
  const name = (shared && rule.scope !== "" && `${rule.scope}-${rule.id}`) || rule.id
  return name.replace(/[^a-zA-Z0-9-]+/g, "-").toLowerCase()
}

const getKindHtml = ({ kind }: { readonly kind: DocsKind }) => {
  const traits = [
    kind.pure && "pure",
    kind.test && "test",
    kind.tested && `${kind.tested} test`,
    kind.exports && `exports ${kind.exports}`
  ].filter((t) => typeof t === "string")
  return `<li><code>${getEscaped({ text: kind.label })}</code>${(traits.length > 0 && ` <span class="muted">${getEscaped({ text: traits.join(" · ") })}</span>`) || ""}</li>`
}

const getTableHtml = ({ table }: { readonly table: NonNullable<DocsRule["description"]["table"]> }) =>
  `<div class="table"><table><thead><tr>${table.head.map((h) => `<th>${getInline({ text: h })}</th>`).join("")}</tr></thead><tbody>${table.rows
    .map((row) => `<tr>${row.map((c) => `<td>${getInline({ text: c })}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`

const getExampleHtml = ({
  rule,
  example
}: {
  readonly rule: DocsRule
  readonly example: DocsRule["examples"][number]
}) => {
  const lint = rule.lints.find((l) => l.id === example.expected)
  const verdict =
    (example.expected === null && `<span class="verdict good">✓ Follows the rule</span>`) ||
    `<span class="verdict bad">✗ Flagged by <code>${getEscaped({ text: rule.id })}/${getEscaped({ text: example.expected ?? "" })}</code></span>`
  const body =
    (example.files !== null &&
      `<pre class="tree"><code>${example.files.map((f) => getEscaped({ text: f })).join("\n")}</code></pre>`) ||
    `<div class="file">${getEscaped({ text: example.file })}</div><pre><code>${getEscaped({ text: example.code ?? "" })}</code></pre>`
  const tone = (example.expected === null && "good") || "bad"
  return `<figure class="example ${tone}">
  <figcaption>${verdict}${(example.title && `<span class="title">${getInline({ text: example.title })}</span>`) || ""}</figcaption>
  ${body}
  ${(lint && `<p class="message">${getInline({ text: lint.message })}</p>`) || ""}
</figure>`
}

const getRuleHtml = ({ rule }: { readonly rule: DocsRule }) => {
  const d = rule.description
  const kinds = rule.fileKinds.filter((k) => k !== undefined)
  const applies =
    (rule.appliesTo !== null &&
      `<ul class="kinds">${rule.appliesTo
        .filter((k) => k !== undefined)
        .map((kind) => getKindHtml({ kind }))
        .join("")}</ul>`) ||
    `<p>Every source file.</p>`
  return `<article>
  <div class="crumbs">${getEscaped({ text: getScopeLabel({ scope: rule.scope }) })} / ${getEscaped({ text: rule.id })}</div>
  <h1>${getEscaped({ text: d.title })}</h1>
  <p class="lead">${getInline({ text: d.summary })}</p>
  ${(d.points.length > 0 && `<ul>${d.points.map((p) => `<li>${getInline({ text: p })}</li>`).join("")}</ul>`) || ""}
  ${(d.table && getTableHtml({ table: d.table })) || ""}
  ${d.sections.map((s) => `<h2>${getEscaped({ text: s.heading })}</h2>${s.paragraphs.map((p) => `<p>${getInline({ text: p })}</p>`).join("")}`).join("")}
  ${(rule.examples.length > 0 && `<h2>Examples</h2>${rule.examples.map((e) => getExampleHtml({ rule, example: e })).join("")}`) || ""}
  <h2>Where it applies</h2>
  <p>Under <code>${getEscaped({ text: (rule.scope === "" && "/") || `${rule.scope}/` })}</code>, to:</p>
  ${applies}
  ${(kinds.length > 0 && `<h2>File kinds it declares</h2><ul class="kinds">${kinds.map((kind) => getKindHtml({ kind })).join("")}</ul>`) || ""}
  ${
    (rule.lints.length > 0 &&
      `<h2>Lints</h2><div class="table"><table><thead><tr><th>lint</th><th>engine</th><th>message</th></tr></thead><tbody>${rule.lints
        .map(
          (l) =>
            `<tr><td><code>${getEscaped({ text: rule.id })}/${getEscaped({ text: l.id })}</code></td><td>${getEscaped({ text: l.engine })}${(l.builtin && ` <code>${getEscaped({ text: l.builtin })}</code>`) || ""}</td><td>${getInline({ text: l.message })}</td></tr>`
        )
        .join("")}</tbody></table></div>`) ||
    ""
  }
  <p class="source">Defined in <code>${getEscaped({ text: rule.file })}</code> · governs ${rule.files.length} file${(rule.files.length !== 1 && "s") || ""}</p>
</article>`
}

const getIndexHtml = ({ input }: { readonly input: DocsInput }) =>
  `<article>
  <h1>${getEscaped({ text: input.name })} conventions</h1>
  <p class="lead">${input.rules.length} rules, written as code in <code>+reed/</code> folders. Each one is linted and tested by reed.</p>
  ${getGroups({ rules: input.rules })
    .map(
      (group) =>
        `<h2>${getEscaped({ text: group })}</h2><ul class="cards">${getGroupRules({ rules: input.rules, group })
          .map(
            (r) =>
              `<li><a href="./${getSlug({ rule: r, rules: input.rules })}.html"><strong>${getEscaped({ text: r.description.title })}</strong><span class="muted">${getEscaped({ text: r.id })}</span><span>${getInline({ text: r.description.summary })}</span></a></li>`
          )
          .join("")}</ul>`
    )
    .join("")}
</article>`

const getNavHtml = ({ input, current }: { readonly input: DocsInput; readonly current: string }) =>
  getGroups({ rules: input.rules })
    .map(
      (group) =>
        `<div class="group"><div class="group-title">${getEscaped({ text: group })}</div>${getGroupRules({
          rules: input.rules,
          group
        })
          .map((r) => {
            const slug = getSlug({ rule: r, rules: input.rules })
            return `<a href="./${slug}.html"${(slug === current && ` aria-current="page"`) || ""}>${getEscaped({ text: r.description.title })}</a>`
          })
          .join("")}</div>`
    )
    .join("")

const logo = `<svg viewBox="0 0 32 32" width="22" height="22" fill="none" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M12 4.5V27.5M20 4.5V27.5" stroke="var(--muted)"/><rect x="5" y="10.5" width="22" height="11" rx="3.5" stroke="var(--fg)"/></svg>`

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke-width="3.2" stroke-linecap="round"><path d="M12 4.5V27.5M20 4.5V27.5" stroke="#a1a1aa"/><rect x="5" y="10.5" width="22" height="11" rx="3.5" stroke="#71717a"/></svg>`

const css = `
:root { --bg:#fff; --fg:#18181b; --muted:#71717a; --line:#e4e4e7; --panel:#f4f4f5; --good:#15803d; --bad:#b91c1c; color-scheme: light dark }
@media (prefers-color-scheme: dark) { :root { --bg:#111113; --fg:#ededef; --muted:#a1a1aa; --line:#2e2e32; --panel:#1b1b1f; --good:#4ade80; --bad:#f87171 } }
* { box-sizing: border-box }
body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.65 ui-sans-serif, system-ui, -apple-system, sans-serif }
a { color: inherit }
code, pre { font: 13px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace }
code { background: var(--panel); padding: 1px 5px; border-radius: 4px }
pre { background: var(--panel); padding: 12px 14px; border-radius: 8px; overflow-x: auto; margin: 0 }
pre code { background: none; padding: 0 }
header { display: flex; align-items: center; gap: 10px; height: 56px; padding: 0 20px; border-bottom: 1px solid var(--line); position: sticky; top: 0; background: var(--bg); z-index: 1 }
header a { display: flex; align-items: center; gap: 10px; text-decoration: none }
header .project { color: var(--muted) }
.layout { display: grid; grid-template-columns: 248px minmax(0, 1fr); max-width: 1180px; margin: 0 auto }
nav { padding: 20px 12px; border-right: 1px solid var(--line); min-height: calc(100vh - 56px); position: sticky; top: 56px; align-self: start; max-height: calc(100vh - 56px); overflow-y: auto }
nav a { display: block; padding: 4px 10px; border-radius: 6px; text-decoration: none; color: var(--muted); font-size: 14px }
nav a:hover, nav a[aria-current] { background: var(--panel); color: var(--fg) }
.group + .group { margin-top: 16px }
.group-title { font-size: 12px; font-weight: 600; color: var(--muted); padding: 0 10px 4px }
main { padding: 36px 48px 80px; min-width: 0 }
article { max-width: 760px }
h1 { font-size: 32px; line-height: 1.2; letter-spacing: -0.02em; margin: 6px 0 12px }
h2 { font-size: 19px; letter-spacing: -0.01em; margin: 40px 0 12px }
.lead { font-size: 17px; color: var(--muted) }
.crumbs { font: 12px ui-monospace, monospace; color: var(--muted) }
.muted { color: var(--muted) }
.table { overflow-x: auto }
table { border-collapse: collapse; width: 100%; font-size: 14px }
th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--line); vertical-align: top }
th { font-weight: 600 }
ul.kinds { padding-left: 20px }
.example { margin: 16px 0; border: 1px solid var(--line); border-radius: 10px; padding: 12px; display: grid; gap: 8px }
.example figcaption { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; font-size: 14px }
.example .title { color: var(--muted) }
.verdict { font-weight: 600 }
.verdict.good { color: var(--good) }
.verdict.bad { color: var(--bad) }
.verdict code { color: var(--fg); font-weight: normal }
.example .file { font: 12px ui-monospace, monospace; color: var(--muted) }
.example .message { margin: 0; font-size: 14px; color: var(--muted) }
.source { margin-top: 48px; padding-top: 16px; border-top: 1px solid var(--line); font-size: 13px; color: var(--muted) }
ul.cards { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px }
ul.cards a { display: grid; gap: 4px; align-content: start; height: 100%; padding: 14px 16px; border: 1px solid var(--line); border-radius: 10px; text-decoration: none; font-size: 14px }
ul.cards a:hover { background: var(--panel) }
ul.cards .muted { font: 12px ui-monospace, monospace }
@media (max-width: 760px) {
  .layout { grid-template-columns: 1fr }
  nav { position: static; min-height: 0; max-height: none; border-right: 0; border-bottom: 1px solid var(--line); padding: 12px 16px }
  main { padding: 24px 16px 64px }
}
`

const reload = `<script>new EventSource("/__reed/events").onmessage = () => location.reload()</script>`

const getShellHtml = ({
  input,
  page
}: {
  readonly input: DocsInput
  readonly page: { readonly title: string; readonly slug: string; readonly body: string }
}) =>
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${getEscaped({ text: page.title })}</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(favicon)}" />
<style>${css}</style>
</head>
<body>
<header><a href="./index.html">${logo}<strong>reed</strong></a><span class="project">${getEscaped({ text: input.name })}</span></header>
<div class="layout"><nav>${getNavHtml({ input, current: page.slug })}</nav><main>${page.body}</main></div>
${(input.live && reload) || ""}
</body>
</html>
`

export const getDocsPages = ({ name, rules, live }: typeof DocsInputSchema.Type): ReadonlyArray<DocsPage> => {
  const input = { name, rules, live }
  return [
    {
      path: "index.html",
      html: getShellHtml({
        input,
        page: { title: `${input.name} conventions`, slug: "", body: getIndexHtml({ input }) }
      })
    },
    ...input.rules.map((rule) => {
      const slug = getSlug({ rule, rules: input.rules })
      return {
        path: `${slug}.html`,
        html: getShellHtml({
          input,
          page: {
            title: `${rule.description.title} · ${input.name}`,
            slug,
            body: getRuleHtml({ rule })
          }
        })
      }
    })
  ]
}
