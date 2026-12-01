interface Finding {
  readonly rule: string
  readonly lint: string
  readonly engine: string
  readonly file: string
  readonly line?: number
  readonly message: string
}

interface Kind {
  readonly label: string
  readonly pure: boolean
  readonly test: boolean
  readonly tested: string | null
  readonly exports: string | null
}

interface Lint {
  readonly id: string
  readonly engine: string
  readonly message: string
  readonly builtin: string | null
  readonly pattern: unknown
}

interface Example {
  readonly title: string | null
  readonly file: string
  readonly code: string | null
  readonly files: ReadonlyArray<string> | null
  readonly expected: string | null
  readonly ok: boolean
  readonly findings: ReadonlyArray<Finding>
}

interface RuleView {
  readonly id: string
  readonly scope: string
  readonly file: string
  readonly description: {
    readonly title: string
    readonly summary: string
    readonly points: ReadonlyArray<string>
    readonly table?: { readonly head: ReadonlyArray<string>; readonly rows: ReadonlyArray<ReadonlyArray<string>> }
    readonly sections: ReadonlyArray<{ readonly heading: string; readonly paragraphs: ReadonlyArray<string> }>
  }
  readonly fileKinds: ReadonlyArray<Kind>
  readonly appliesTo: ReadonlyArray<Kind> | null
  readonly lints: ReadonlyArray<Lint>
  readonly examples: ReadonlyArray<Example>
  readonly coverage: ReadonlyArray<{ readonly lint: string; readonly ok: boolean }>
  readonly files: ReadonlyArray<string>
  readonly findings: ReadonlyArray<Finding>
}

interface FileView {
  readonly file: string
  readonly kind: Kind | null
  readonly rules: ReadonlyArray<string>
  readonly findings: ReadonlyArray<Finding>
}

interface State {
  readonly root: string
  readonly config: unknown
  readonly rules: ReadonlyArray<RuleView>
  readonly files: ReadonlyArray<FileView>
  readonly findings: ReadonlyArray<Finding>
}

const app = document.getElementById("app") as HTMLElement
const base = app.dataset["base"] ?? "/__rule/"
let state: State | undefined
let error: string | undefined
let filter = ""

const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

const inline = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>")

const ruleKey = (r: RuleView) => `${r.scope}:${r.id}`

const scopeLabel = (scope: string) => (scope === "" && "/") || `${scope}/`

const badge = (text: string, tone: string) => `<span class="badge ${tone}">${esc(text)}</span>`

const kindLabel = (k: Kind) => {
  const traits = [
    k.pure && "pure",
    k.test && "test",
    k.tested && `${k.tested} test`,
    k.exports && `exports ${k.exports}`
  ]
    .filter(Boolean)
    .join(" · ")
  return `<code>${esc(k.label)}</code>${(traits && ` <span class="muted">${esc(traits)}</span>`) || ""}`
}

const findingList = (findings: ReadonlyArray<Finding>, showFile: boolean) => {
  if (findings.length === 0) {
    return `<p class="muted">No findings.</p>`
  }
  return `<ul class="findings">${findings
    .map(
      (f) =>
        `<li>${badge(`${f.rule}/${f.lint}`, "bad")} ${
          (showFile &&
            `<a href="#/file/${encodeURIComponent(f.file)}">${esc(f.file)}${(f.line && `:${f.line}`) || ""}</a> `) ||
          (f.line && `<span class="muted">line ${f.line}</span> `) ||
          ""
        }<span>${inline(f.message)}</span></li>`
    )
    .join("")}</ul>`
}

const exampleView = (rule: RuleView, e: Example) => {
  const expect = (e.expected === null && "✅ should pass") || `❌ should flag ${rule.id}/${e.expected}`
  const body =
    (e.files !== null && `<pre><code>${esc(e.files.join("\n"))}</code></pre>`) ||
    `<pre><code>${esc(e.code ?? "")}</code></pre>`
  return `<div class="example ${(e.ok && "ok") || "fail"}">
    <div class="example-head"><strong>${esc(e.title ?? "")}</strong> <span>${esc(expect)}</span>
      ${badge((e.ok && "passes") || "FAILS", (e.ok && "good") || "bad")}</div>
    ${(e.files === null && `<div class="muted small"><code>${esc(e.file)}</code></div>`) || `<div class="muted small">file tree</div>`}
    ${body}
    ${(e.findings.length > 0 && `<div class="small">reported:</div>${findingList(e.findings, false)}`) || ""}
  </div>`
}

const ruleView = (r: RuleView) => {
  const d = r.description
  const table =
    (d.table &&
      `<table><thead><tr>${d.table.head.map((h) => `<th>${inline(h)}</th>`).join("")}</tr></thead><tbody>${d.table.rows
        .map((row) => `<tr>${row.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table>`) ||
    ""
  const uncovered = r.coverage.filter((c) => !c.ok)
  return `<article>
    <div class="crumbs">${esc(scopeLabel(r.scope))}+reed/${esc(r.id)} · <code>${esc(r.file)}</code></div>
    <h1>${esc(d.title)} <span class="muted">${esc(r.id)}</span></h1>
    <p class="summary">${inline(d.summary)}</p>
    ${(d.points.length > 0 && `<ul>${d.points.map((p) => `<li>${inline(p)}</li>`).join("")}</ul>`) || ""}
    ${table}
    ${d.sections.map((s) => `<h3>${esc(s.heading)}</h3>${s.paragraphs.map((p) => `<p>${inline(p)}</p>`).join("")}`).join("")}
    ${
      (r.fileKinds.length > 0 &&
        `<h2>Declares file kinds</h2><ul>${r.fileKinds.map((k) => `<li>${kindLabel(k)}</li>`).join("")}</ul>`) ||
      ""
    }
    <h2>Applies to</h2>
    <p>${(r.appliesTo && r.appliesTo.map(kindLabel).join(", ")) || "every source file in scope"} under <code>${esc(scopeLabel(r.scope))}</code></p>
    <h2>Lints <span class="muted">${r.lints.length}</span></h2>
    ${
      (r.lints.length > 0 &&
        `<table><thead><tr><th>id</th><th>runs in</th><th>message</th></tr></thead><tbody>${r.lints
          .map(
            (l) =>
              `<tr><td><code>${esc(r.id)}/${esc(l.id)}</code></td><td>${badge(l.engine, l.engine)}${
                (l.builtin && ` <code>${esc(l.builtin)}</code>`) || ""
              }</td><td>${inline(l.message)}${
                (l.pattern &&
                  `<details><summary>pattern</summary><pre><code>${esc(JSON.stringify(l.pattern, null, 2))}</code></pre></details>`) ||
                ""
              }</td></tr>`
          )
          .join("")}</tbody></table>`) ||
      `<p class="muted">Documentation only.</p>`
    }
    ${
      (uncovered.length > 0 &&
        `<p class="warn">No bad example triggers: ${uncovered.map((c) => `<code>${esc(r.id)}/${esc(c.lint)}</code>`).join(", ")}</p>`) ||
      ""
    }
    ${(r.examples.length > 0 && `<h2>Examples</h2>${r.examples.map((e) => exampleView(r, e)).join("")}`) || ""}
    <h2>Findings in this workspace <span class="muted">${r.findings.length}</span></h2>
    ${findingList(r.findings, true)}
    <h2>Applied to <span class="muted">${r.files.length} files</span></h2>
    <ul class="files">${r.files
      .map((f) => {
        const n = r.findings.filter((x) => x.file === f).length
        return `<li><a href="#/file/${encodeURIComponent(f)}">${esc(f)}</a>${(n > 0 && ` ${badge(String(n), "bad")}`) || ""}</li>`
      })
      .join("")}</ul>
  </article>`
}

const fileView = (s: State, path: string) => {
  const f = s.files.find((x) => x.file === path)
  if (f === undefined) {
    return `<p>Unknown file ${esc(path)}</p>`
  }
  return `<article>
    <div class="crumbs"><a href="#/files">files</a></div>
    <h1><code>${esc(f.file)}</code></h1>
    <p>Kind: ${(f.kind && kindLabel(f.kind)) || badge("unknown kind", "bad")}</p>
    <h2>Rules applied <span class="muted">${f.rules.length}</span></h2>
    <ul>${f.rules
      .map((id) => {
        const r = s.rules.find((x) => x.id === id && f.file.startsWith(x.scope))
        return `<li><a href="#/rule/${encodeURIComponent((r && ruleKey(r)) || `:${id}`)}">${esc(id)}</a> <span class="muted">${inline((r && r.description.summary) || "")}</span></li>`
      })
      .join("")}</ul>
    <h2>Findings</h2>
    ${findingList(f.findings, false)}
  </article>`
}

const filesView = (s: State) => {
  const rows = s.files.filter((f) => f.file.includes(filter))
  return `<article>
    <h1>Files <span class="muted">${s.files.length} governed</span></h1>
    <input id="filter" placeholder="filter files…" value="${esc(filter)}" />
    <table><thead><tr><th>file</th><th>kind</th><th>rules</th><th>findings</th></tr></thead><tbody>${rows
      .map(
        (f) =>
          `<tr><td><a href="#/file/${encodeURIComponent(f.file)}">${esc(f.file)}</a></td><td>${
            (f.kind && `<code>${esc(f.kind.label)}</code>`) || badge("unknown", "bad")
          }</td><td>${f.rules.length}</td><td>${(f.findings.length > 0 && badge(String(f.findings.length), "bad")) || ""}</td></tr>`
      )
      .join("")}</tbody></table>
  </article>`
}

const sidebar = (s: State, current: string) => {
  const scopes = [...new Set(s.rules.map((r) => r.scope))]
  return scopes
    .map(
      (scope) =>
        `<div class="group"><div class="group-title">${esc(scopeLabel(scope))}+reed</div>${s.rules
          .filter((r) => r.scope === scope)
          .map((r) => {
            const failing = r.examples.filter((e) => !e.ok).length + r.coverage.filter((c) => !c.ok).length
            return `<a class="rule ${(ruleKey(r) === current && "active") || ""}" href="#/rule/${encodeURIComponent(ruleKey(r))}">
            <span>${esc(r.id)}</span>
            <span>${(failing > 0 && badge(`${failing} ex`, "warn")) || ""}${(r.findings.length > 0 && badge(String(r.findings.length), "bad")) || ""}<span class="muted small">${r.files.length}</span></span>
          </a>`
          })
          .join("")}</div>`
    )
    .join("")
}

const render = () => {
  if (error !== undefined) {
    app.innerHTML = `<pre class="error">${esc(error)}</pre>`
    return
  }
  if (state === undefined) {
    app.innerHTML = `<p class="muted pad">Loading rules…</p>`
    return
  }
  const s = state
  const hash = decodeURIComponent(location.hash.slice(2))
  const [route, ...rest] = hash.split("/")
  const arg = rest.join("/")
  const current = (route === "rule" && arg) || ""
  const main =
    (route === "files" && filesView(s)) ||
    (route === "file" && fileView(s, arg)) ||
    ruleView(s.rules.find((r) => ruleKey(r) === current) ?? (s.rules[0] as RuleView))
  const failing = s.rules.reduce((n, r) => n + r.examples.filter((e) => !e.ok).length, 0)
  app.innerHTML = `<header>
      <svg viewBox="0 0 32 32" width="20" height="20" fill="none" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M12 4.5V27.5M20 4.5V27.5" stroke="var(--muted)"/><rect x="5" y="10.5" width="22" height="11" rx="3.5" stroke="var(--fg)"/></svg><strong>reed</strong><span class="muted">${esc(s.root)}</span>
      <nav><a href="#/rule/">rules ${s.rules.length}</a><a href="#/files">files ${s.files.length}</a></nav>
      ${badge(`${s.findings.length} findings`, (s.findings.length > 0 && "bad") || "good")}
      ${badge(`${failing} failing examples`, (failing > 0 && "bad") || "good")}
    </header>
    <div class="layout"><aside>${sidebar(s, current)}</aside><main>${main}</main></div>`
  const input = document.getElementById("filter") as HTMLInputElement | null
  input?.addEventListener("input", () => {
    filter = input.value
    render()
    const again = document.getElementById("filter") as HTMLInputElement | null
    again?.focus()
    again?.setSelectionRange(filter.length, filter.length)
  })
}

const refresh = async () => {
  try {
    const res = await fetch(`${base}api/state`)
    const body = await res.json()
    if (!res.ok) {
      error = body.error
    } else {
      error = undefined
      state = body
    }
  } catch (e) {
    error = String(e)
  }
  render()
}

const style = document.createElement("style")
style.textContent = `
:root { --bg:#fff; --fg:#1a1a1a; --muted:#6b6b6b; --line:#e5e5e5; --panel:#f7f7f7; --good:#1a7f37; --bad:#cf222e; --warn:#9a6700; --accent:#0969da; color-scheme: light dark; }
@media (prefers-color-scheme: dark) { :root { --bg:#0d1117; --fg:#e6edf3; --muted:#8b949e; --line:#30363d; --panel:#161b22; --good:#3fb950; --bad:#f85149; --warn:#d29922; --accent:#58a6ff; } }
* { box-sizing: border-box } body { margin:0; background:var(--bg); color:var(--fg); font: 14px/1.5 system-ui, sans-serif }
a { color: var(--accent); text-decoration: none } code, pre { font: 12.5px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace }
code { background: var(--panel); padding: 1px 4px; border-radius: 4px } pre { background: var(--panel); padding: 10px 12px; border-radius: 6px; overflow-x: auto } pre code { padding: 0; background: none }
header { display:flex; gap:12px; align-items:center; padding:10px 16px; border-bottom:1px solid var(--line); position:sticky; top:0; background:var(--bg); z-index:1; flex-wrap: wrap }
header nav { display:flex; gap:12px; margin-left:auto }
.layout { display:grid; grid-template-columns: 260px 1fr; min-height: calc(100vh - 45px) }
aside { border-right:1px solid var(--line); padding: 8px; overflow-y:auto }
.group-title { font-size:12px; color:var(--muted); padding: 10px 8px 4px; font-family: ui-monospace, monospace }
.rule > span:last-child { display:flex; gap:6px; align-items:center }
.rule { display:flex; justify-content:space-between; gap:6px; padding:4px 8px; border-radius:6px; color:var(--fg) } .rule:hover { background: var(--panel) } .rule.active { background: var(--panel); font-weight:600 }
main { padding: 16px 28px; max-width: 980px; min-width: 0 } h1 { font-size: 22px; margin: 4px 0 } h2 { font-size: 15px; margin-top: 28px; border-bottom:1px solid var(--line); padding-bottom:4px }
.summary { font-size: 15px } .muted { color: var(--muted); font-weight: normal } .small { font-size: 12px } .pad { padding: 16px } .crumbs { font-size: 12px; color: var(--muted) }
table { border-collapse: collapse; width: 100%; margin: 8px 0 } th, td { text-align:left; padding: 5px 8px; border-bottom: 1px solid var(--line); vertical-align: top }
.badge { display:inline-block; font-size: 11px; padding: 0 6px; border-radius: 999px; border:1px solid currentColor; margin-left: 4px; white-space: nowrap }
.badge.good { color: var(--good) } .badge.bad { color: var(--bad) } .badge.warn { color: var(--warn) } .badge.builtin, .badge.pattern, .badge.check, .badge.tree { color: var(--accent) } .badge.config { color: var(--warn) }
.example { border:1px solid var(--line); border-left: 3px solid var(--good); border-radius: 6px; padding: 8px 12px; margin: 10px 0 } .example.fail { border-left-color: var(--bad) } .example-head { display:flex; gap: 8px; align-items: center; flex-wrap: wrap }
ul.findings, ul.files { padding-left: 18px } .warn { color: var(--warn) } .error { color: var(--bad); padding: 16px; white-space: pre-wrap }
input { width: 100%; padding: 6px 8px; border: 1px solid var(--line); border-radius: 6px; background: var(--panel); color: var(--fg) }
details summary { cursor: pointer; color: var(--muted); font-size: 12px }
@media (max-width: 720px) { .layout { grid-template-columns: 1fr } aside { border-right: 0; border-bottom: 1px solid var(--line) } main { padding: 16px } }
`
document.head.append(style)

window.addEventListener("hashchange", render)
const hot = (import.meta as unknown as { readonly hot?: { readonly on: (event: string, cb: () => void) => void } }).hot
hot?.on("rule:update", () => {
  void refresh()
})
render()
void refresh()
