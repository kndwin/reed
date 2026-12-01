#!/usr/bin/env bun
import { runCli } from "../src/platform/cli/cli.build.ts"

const code = await runCli(process.argv.slice(2), process.cwd())
if (code >= 0) {
  process.exit(code)
}
