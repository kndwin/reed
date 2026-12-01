import { dirname, join } from "node:path"
import picomatch from "picomatch"
import type { ReedConfig } from "./reed-config.make.ts"
import * as Rule from "../rule/rule.make.ts"
import * as RuleDescription from "../rule/rule-description.make.ts"
import * as RuleLint from "../rule/rule-lint.make.ts"
import { getSourceLocation } from "../scope/scope.pure.ts"
import { mapPathToPosix } from "./config.pure.map.ts"

const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/

const getLayoutGlobs = (config: ReedConfig): ReadonlyArray<string> =>
  config.layout.src.map((pattern) => pattern.replaceAll("<name>", "*"))

const getFeature = (path: string): string | undefined => path.match(/\/src\/feature\/([^/]+)\//)?.[1]

const getSrcRoot = (path: string): string | undefined => path.match(/^(.*\/src)\//)?.[1]

export const makeLayoutLint = (config: ReedConfig) =>
  RuleLint.make({
    id: "layout",
    message: `src/ holds only ${config.layout.src.join(", ")}.`,
    tree: ({ files }) => {
      const globs = getLayoutGlobs(config)
      return files.filter((file) => {
        const location = getSourceLocation({ config, file })
        return location?.sourceDir === "src" && !picomatch.isMatch(location.within, [...globs])
      })
    }
  })

export const makeNamingLint = (config: ReedConfig) =>
  RuleLint.make({
    id: "naming",
    message: "File and folder names are kebab-case.",
    tree: ({ files, kindOf }) =>
      files.flatMap((file) => {
        const location = getSourceLocation({ config, file })
        if (config.layout.naming === "any" || location === undefined) {
          return []
        }
        const segments = location.within.split("/")
        const name = segments.at(-1) ?? ""
        const kind = kindOf(file)
        const stem = (kind?.suffix !== undefined && name.slice(0, -kind.suffix.length)) || name.replace(/\.tsx?$/, "")
        const bad = [...segments.slice(0, -1), ...stem.split(".")].find((s) => s !== "" && !kebab.test(s))
        if (bad === undefined || kind?.name !== undefined) {
          return []
        }
        return [{ file, message: `"${bad}" isn't kebab-case.` }]
      })
  })

export const makeFileKindLint = (config: ReedConfig) =>
  RuleLint.make({
    id: "file-kind",
    message: "Every source file is a declared file kind.",
    tree: ({ files, kindOf }) =>
      files
        .filter((file) => config.fileKinds.strict && kindOf(file) === undefined)
        .map((file) => ({
          file,
          message: "Unknown file kind: rename it to a declared kind, or declare one with RuleFileKind.make in a rule."
        }))
  })

export const makeFeatureIsolationLint = (config: ReedConfig) =>
  RuleLint.make({
    id: "feature-isolation",
    message: "A feature never imports another feature: move shared code to platform/.",
    check: ({ filename, report }) => {
      const own = getFeature(filename)
      if (!config.layout.features.isolated || own === undefined) {
        return {}
      }
      return {
        ImportDeclaration: (node) => {
          const source = String(node.source?.value ?? "")
          if (!source.startsWith(".")) {
            return
          }
          const target = mapPathToPosix({ path: join(dirname(filename), source) })
          const other = getFeature(target)
          const allowed = config.layout.features.except.some((suffix) => target.endsWith(suffix))
          if (other !== undefined && other !== own && getSrcRoot(target) === getSrcRoot(filename) && !allowed) {
            report(node, `This feature (${own}) imports the ${other} feature.`)
          }
        }
      }
    }
  })

export const make = (config: ReedConfig): Rule.Rule =>
  Rule.make({
    id: "config",
    description: RuleDescription.make({
      title: "Workspace assumptions",
      category: "Workspace",
      summary: "The structural assumptions in `reed.config.ts`, checked across the whole workspace.",
      points: [
        `Source lives in ${config.workspace.sourceDirs.map((d) => `\`${d}/\``).join(" and ")} of each workspace root: ${config.workspace.roots.map((r) => `\`${r}\``).join(", ")}.`,
        ...((config.workspace.include.length > 0 && [
          `Also governed: ${config.workspace.include.map((g) => `\`${g}\``).join(", ")}. Layout and naming checks apply to source dirs only.`
        ]) ||
          []),
        `\`src/\` holds only ${config.layout.src.map((p) => `\`${p}\``).join(", ")}.`,
        `Names are ${config.layout.naming}.`,
        `${(config.fileKinds.strict && "Every source file must be a declared file kind.") || "Files of unknown kinds are allowed."}`,
        `${(config.layout.features.isolated && "A feature never imports another feature.") || "Features may import each other."}`,
        "A rule lives in a flat `+reed/<id>/` folder: `<id>.rule.ts` exports one `Rule.make(…)`, and each file kind and lint it uses has its own `<kind>.rule-file-kind.ts` or `<lint>.rule-lint.ts`."
      ]
    }),
    linting: [
      makeLayoutLint(config),
      makeNamingLint(config),
      makeFileKindLint(config),
      makeFeatureIsolationLint(config)
    ]
  })
