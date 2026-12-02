import type { Block, SessionEntry, SessionFile } from "../../platform/content/content.schema.ts"

const sources: Record<string, string> = import.meta.glob(
  [
    "../../../../../examples/feature-platform/apps/api/+reed/repo-files/*.ts",
    "../../../../../examples/feature-platform/apps/api/src/feature/todo/*.ts",
    "../../../../../examples/feature-platform/apps/api/src/platform/db/*.ts",
    "../../../../../examples/feature-platform/apps/web/src/feature/todo/*.ts"
  ],
  { eager: true, query: "?raw", import: "default" }
)

const serviceWithDb = `import { Context, Effect, Layer, Option } from "effect"
import { Db } from "../../platform/db/db.service.ts"
import { countDone } from "./todo.helpers.ts"
import { getTrimmedTitle } from "./todo.pure.ts"
import { TodoRepo } from "./todo.repo.ts"
import { TodoNotFoundError, type TodoPatchSchema, TodoRejectedError, type TodoSchema } from "./todo.schema.ts"

type Todo = typeof TodoSchema.Type

export class TodoService extends Context.Service<
  TodoService,
  {
    readonly list: Effect.Effect<ReadonlyArray<Todo>>
    readonly add: (title: string) => Effect.Effect<Todo, TodoRejectedError>
    readonly update: (id: string, patch: typeof TodoPatchSchema.Type) => Effect.Effect<Todo, TodoNotFoundError>
    readonly remove: (id: string) => Effect.Effect<void, TodoNotFoundError>
    readonly doneCount: Effect.Effect<number>
  }
>()("@example/api/TodoService") {
  static readonly layer = Layer.effect(
    TodoService,
    Effect.gen(function* () {
      const repo = yield* TodoRepo
      const db = yield* Db
      const find = (id: string) =>
        repo
          .find(id)
          .pipe(
            Effect.flatMap(
              Option.match({ onNone: () => Effect.fail(new TodoNotFoundError({ id })), onSome: Effect.succeed })
            )
          )
      return {
        list: repo.list,
        add: (raw) =>
          Effect.gen(function* () {
            const title = getTrimmedTitle({ title: raw })
            if (title === "") {
              return yield* new TodoRejectedError({ reason: "A todo needs a title." })
            }
            const todo = { id: crypto.randomUUID(), title, done: false }
            yield* repo.insert(todo)
            return todo
          }),
        update: (id, patch) =>
          find(id).pipe(
            Effect.tap(() => repo.update(id, patch)),
            Effect.map((todo) => ({ ...todo, ...patch }))
          ),
        remove: (id) => find(id).pipe(Effect.andThen(repo.remove(id))),
        doneCount: db.all<Todo>("select id, title, done from todos").pipe(Effect.map(countDone))
      }
    })
  ).pipe(Layer.provide(TodoRepo.layer))
}`

const helpers = `export const countDone = (todos: ReadonlyArray<{ readonly done: boolean }>) => todos.filter((todo) => todo.done).length`

const serviceWithRepo = `import { Context, Effect, Layer, Option } from "effect"
import { getTrimmedTitle } from "./todo.pure.ts"
import { TodoRepo } from "./todo.repo.ts"
import { TodoNotFoundError, type TodoPatchSchema, TodoRejectedError, type TodoSchema } from "./todo.schema.ts"

type Todo = typeof TodoSchema.Type

export class TodoService extends Context.Service<
  TodoService,
  {
    readonly list: Effect.Effect<ReadonlyArray<Todo>>
    readonly add: (title: string) => Effect.Effect<Todo, TodoRejectedError>
    readonly update: (id: string, patch: typeof TodoPatchSchema.Type) => Effect.Effect<Todo, TodoNotFoundError>
    readonly remove: (id: string) => Effect.Effect<void, TodoNotFoundError>
    readonly doneCount: Effect.Effect<number>
  }
>()("@example/api/TodoService") {
  static readonly layer = Layer.effect(
    TodoService,
    Effect.gen(function* () {
      const repo = yield* TodoRepo
      const find = (id: string) =>
        repo
          .find(id)
          .pipe(
            Effect.flatMap(
              Option.match({ onNone: () => Effect.fail(new TodoNotFoundError({ id })), onSome: Effect.succeed })
            )
          )
      return {
        list: repo.list,
        add: (raw) =>
          Effect.gen(function* () {
            const title = getTrimmedTitle({ title: raw })
            if (title === "") {
              return yield* new TodoRejectedError({ reason: "A todo needs a title." })
            }
            const todo = { id: crypto.randomUUID(), title, done: false }
            yield* repo.insert(todo)
            return todo
          }),
        update: (id, patch) =>
          find(id).pipe(
            Effect.tap(() => repo.update(id, patch)),
            Effect.map((todo) => ({ ...todo, ...patch }))
          ),
        remove: (id) => find(id).pipe(Effect.andThen(repo.remove(id))),
        doneCount: repo.doneCount
      }
    })
  ).pipe(Layer.provide(TodoRepo.layer))
}`

const repoWithCount = `import { Context, Effect, Layer, Option } from "effect"
import { Db } from "../../platform/db/db.service.ts"
import type { TodoPatchSchema, TodoSchema } from "./todo.schema.ts"

type Todo = typeof TodoSchema.Type

export class TodoRepo extends Context.Service<
  TodoRepo,
  {
    readonly list: Effect.Effect<ReadonlyArray<Todo>>
    readonly find: (id: string) => Effect.Effect<Option.Option<Todo>>
    readonly insert: (todo: Todo) => Effect.Effect<void>
    readonly update: (id: string, patch: typeof TodoPatchSchema.Type) => Effect.Effect<void>
    readonly remove: (id: string) => Effect.Effect<void>
    readonly doneCount: Effect.Effect<number>
  }
>()("@example/api/TodoRepo") {
  static readonly layer = Layer.effect(
    TodoRepo,
    Effect.gen(function* () {
      const db = yield* Db
      return {
        list: db.all<Todo>("select id, title, done from todos order by created_at"),
        find: (id) => db.first<Todo>("select id, title, done from todos where id = ?", [id]),
        insert: (todo) =>
          db.run("insert into todos (id, title, done) values (?, ?, ?)", [todo.id, todo.title, todo.done]),
        update: (id, patch) =>
          db.run("update todos set title = coalesce(?, title), done = coalesce(?, done) where id = ?", [
            patch.title ?? null,
            patch.done ?? null,
            id
          ]),
        remove: (id) => db.run("delete from todos where id = ?", [id]),
        doneCount: db
          .first<{ readonly count: number }>("select count(*) as count from todos where done = 1")
          .pipe(Effect.map(Option.match({ onNone: () => 0, onSome: (row) => row.count })))
      }
    })
  )
}`

const api = "apps/api/src/feature/todo"
const rule = "apps/api/+reed/repo-files"
const web = "apps/web/src/feature/todo"

const getSource = (path: string): string =>
  Object.entries(sources)
    .find(([key]) => key.endsWith(`/feature-platform/${path}`))?.[1]
    ?.trimEnd() ?? ""

const file = (path: string, kind: string, change: Partial<SessionFile> = {}): SessionFile => ({
  path,
  kind,
  state: "kept",
  code: getSource(path),
  marks: {},
  ...change
})

const marks = (lines: ReadonlyArray<number>, mark: "added" | "removed" = "added"): SessionFile["marks"] =>
  Object.fromEntries(lines.map((line) => [String(line), mark]))

const rest = [
  file(`${rule}/repo.rule-file-kind.ts`, "kind"),
  file(`${rule}/db-in-repos.rule-lint.ts`, "lint"),
  file(`${rule}/repo-files.rule.ts`, "rule"),
  file(`${api}/todo.http-api.ts`, "http-api"),
  file(`${api}/todo-api.make.ts`, "make"),
  file(`${api}/todo.schema.ts`, "schema"),
  file(`${api}/todo.pure.ts`, "pure"),
  file(`${api}/todo.pure.test.ts`, "test"),
  file("apps/api/src/platform/db/db.service.ts", "service"),
  file(`${web}/todo-list.component.ts`, "component"),
  file(`${web}/todo-list.update.ts`, "update"),
  file(`${web}/todo-list.view.ts`, "view"),
  file(`${web}/todo-list.query.ts`, "query"),
  file(`${web}/todo-list.command.ts`, "command")
]

const before = [file(`${api}/todo.service.ts`, "service"), file(`${api}/todo.repo.ts`, "repo"), ...rest]

const serviceDraft = (flagged: boolean) =>
  file(`${api}/todo.service.ts`, "service", {
    state: (flagged && "flagged") || "changed",
    code: serviceWithDb,
    marks: { ...marks([3, 17, 24, 50, 51]), ...marks([2], (flagged && "removed") || "added") }
  })

const helpersDraft = (flagged: boolean) =>
  file(`${api}/todo.helpers.ts`, "no kind", {
    state: (flagged && "flagged") || "added",
    code: helpers,
    marks: marks([1], (flagged && "removed") || "added")
  })

const firstTry = (flagged: boolean) => [
  serviceDraft(flagged),
  helpersDraft(flagged),
  file(`${api}/todo.repo.ts`, "repo"),
  ...rest
]

const serviceFixed = file(`${api}/todo.service.ts`, "service", {
  state: "changed",
  code: serviceWithRepo,
  marks: marks([15, 47, 48])
})

const repoFixed = file(`${api}/todo.repo.ts`, "repo", {
  state: "changed",
  code: repoWithCount,
  marks: marks([15, 33, 34, 35, 36])
})

const serviceOnly = [
  file(`${api}/todo.service.ts`, "service", {
    state: "changed",
    code: serviceWithDb,
    marks: marks([2, 3, 17, 24, 50, 51])
  }),
  file(`${api}/todo.repo.ts`, "repo"),
  ...rest
]

const repoFirst = [serviceDraft(true), helpersDraft(true), repoFixed, ...rest]

const serviceSecond = [serviceFixed, helpersDraft(true), repoFixed, ...rest]

const helpersGone = [
  serviceFixed,
  file(`${api}/todo.helpers.ts`, "no kind", { state: "deleted", code: helpers }),
  repoFixed,
  ...rest
]

const fixed = [serviceFixed, repoFixed, ...rest]

const entry = (
  role: SessionEntry["role"],
  text: string,
  open: string,
  files: ReadonlyArray<SessionFile>,
  clean = true
) => ({
  role,
  text,
  clean,
  open: `${open}`,
  files
})

export const landingSession: Block = {
  _tag: "Session",
  title: "examples/feature-platform",
  entries: [
    entry("user", "Add a count of done todos to TodoService.", `${api}/todo.service.ts`, before),
    entry(
      "agent",
      "I'll query the todos in the service and count them with a small helper.",
      `${api}/todo.service.ts`,
      before
    ),
    entry("edit", "Update(todo.service.ts)\nAdded 6 lines, removed 1 line", `${api}/todo.service.ts`, serviceOnly),
    entry("edit", "Write(todo.helpers.ts)\nWrote 1 line", `${api}/todo.helpers.ts`, firstTry(false)),
    entry(
      "check",
      "apps/api/src/feature/todo/todo.helpers.ts  config/file-kind  Unknown file kind: rename it to a declared kind, or declare one with RuleFileKind.make in a rule.\napps/api/src/feature/todo/todo.service.ts:2  repo-files/db-in-repos  Only a *.repo.ts talks to the database: call the feature's repo instead.\n2 finding(s) from 10 rules",
      `${api}/todo.service.ts`,
      firstTry(true),
      false
    ),
    entry(
      "agent",
      "`todo.helpers.ts` has no kind, and only a `*.repo.ts` may talk to the database. I'll put the count in `TodoRepo` and have the service call it.",
      `${rule}/db-in-repos.rule-lint.ts`,
      firstTry(true)
    ),
    entry("edit", "Update(todo.repo.ts)\nAdded 5 lines, removed 1 line", `${api}/todo.repo.ts`, repoFirst),
    entry("edit", "Update(todo.service.ts)\nAdded 1 line, removed 4 lines", `${api}/todo.service.ts`, serviceSecond),
    entry("edit", "Bash(rm todo.helpers.ts)\nRemoved todo.helpers.ts", `${api}/todo.helpers.ts`, helpersGone),
    entry("check", "0 finding(s) from 10 rules", `${api}/todo.service.ts`, fixed)
  ]
}
