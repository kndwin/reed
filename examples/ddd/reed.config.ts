import * as ReedConfig from "@kndwin/reed/ReedConfig"

export default ReedConfig.make({
  workspace: { roots: ["apps/*"], sourceDirs: ["src"] },
  layout: {
    src: ["main.ts", "domain/<name>/**", "application/<name>/**", "infrastructure/<name>/**", "interface/<name>/**"]
  }
})
