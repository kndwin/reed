import { join } from "node:path"
import { createServer } from "vite"
import { runAdd, scanRegistry } from "../../feature/add/add.build.ts"
import * as RuleVite from "../../feature/dev/rule-vite.build.ts"
import { loadDevState } from "../../feature/dev/dev.build.ts"
import { runDocs, runStaleDocs } from "../../feature/docs/docs.build.ts"
import { runWorkspace } from "../../feature/run/run.build.ts"
import type { FindingSchema } from "../scope/scope.schema.ts"
import { loadWorkspace, scanRoot } from "../workspace/workspace.build.ts"

const usage = `rule <command>

  rule add [id…] [--to <dir>] [--force]   copy rules from the registry into <dir>/+rule/ (no id: list them)
  rule check                              run every rule over the workspace
  rule docs [--check]                     write +rule/<id>/<id>.md from each rule (or fail if stale)
  rule dev [--port <n>]                   open the rule explorer
  rule state                              print the explorer's state as JSON
`

const getFlag = (args: ReadonlyArray<string>, name: string): string | undefined => {
  const i = args.indexOf(name)
  if (i === -1) {
    return undefined
  }
  return args[i + 1]
}

const valueFlags = new Set(["--to", "--port"])

const getPositional = (args: ReadonlyArray<string>): ReadonlyArray<string> =>
  args.filter((a, i) => !a.startsWith("--") && !valueFlags.has(args[i - 1] ?? ""))

const printFindings = (findings: ReadonlyArray<typeof FindingSchema.Type>) => {
  for (const f of findings) {
    const at = (f.line !== undefined && `${f.file}:${f.line}`) || f.file
    console.log(`${at}  ${f.rule}/${f.lint}  ${f.message}`)
  }
}

export const runCli = async (argv: ReadonlyArray<string>, cwd: string): Promise<number> => {
  const [command, ...args] = argv
  if (command === "add") {
    const ids = getPositional(args)
    if (ids.length === 0) {
      console.log(scanRegistry().join("\n"))
      return 0
    }
    const root = scanRoot(cwd)
    const results = runAdd(root, ids, { to: getFlag(args, "--to") ?? "", force: args.includes("--force") })
    for (const r of results) {
      console.log(`${r.status.padEnd(8)} ${r.path}`)
    }
    runDocs(await loadWorkspace(root))
    return Number(results.some((r) => r.status === "unknown"))
  }
  if (command === "check") {
    const workspace = await loadWorkspace(cwd)
    const findings = [...workspace.problems, ...runWorkspace(workspace.ruleSet, workspace.files)]
    printFindings(findings)
    console.log(`${findings.length} finding(s) from ${workspace.ruleSet.rules.length + 1} rules`)
    return Number(findings.length > 0)
  }
  if (command === "docs") {
    const workspace = await loadWorkspace(cwd)
    if (args.includes("--check")) {
      const stale = runStaleDocs(workspace)
      for (const path of stale) {
        console.log(`stale: ${path}`)
      }
      return Number(stale.length > 0)
    }
    for (const path of runDocs(workspace)) {
      console.log(`wrote ${path}`)
    }
    return 0
  }
  if (command === "state") {
    process.stdout.write(JSON.stringify(await loadDevState(cwd)))
    return 0
  }
  if (command === "dev") {
    const root = scanRoot(cwd)
    const server = await createServer({
      root,
      configFile: false,
      appType: "custom",
      plugins: [RuleVite.make({ root, base: "/" })],
      server: {
        port: Number(getFlag(args, "--port") ?? 5199),
        fs: { allow: [root, join(import.meta.dirname, "..", "..", "..")] }
      }
    })
    await server.listen()
    server.printUrls()
    return -1
  }
  console.log(usage)
  return Number(command !== undefined && command !== "help")
}
