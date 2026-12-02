import type { Block, DemoFile } from "../../platform/content/content.schema.ts"

const sources: Record<string, string> = import.meta.glob(
  [
    "../../../../../examples/feature-platform/+reed/service-files/service.rule-file-kind.ts",
    "../../../../../examples/feature-platform/apps/api/+reed/repo-files/*.ts"
  ],
  { eager: true, query: "?raw", import: "default" }
)

const getSource = (name: string): string =>
  Object.entries(sources).find(([path]) => path.endsWith(`/${name}`))?.[1] ?? ""

const server = "apps/api/src/feature/todo"
const client = "apps/web/src/feature/todo"
const rule = "apps/api/+reed/repo-files"

const kept = (path: string, kind: string): DemoFile => ({ path, kind, state: "kept" })
const added = (path: string, kind: string): DemoFile => ({ path, kind, state: "added" })
const flagged = (path: string, kind: string): DemoFile => ({ path, kind, state: "flagged" })

const serverFiles = [
  kept(`${server}/todo.http-api.ts`, "http-api"),
  kept(`${server}/todo-api.make.ts`, "make"),
  kept(`${server}/todo.schema.ts`, "schema"),
  kept(`${server}/todo.pure.ts`, "pure"),
  kept(`${server}/todo.pure.test.ts`, "test")
]

const clientFiles = [
  kept(`${client}/todo-list.component.ts`, "component"),
  kept(`${client}/todo-list.update.ts`, "update"),
  kept(`${client}/todo-list.view.ts`, "view"),
  kept(`${client}/todo-list.query.ts`, "query"),
  kept(`${client}/todo-list.command.ts`, "command")
]

const todoDb = `import { Effect } from "effect"
import { Db } from "../../platform/db/db.service.ts"

export const listTodos = Effect.flatMap(Db.asEffect(), (db) => db.all("select * from todos"))`

export const landingDemo: Block = {
  _tag: "Demo",
  steps: [
    {
      title: "Every file has a kind",
      clip: "todo app",
      caption:
        "A todo app, server and client. Each file's suffix is its kind, and a rule declares what each kind may hold: a `*.view.ts` is pure, a `*.service.ts` is one `Context.Service`.",
      files: [kept(`${server}/todo.service.ts`, "service"), ...serverFiles, ...clientFiles],
      code: {
        name: "+reed/service-files/service.rule-file-kind.ts",
        code: getSource("service.rule-file-kind.ts"),
        language: "ts"
      },
      output: "0 finding(s) from 9 rules",
      clean: true
    },
    {
      title: "Add a file reed doesn't know",
      clip: "+ todo.db.ts",
      caption:
        "Someone moves the SQL into `todo.db.ts`. No rule says what a `*.db.ts` is, so it fails the check: there's no file for things that don't fit.",
      files: [
        kept(`${server}/todo.service.ts`, "service"),
        flagged(`${server}/todo.db.ts`, "unknown"),
        ...serverFiles,
        ...clientFiles
      ],
      code: { name: `${server}/todo.db.ts`, code: todoDb, language: "ts" },
      output:
        "apps/api/src/feature/todo/todo.db.ts  config/file-kind  Unknown file kind: rename it to a declared kind, or declare one with RuleFileKind.make in a rule. See reed.config.ts.\n1 finding(s) from 9 rules",
      clean: false
    },
    {
      title: "Declare a new kind",
      clip: "+ repo kind",
      caption:
        "Data access deserves a name, so declare it. A few lines make `*.repo.ts` a kind, with exports named `…Repo`. Rename the file to `todo.repo.ts` and the check passes.",
      files: [
        added(`${rule}/repo.rule-file-kind.ts`, "kind"),
        added(`${rule}/repo-files.rule.ts`, "rule"),
        kept(`${server}/todo.service.ts`, "service"),
        added(`${server}/todo.repo.ts`, "repo"),
        ...serverFiles,
        ...clientFiles
      ],
      code: { name: `${rule}/repo.rule-file-kind.ts`, code: getSource("repo.rule-file-kind.ts"), language: "ts" },
      output: "0 finding(s) from 10 rules",
      clean: true
    },
    {
      title: "Let a lint read it",
      clip: "+ db-in-repos lint",
      caption:
        "Now that repos are a kind, a lint can say what only they may do. `todo.service.ts` still queries the database itself, and it's caught.",
      files: [
        kept(`${rule}/repo.rule-file-kind.ts`, "kind"),
        added(`${rule}/db-in-repos.rule-lint.ts`, "lint"),
        kept(`${rule}/repo-files.rule.ts`, "rule"),
        flagged(`${server}/todo.service.ts`, "service"),
        kept(`${server}/todo.repo.ts`, "repo"),
        ...serverFiles,
        ...clientFiles
      ],
      code: { name: `${rule}/db-in-repos.rule-lint.ts`, code: getSource("db-in-repos.rule-lint.ts"), language: "ts" },
      output:
        "apps/api/src/feature/todo/todo.service.ts:2  repo-files/db-in-repos  Only a *.repo.ts talks to the database: call the feature's repo instead. See apps/api/+reed/repo-files/repo-files.rule.ts.\n1 finding(s) from 10 rules",
      clean: false
    }
  ]
}
