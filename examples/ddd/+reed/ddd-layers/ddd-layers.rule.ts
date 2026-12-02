import * as Rule from "@kndwin/reed/Rule"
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
      "`domain/` holds entities, value objects, events and repository ports, and depends on nothing. `application/` holds use cases. `infrastructure/` and `interface/` hold the adapters and the API.",
    examples: [
      RuleExample.make({
        file: "apps/orders/src/application/place-order/place-order.use-case.ts",
        code: `
          import { OrderRepository } from "../../domain/order/order.repository.ts"
        `
      }),
      RuleExample.make({
        title: "the domain reaching for a database",
        file: "apps/orders/src/domain/order/order.entity.ts",
        code: `
          import { OrderRepositoryLive } from "../../infrastructure/order/order.adapter.ts"
        `,
        flags: DependencyDirectionLint
      })
    ]
  }),
  fileKinds: [EntityFileKind, ValueFileKind, EventFileKind, RepositoryFileKind, UseCaseFileKind, AdapterFileKind],
  linting: [DependencyDirectionLint]
})
