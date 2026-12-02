import type { Page } from "../../platform/content/content.schema.ts"
import { getWorkspaceFiles } from "./examples.pure.ts"

const sources: Record<string, string> = import.meta.glob(["../../../../../examples/**/*.ts", "!**/node_modules/**"], {
  eager: true,
  query: "?raw",
  import: "default"
})

const notes: Record<string, string> = {
  "reed.config.ts": "where source lives, and which folders src/ may hold",
  "apps/web/src/main.ts": "mounts the app with its queries and commands",
  "apps/web/src/feature/todo/todo-list.component.ts": "wires the parts together",
  "apps/web/src/feature/todo/todo-list.schema.ts": "Model and Message",
  "apps/web/src/feature/todo/todo-list.update.ts": "pure: a message and the model give the next model",
  "apps/web/src/feature/todo/todo-list.view.ts": "pure: the model gives html",
  "apps/web/src/feature/todo/todo-list.command.ts": "the effects update can ask for",
  "apps/web/src/feature/todo/todo-list.query.ts": "data the view reads, cached",
  "apps/web/src/feature/todo/todo-list.pure.ts": "logic the view uses, tested",
  "apps/web/src/platform/api/todo-client.service.ts": "the HTTP client features share",
  "apps/api/src/main.ts": "runs the server Layer",
  "apps/api/src/feature/todo/todo.http-api.ts": "the contract the client imports",
  "apps/api/src/feature/todo/todo-api.make.ts": "the handlers, calling TodoService",
  "apps/api/src/feature/todo/todo.service.ts": "the business rules",
  "apps/api/src/feature/todo/todo.repo.ts": "the only file that queries todos",
  "apps/api/src/feature/todo/todo.schema.ts": "Todo, its drafts, patches and errors",
  "apps/api/src/feature/todo/todo.pure.ts": "logic the service uses, tested",
  "apps/api/src/feature/user/user.repo.ts": "another feature's repo",
  "apps/api/src/platform/db/db.service.ts": "the SQL client, shared by every repo",
  "apps/api/src/platform/server/server.make.ts": "puts the features and Db together",
  "apps/orders/src/main.ts": "serves the HTTP interface",
  "apps/orders/src/domain/order/order.entity.ts": "Order: identity and invariants",
  "apps/orders/src/domain/order/order.value.ts": "Money",
  "apps/orders/src/domain/order/order.event.ts": "OrderPlacedEvent",
  "apps/orders/src/domain/order/order.repository.ts": "the port: an interface, no storage",
  "apps/orders/src/domain/order/order.schema.ts": "OrderStatus and OrderNotFoundError",
  "apps/orders/src/domain/order/order.pure.ts": "domain logic, tested",
  "apps/orders/src/application/place-order/place-order.use-case.ts": "one thing the system does",
  "apps/orders/src/infrastructure/order/order.adapter.ts": "the port, implemented",
  "apps/orders/src/interface/http/order.http-api.ts": "the contract",
  "apps/orders/src/interface/http/http.make.ts": "handlers wired to use cases and adapters"
}

const registryRules = [
  "+reed/pure-files",
  "+reed/schema-files",
  "+reed/test-files",
  "+reed/make-files",
  "+reed/constant-files"
]

const overview: Page = {
  id: "overview",
  area: "Examples",
  section: "Start",
  title: "Overview",
  lead: "Real workspaces, with their folders, file kinds and rules. Click a file to read it.",
  intro: [
    {
      _tag: "Text",
      text: "Each example is a workspace in `examples/` in the reed repo, with its own `reed.config.ts` and `+reed/` folders. CI runs `reed check` and `reed test` on every one of them, so what you read here passes."
    },
    {
      _tag: "Table",
      head: ["example", "layout", "kinds it adds"],
      rows: [
        ["effect-ui client", "`feature/` and `platform/`", "component, update, view, command, query, service"],
        ["Services and repos", "`feature/` and `platform/`", "http-api, service, repo"],
        [
          "A server with DDD layers",
          "`domain/`, `application/`, `infrastructure/`, `interface/`",
          "entity, value, event, repository, use-case, adapter, http-api"
        ]
      ]
    },
    {
      _tag: "Text",
      text: "All three start from the same registry rules: `pure-files`, `schema-files`, `test-files`, `make-files` and `constant-files`, copied in with `reed add`. Their folders are collapsed in each explorer."
    }
  ],
  sections: [
    {
      heading: "Choosing your kinds",
      blocks: [
        {
          _tag: "List",
          items: [
            "Start from the registry: `pure`, `schema`, `constant`, `make`, `build` and `test` fit almost any TypeScript codebase.",
            "Add a kind for each role a file plays that you'd explain to a new teammate: a view, a repo, a use case. If you can't say what it promises, it isn't a kind yet.",
            "Make a kind `pure` when it should be testable without effects. That's where most bugs are cheapest to find.",
            "Put each kind in the `+reed/` of the folder it belongs to. A repo kind for the server shouldn't exist in the web app.",
            "Let a lint hold the line between kinds, like `db-in-repos` or `dependency-direction`. The kinds give it something to read."
          ]
        }
      ]
    }
  ]
}

const effectUi: Page = {
  id: "effect-ui-client",
  area: "Examples",
  section: "Layouts",
  title: "effect-ui client",
  lead: "An Effect UI (`effect/ui`) component is split into one file per part, so the parts that must stay pure are their own kinds.",
  intro: [
    {
      _tag: "Explorer",
      title: "examples/feature-platform",
      files: getWorkspaceFiles({ sources, notes, workspace: "feature-platform", skip: ["apps/api/"] }),
      open: "apps/web/src/feature/todo/todo-list.update.ts",
      collapsed: registryRules
    }
  ],
  sections: [
    {
      heading: "The kinds",
      blocks: [
        {
          _tag: "Table",
          head: ["kind", "promises", "declared in"],
          rows: [
            ["`*.component.ts`", "wires model, update and view together", "`apps/web/+reed/component-parts/`"],
            ["`*.update.ts`", "pure, exports `update`", "`apps/web/+reed/component-parts/`"],
            ["`*.view.ts`", "pure, exports `view`", "`apps/web/+reed/component-parts/`"],
            [
              "`*.command.ts`",
              "exports `…Command`s: the effects update can ask for",
              "`apps/web/+reed/component-parts/`"
            ],
            ["`*.query.ts`", "exports `…Query`s and their invalidation tags", "`apps/web/+reed/component-parts/`"],
            ["`*.service.ts`", "one `Context.Service` and its Layers", "`+reed/service-files/`"]
          ]
        },
        {
          _tag: "Text",
          text: "`update` and `view` are pure, so they can't fetch, read `window` or start a timer. Effects live in commands and queries, which the update asks for by name. The kinds live in `apps/web/+reed/`, so they don't exist in the server."
        }
      ]
    },
    {
      heading: "What it catches",
      blocks: [
        {
          _tag: "Code",
          language: "shell",
          title: "a fetch in a view",
          code: `apps/web/src/feature/todo/todo-list.view.ts:8  pure-files/no-ambient
  \`fetch\` is an ambient effect. Take it as a parameter.`
        }
      ]
    }
  ]
}

const servicesAndRepos: Page = {
  id: "services-and-repos",
  area: "Examples",
  section: "Layouts",
  title: "Services and repos",
  lead: "An Effect server laid out as `feature/` and `platform/`. Each feature has a contract, a service with the business rules and a repo that owns its queries.",
  intro: [
    {
      _tag: "Explorer",
      title: "examples/feature-platform",
      files: getWorkspaceFiles({ sources, notes, workspace: "feature-platform", skip: ["apps/web/"] }),
      open: "apps/api/src/feature/todo/todo.repo.ts",
      collapsed: registryRules
    }
  ],
  sections: [
    {
      heading: "The kinds",
      blocks: [
        {
          _tag: "Table",
          head: ["kind", "promises", "declared in"],
          rows: [
            [
              "`*.http-api.ts`",
              "pure: the `…Group`s and `…Api` the client imports",
              "`apps/api/+reed/http-api-files/`"
            ],
            ["`*.service.ts`", "one `Context.Service`: the business rules", "`+reed/service-files/`"],
            [
              "`*.repo.ts`",
              "one `…Repo`, and the only kind that may import `platform/db/`",
              "`apps/api/+reed/repo-files/`"
            ],
            ["`*.make.ts`", "exports `make`: the handlers, the server", "`+reed/make-files/`"]
          ]
        },
        {
          _tag: "Text",
          text: "`platform/` holds what features share, the database client, and the server that puts the features together. A feature never imports another feature: when two need the same thing, it moves to `platform/`."
        }
      ]
    },
    {
      heading: "What it catches",
      blocks: [
        {
          _tag: "Code",
          language: "shell",
          title: "a service querying the database, a feature importing another, and a utils file",
          code: `apps/api/src/feature/todo/todo.service.ts:2  repo-files/db-in-repos
  Only a *.repo.ts talks to the database: call the feature's repo instead.
apps/api/src/feature/todo/todo.service.ts:3  config/feature-isolation
  This feature (todo) imports the user feature.
apps/api/src/feature/todo/todo.utils.ts  config/file-kind
  Unknown file kind: rename it to a declared kind,
  or declare one with RuleFileKind.make in a rule.`
        }
      ]
    }
  ]
}

const dddLayers: Page = {
  id: "ddd-layers",
  area: "Examples",
  section: "Layouts",
  title: "DDD layers",
  lead: "Domain-driven design swaps `feature/` and `platform/` for layers. One rule declares a kind for each building block, and a lint keeps dependencies pointing inward.",
  intro: [
    {
      _tag: "Explorer",
      title: "examples/ddd",
      files: getWorkspaceFiles({ sources, notes, workspace: "ddd", skip: [] }),
      open: "+reed/ddd-layers/dependency-direction.rule-lint.ts",
      collapsed: registryRules
    }
  ],
  sections: [
    {
      heading: "The kinds",
      blocks: [
        {
          _tag: "Table",
          head: ["kind", "layer", "promises"],
          rows: [
            ["`*.entity.ts`", "domain", "pure; one PascalCase entity"],
            ["`*.value.ts`", "domain", "pure; PascalCase value objects"],
            ["`*.event.ts`", "domain", "pure; exports named `…Event`"],
            ["`*.repository.ts`", "domain", "pure; the port, named `…Repository`"],
            ["`*.use-case.ts`", "application", "camelCase use cases, such as `placeOrder`"],
            ["`*.adapter.ts`", "infrastructure", "a Layer for a port, named `…Live`"],
            ["`*.http-api.ts`", "interface", "pure; the `…Group`s and `…Api`"]
          ]
        },
        {
          _tag: "Text",
          text: "`layout.src` in `reed.config.ts` names the four layer folders, so any other folder in `src/` fails `config/layout`. `layout.features.isolated` is about `feature/` folders, so it has nothing to check here: the `dependency-direction` lint takes its place."
        }
      ]
    },
    {
      heading: "What it catches",
      blocks: [
        {
          _tag: "Code",
          language: "shell",
          title: "the domain importing an adapter, a helpers file, and a feature/ folder",
          code: `apps/orders/src/domain/order/order.entity.ts:2  ddd-layers/dependency-direction
  The domain layer imports from infrastructure.
apps/orders/src/domain/order/order.helpers.ts  config/file-kind
  Unknown file kind: rename it to a declared kind,
  or declare one with RuleFileKind.make in a rule.
apps/orders/src/feature/x/x.constant.ts  config/layout
  src/ holds only main.ts, domain/<name>/**, application/<name>/**,
  infrastructure/<name>/**, interface/<name>/**.`
        }
      ]
    }
  ]
}

export const examplePages: ReadonlyArray<Page> = [overview, effectUi, servicesAndRepos, dddLayers]
