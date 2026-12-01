import { NodeRuntime, NodeServices } from "@effect/platform-node"
import { Console, Effect } from "effect"
import { Argument, Command, Flag } from "effect/cli"
import { createServer } from "vite"
import { runAdd } from "../../feature/add/add.build.ts"
import { loadDevState } from "../../feature/dev/dev.build.ts"
import * as RuleVite from "../../feature/dev/rule-vite.build.ts"
import { runWorkspace } from "../run/run.build.ts"
import { loadWorkspace, scanRoot } from "../workspace/workspace.build.ts"

const fail = (error: { readonly message: string }) =>
  Console.error(error.message).pipe(Effect.andThen(Effect.sync(() => (process.exitCode = 1))))

const loadCwdWorkspace = Effect.promise(() => loadWorkspace(process.cwd()))

const add = Command.make(
  "add",
  {
    ids: Argument.String("rules").pipe(
      Argument.withDescription(
        "Rules to copy from the registry, e.g. pure-files no-ternary. Leave empty to list them."
      ),
      Argument.variadic()
    ),
    to: Flag.String("to").pipe(
      Flag.withDescription("The folder whose +rule/ gets the rules, relative to the workspace root."),
      Flag.withDefault("")
    ),
    force: Flag.Boolean("force").pipe(
      Flag.withDescription("Replace a rule you already have. Without it, your edits are kept."),
      Flag.withDefault(false)
    )
  },
  (options) =>
    Effect.sync(() => scanRoot(process.cwd())).pipe(
      Effect.flatMap((root) => runAdd({ root, ids: options.ids, to: options.to, force: options.force })),
      Effect.catchTags({ UnknownRuleError: fail })
    )
).pipe(Command.withDescription("Copy rules from the registry into +rule/. They're yours to edit afterwards."))

const check = Command.make("check", {}, () =>
  Effect.gen(function* () {
    const workspace = yield* loadCwdWorkspace
    const findings = [...workspace.problems, ...runWorkspace(workspace.ruleSet, workspace.files)]
    for (const f of findings) {
      yield* Console.log(
        `${[f.file, f.line].filter((x) => x !== undefined).join(":")}  ${f.rule}/${f.lint}  ${f.message}`
      )
    }
    yield* Console.log(`${findings.length} finding(s) from ${workspace.ruleSet.rules.length + 1} rules`)
    if (findings.length > 0) {
      yield* Effect.sync(() => (process.exitCode = 1))
    }
  })
).pipe(Command.withDescription("Run every rule over the workspace."))

const dev = Command.make(
  "dev",
  { port: Flag.Int("port").pipe(Flag.withDescription("The port to serve on."), Flag.withDefault(5199)) },
  ({ port }) =>
    Effect.acquireRelease(
      Effect.promise(async () => {
        const root = scanRoot(process.cwd())
        const server = await createServer({
          root,
          configFile: false,
          appType: "custom",
          plugins: [RuleVite.make({ root, base: "/" })],
          server: { port, fs: { allow: [root, RuleVite.packageDir] } }
        })
        await server.listen()
        server.printUrls()
        return server
      }),
      (server) => Effect.promise(() => server.close())
    ).pipe(Effect.andThen(Effect.never), Effect.scoped)
).pipe(Command.withDescription("Open the rule explorer: every rule, where it applies and what it finds."))

const state = Command.make("state", {}, () =>
  Effect.promise(() => loadDevState(process.cwd())).pipe(
    Effect.flatMap((value) =>
      Effect.callback<void>((resume) => {
        process.stdout.write(JSON.stringify(value), () => resume(Effect.void))
      })
    )
  )
).pipe(Command.withDescription("Print the explorer's state as JSON."))

const rule = Command.make("rule").pipe(
  Command.withDescription("Conventions as code: +rule/ folders whose rules lint and test themselves."),
  Command.withSubcommands([add, check, dev, state])
)

Command.run(rule, { version: "0.0.0" }).pipe(Effect.provide(NodeServices.layer), NodeRuntime.runMain)
