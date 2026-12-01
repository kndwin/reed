import { NodeRuntime, NodeServices } from "@effect/platform-node"
import { Console, Effect, Option } from "effect"
import { Argument, Command, Flag } from "effect/cli"
import { createServer } from "vite"
import { runAdd } from "../../feature/add/add.build.ts"
import { runDocsServer, runDocsWrite } from "../../feature/docs/docs.build.ts"
import { runCoverage, runExamples } from "../examples/examples.build.ts"
import { loadState, packageDir } from "../state/state.build.ts"
import * as ReedVite from "../../feature/dev/reed-vite.build.ts"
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
      Flag.withDescription("The folder whose +reed/ gets the rules, relative to the workspace root."),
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
).pipe(Command.withDescription("Copy rules from the registry into +reed/. They're yours to edit afterwards."))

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

const test = Command.make("test", {}, () =>
  Effect.gen(function* () {
    const workspace = yield* loadCwdWorkspace
    const { ruleSet } = workspace
    const failures: Array<string> = workspace.problems.map((p) => `${p.file}  ${p.rule}/${p.lint}  ${p.message}`)
    let count = 0
    for (const loaded of ruleSet.rules) {
      const results = runExamples(ruleSet, loaded)
      count += results.length
      for (const result of results.filter((r) => !r.ok)) {
        const name = result.example.title ?? `example ${result.index + 1}`
        const found = result.findings.map((f) => `${f.rule}/${f.lint}`).join(", ") || "nothing"
        const wanted = (result.expected !== undefined && `${loaded.rule.id}/${result.expected}`) || "no findings"
        failures.push(`${loaded.file}  ${name}: expected ${wanted}, found ${found}`)
      }
      if (ruleSet.config.rules.examples === "every-lint-flagged") {
        for (const coverage of runCoverage(loaded, results).filter((c) => !c.ok)) {
          failures.push(`${loaded.file}  no bad example flags ${loaded.rule.id}/${coverage.lint}`)
        }
      }
    }
    for (const failure of failures) {
      yield* Console.log(failure)
    }
    yield* Console.log(`${failures.length} failure(s) from ${count} examples in ${ruleSet.rules.length} rules`)
    if (failures.length > 0) {
      yield* Effect.sync(() => (process.exitCode = 1))
    }
  })
).pipe(Command.withDescription("Run every rule's examples, and check each lint has a bad example that it flags."))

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
          plugins: [ReedVite.make({ root, base: "/" })],
          server: { port, fs: { allow: [root, packageDir] } }
        })
        await server.listen()
        server.printUrls()
        return server
      }),
      (server) => Effect.promise(() => server.close())
    ).pipe(Effect.andThen(Effect.never), Effect.scoped)
).pipe(Command.withDescription("Open the rule explorer: every rule, where it applies and what it finds."))

const docs = Command.make(
  "docs",
  {
    port: Flag.Int("port").pipe(Flag.withDescription("The port to serve on."), Flag.withDefault(5200)),
    out: Flag.String("out").pipe(
      Flag.withDescription("Write the site as static HTML to this folder instead of serving it."),
      Flag.optional
    )
  },
  ({ port, out }) => {
    const root = scanRoot(process.cwd())
    if (Option.isSome(out)) {
      return Effect.promise(() => runDocsWrite({ root, out: out.value })).pipe(
        Effect.flatMap((written) => Console.log(`Wrote ${written.pages} pages to ${written.out}`))
      )
    }
    return Effect.acquireRelease(
      Effect.promise(() => runDocsServer({ root, port })),
      (server) => Effect.promise(() => server.close())
    ).pipe(
      Effect.tap((server) => Console.log(`reed docs: ${server.url}`)),
      Effect.andThen(Effect.never),
      Effect.scoped
    )
  }
).pipe(Command.withDescription("Your rules as a handbook: served live, or written out as static HTML with --out."))

const state = Command.make("state", {}, () =>
  Effect.promise(() => loadState(process.cwd())).pipe(
    Effect.flatMap((value) =>
      Effect.callback<void>((resume) => {
        process.stdout.write(JSON.stringify(value), () => resume(Effect.void))
      })
    )
  )
).pipe(Command.withDescription("Print the explorer's state as JSON."))

const rule = Command.make("reed").pipe(
  Command.withDescription("Conventions as code: +reed/ folders whose rules lint and test themselves."),
  Command.withSubcommands([add, check, test, dev, docs, state])
)

Command.run(rule, { version: "0.0.0" }).pipe(Effect.provide(NodeServices.layer), NodeRuntime.runMain)
