import * as RuleLint from "@kndwin/rule/RuleLint"

const isCommandService = (callee: any): boolean =>
  callee?.type === "MemberExpression" && callee.object?.name === "Command" && callee.property?.name === "Service"

export const CommandsInCommandFilesLint = RuleLint.make({
  id: "commands-in-command-files",
  message: "Commands are declared only in a *.command.ts: that's the one place effects run.",
  check: ({ filename, report }) => {
    if (filename.endsWith(".command.ts")) {
      return {}
    }
    return {
      CallExpression: (node) => {
        if (isCommandService(node.callee)) {
          report(node)
        }
      }
    }
  }
})
