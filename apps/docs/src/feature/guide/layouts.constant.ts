import type { Page } from "../../platform/content/content.schema.ts"

const componentParts: Record<string, string> = import.meta.glob(
  "../../../../../+reed/component-parts/*.rule-file-kind.ts",
  {
    eager: true,
    query: "?raw",
    import: "default"
  }
)

const getComponentKind = (name: string): string =>
  Object.entries(componentParts).find(([path]) => path.endsWith(`/${name}.rule-file-kind.ts`))?.[1] ?? ""

const repoKindSource = `import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const RepoFileKind = RuleFileKind.make({
  suffix: ".repo.ts",
  exports: { all: /^[A-Z]\\w*Repo$/, expected: "…Repo" }
})`

const dbInReposLintSource = `import * as RuleLint from "@kndwin/reed/RuleLint"

export const DbInReposLint = RuleLint.make({
  id: "db-in-repos",
  message: "Only a *.repo.ts talks to the database: call the feature's repo instead.",
  check: ({ filename, kind, report }) => {
    if (kind?.suffix === ".repo.ts" || filename.includes("/src/platform/")) {
      return {}
    }
    return {
      ImportDeclaration: (node) => {
        if (String(node.source?.value ?? "").includes("/platform/db/")) {
          report(node)
        }
      }
    }
  }
})`

const repoRuleSource = `import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { DbInReposLint } from "./db-in-repos.rule-lint.ts"
import { RepoFileKind } from "./repo.rule-file-kind.ts"

export const RepoFilesRule = Rule.make({
  id: "repo-files",
  description: RuleDescription.make({
    title: "Repo files",
    category: "Server · Effect",
    summary: "A \`*.repo.ts\` is the only place a feature reads or writes the database. Services call repos, never \`Db\`.",
    examples: [
      RuleExample.make({
        file: "apps/api/src/feature/order/order.repo.ts",
        code: \`
          import { Db } from "../../platform/db/db.service.ts"
        \`
      }),
      RuleExample.make({
        title: "a service querying the database",
        file: "apps/api/src/feature/order/order.service.ts",
        code: \`
          import { Db } from "../../platform/db/db.service.ts"
        \`,
        flags: DbInReposLint
      })
    ]
  }),
  fileKinds: [RepoFileKind],
  linting: [DbInReposLint]
})`

const dddConfigSource = `import * as ReedConfig from "@kndwin/reed/ReedConfig"

export default ReedConfig.make({
  workspace: { roots: ["apps/*"], sourceDirs: ["src"] },
  layout: {
    src: ["main.ts", "domain/<name>/**", "application/<name>/**", "infrastructure/<name>/**", "interface/<name>/**"]
  }
})`

const entityKindSource = `import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const EntityFileKind = RuleFileKind.make({
  suffix: ".entity.ts",
  pure: true,
  exports: { all: /^[A-Z]\\w*$/, expected: "a PascalCase entity" }
})`

const useCaseKindSource = `import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const UseCaseFileKind = RuleFileKind.make({
  suffix: ".use-case.ts",
  exports: { all: /^[a-z]\\w*$/, expected: "a camelCase use case, such as placeOrder" }
})`

const adapterKindSource = `import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const AdapterFileKind = RuleFileKind.make({
  suffix: ".adapter.ts",
  exports: { all: /^[A-Z]\\w*Live$/, expected: "…Live, a Layer for a port" }
})`

const directionLintSource = `import * as RuleLint from "@kndwin/reed/RuleLint"

const layers = ["domain", "application", "infrastructure", "interface"]

const getLayer = (path: string): number => layers.findIndex((layer) => path.includes(\`/src/\${layer}/\`))

export const DependencyDirectionLint = RuleLint.make({
  id: "dependency-direction",
  message: "Dependencies point inward: domain ← application ← infrastructure and interface.",
  check: ({ filename, report }) => {
    const own = getLayer(filename)
    if (own === -1) {
      return {}
    }
    return {
      ImportDeclaration: (node) => {
        const source = String(node.source?.value ?? "")
        const target = layers.findIndex((layer) => source.includes(\`/\${layer}/\`))
        if (target > own && own < 2) {
          report(node, \`The \${layers[own]} layer imports from \${layers[target]}.\`)
        }
      }
    }
  }
})`

const dddRuleSource = `import * as Rule from "@kndwin/reed/Rule"
import * as RuleDescription from "@kndwin/reed/RuleDescription"
import * as RuleExample from "@kndwin/reed/RuleExample"
import { AdapterFileKind } from "./adapter.rule-file-kind.ts"
import { DependencyDirectionLint } from "./dependency-direction.rule-lint.ts"
import { EntityFileKind } from "./entity.rule-file-kind.ts"
import { EventFileKind } from "./event.rule-file-kind.ts"
import { RepositoryFileKind } from "./repository.rule-file-kind.ts"
import { UseCaseFileKind } from "./use-case.rule-file-kind.ts"
import { ValueFileKind } from "./value.rule-file-kind.ts"

export const DddLayersRule = Rule.make({
  id: "ddd-layers",
  description: RuleDescription.make({
    title: "DDD layers",
    category: "Server · Effect",
    summary:
      "\`domain/\` holds entities, value objects, events and repository ports, and depends on nothing. \`application/\` holds use cases. \`infrastructure/\` and \`interface/\` hold the adapters and the API.",
    examples: [
      RuleExample.make({
        file: "apps/orders/src/application/place-order/place-order.use-case.ts",
        code: \`
          import { OrderRepository } from "../../domain/order/order.repository.ts"
        \`
      }),
      RuleExample.make({
        title: "the domain reaching for a database",
        file: "apps/orders/src/domain/order/order.entity.ts",
        code: \`
          import { OrderRepositoryLive } from "../../infrastructure/order/order.adapter.ts"
        \`,
        flags: DependencyDirectionLint
      })
    ]
  }),
  fileKinds: [EntityFileKind, ValueFileKind, EventFileKind, RepositoryFileKind, UseCaseFileKind, AdapterFileKind],
  linting: [DependencyDirectionLint]
})`

export const layoutsPage: Page = {
  id: "layouts",
  area: "Guide",
  section: "Concepts",
  title: "Example layouts",
  lead: "Three codebases, three sets of folders and kinds. The folders live in `reed.config.ts`, and the kinds live in `+reed/` folders next to the code they describe.",
  intro: [
    {
      _tag: "Text",
      text: "Every layout here was run through `reed check`. It's clean as shown, and the findings under each one are what reed printed when we broke it on purpose. Take the one closest to your codebase, then add and drop kinds until each file's name says what it holds."
    }
  ],
  sections: [
    {
      heading: "An effect-ui client",
      blocks: [
        {
          _tag: "Text",
          text: "An `@effect/ui` component is split into one file per part, so the parts that must stay pure are their own kinds. `update` and `view` are pure: they can't fetch, read `window` or start a timer. Effects go in commands and queries, which the update asks for by name. This is the layout of the todo client in this repo."
        },
        {
          _tag: "Code",
          language: "plain",
          title: "apps/web/",
          code: `+reed/
  component-parts/          component, update, view, command, query kinds
  service-files/            the service kind
src/
  main.ts                   entry      mounts the app
  feature/todo/
    todo-list.component.ts  component  wires the parts together
    todo-list.schema.ts     schema     Model and Message
    todo-list.update.ts     update     pure: model and message → next model
    todo-list.view.ts       view       pure: model → html
    todo-list.command.ts    command    …Command: the effects update can run
    todo-list.query.ts      query      …Query: data the view reads, cached
    todo-list.pure.ts       pure       getVisibleTodos, getRemainingLabel
    todo-list.pure.test.ts  test
  platform/api/
    todo-client.service.ts  service    the HTTP client features share`
        },
        {
          _tag: "Files",
          files: [
            { name: "update.rule-file-kind.ts", code: getComponentKind("update"), language: "ts" },
            { name: "view.rule-file-kind.ts", code: getComponentKind("view"), language: "ts" },
            { name: "command.rule-file-kind.ts", code: getComponentKind("command"), language: "ts" },
            { name: "query.rule-file-kind.ts", code: getComponentKind("query"), language: "ts" }
          ]
        },
        {
          _tag: "Code",
          language: "shell",
          title: "a fetch in a view",
          code: `src/feature/todo/todo-list.view.ts:63  pure-files/no-ambient
  \`fetch\` is an ambient effect. Take it as a parameter.`
        }
      ]
    },
    {
      heading: "A server with services and repos",
      blocks: [
        {
          _tag: "Text",
          text: "An Effect server laid out as `feature/` and `platform/`, the default `layout.src`. Each feature has an API contract, a service with the business rules and a repo that owns its queries. `platform/` holds what features share, the database client, and the server that puts them together. A repo kind and one lint keep SQL out of everything except repos."
        },
        {
          _tag: "Code",
          language: "plain",
          title: "apps/api/",
          code: `+reed/
  http-api-files/       the http-api kind
  service-files/        the service kind
  repo-files/           the repo kind, and the db-in-repos lint
src/
  main.ts               entry     runs the server Layer
  feature/order/
    order.http-api.ts   http-api  OrderGroup, OrderApi: the contract
    order-api.make.ts   make      the handlers, calling OrderService
    order.service.ts    service   OrderService: the business rules
    order.repo.ts       repo      OrderRepo: the only file that queries
    order.schema.ts     schema    Order, OrderNotFoundError
    order.pure.ts       pure      getOrderTotal
    order.pure.test.ts  test
  feature/customer/
    customer.repo.ts    repo      CustomerRepo
  platform/db/
    db.service.ts       service   Db: the SQL client
  platform/server/
    server.make.ts      make      every feature's Layer, plus Db`
        },
        {
          _tag: "Files",
          files: [
            { name: "repo.rule-file-kind.ts", code: repoKindSource, language: "ts" },
            { name: "db-in-repos.rule-lint.ts", code: dbInReposLintSource, language: "ts" },
            { name: "repo-files.rule.ts", code: repoRuleSource, language: "ts" }
          ]
        },
        {
          _tag: "Code",
          language: "shell",
          title: "a service querying the database, and a feature importing another",
          code: `src/feature/order/order.service.ts:2  repo-files/db-in-repos
  Only a *.repo.ts talks to the database:
  call the feature's repo instead.
src/feature/order/order.service.ts:2  config/feature-isolation
  This feature (order) imports the customer feature.
src/feature/order/order.utils.ts  config/file-kind
  Unknown file kind: rename it to a declared kind,
  or declare one with RuleFileKind.make in a rule.`
        },
        {
          _tag: "Text",
          text: "When two features need the same thing, it moves to `platform/`. When something has to put features together, like the server, it lives in `platform/` too, and it's allowed to import them."
        }
      ]
    },
    {
      heading: "A server with DDD layers",
      blocks: [
        {
          _tag: "Text",
          text: "Domain-driven design swaps `feature/` and `platform/` for layers. `layout.src` names the layer folders, so any other folder in `src/` fails `config/layout`. One rule declares a kind for each building block, and a lint keeps dependencies pointing inward."
        },
        {
          _tag: "Code",
          language: "plain",
          title: "apps/orders/",
          code: `src/
  main.ts                    entry
  domain/order/
    order.entity.ts          entity      Order: identity and invariants
    order.value.ts           value       Money
    order.event.ts           event       OrderPlacedEvent
    order.repository.ts      repository  OrderRepository: the port, no SQL
    order.schema.ts          schema      OrderStatus, OrderNotFoundError
    order.pure.ts            pure        getPlaceable
    order.pure.test.ts       test
  application/place-order/
    place-order.use-case.ts  use-case    placeOrder
  infrastructure/order/
    order.adapter.ts         adapter     OrderRepositoryLive: the port, implemented
  interface/http/
    order.http-api.ts        http-api    OrderApi: the contract
    http.make.ts             make        the handlers, wired to the adapters`
        },
        {
          _tag: "Table",
          head: ["kind", "layer", "promises"],
          rows: [
            ["`*.entity.ts`", "domain", "pure; one PascalCase entity"],
            ["`*.value.ts`", "domain", "pure; PascalCase value objects"],
            ["`*.event.ts`", "domain", "pure; exports named `…Event`"],
            ["`*.repository.ts`", "domain", "pure; the port, named `…Repository`"],
            ["`*.use-case.ts`", "application", "camelCase use cases, such as `placeOrder`"],
            ["`*.adapter.ts`", "infrastructure", "a Layer for a port, named `…Live`"]
          ]
        },
        {
          _tag: "Files",
          files: [
            { name: "reed.config.ts", code: dddConfigSource, language: "ts" },
            { name: "entity.rule-file-kind.ts", code: entityKindSource, language: "ts" },
            { name: "use-case.rule-file-kind.ts", code: useCaseKindSource, language: "ts" },
            { name: "adapter.rule-file-kind.ts", code: adapterKindSource, language: "ts" },
            { name: "dependency-direction.rule-lint.ts", code: directionLintSource, language: "ts" },
            { name: "ddd-layers.rule.ts", code: dddRuleSource, language: "ts" }
          ]
        },
        {
          _tag: "Code",
          language: "shell",
          title: "the domain importing an adapter, and a helpers file",
          code: `src/domain/order/order.entity.ts:2  ddd-layers/dependency-direction
  The domain layer imports from infrastructure.
src/domain/order/order.helpers.ts  config/file-kind
  Unknown file kind: rename it to a declared kind,
  or declare one with RuleFileKind.make in a rule.`
        },
        {
          _tag: "Notice",
          text: "`layout.features.isolated` is about `feature/` folders, so it has nothing to check here. The `dependency-direction` lint takes its place, and it's an ordinary `check` lint you can change."
        }
      ]
    },
    {
      heading: "Choosing your kinds",
      blocks: [
        {
          _tag: "List",
          items: [
            "Start from the registry: `pure`, `schema`, `constant`, `make`, `build` and `test` fit almost any TypeScript codebase.",
            "Add a kind for each role a file plays that you'd explain to a new teammate: a view, a repo, a use case. If you can't say what it promises, it isn't a kind yet.",
            "Make a kind `pure` when it should be testable without effects. That's where most bugs are cheapest to find.",
            "Put each kind in the `+reed/` of the folder it belongs to. A repo kind for one server shouldn't exist in the web app.",
            "Let a lint hold the line between kinds, like `db-in-repos` or `dependency-direction`. The kinds give it something to read."
          ]
        }
      ]
    }
  ]
}
