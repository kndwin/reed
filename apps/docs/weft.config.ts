import * as WeftConfig from "@weft/cli/WeftConfig"

export default WeftConfig.make({
  paths: { ui: "src/components/ui", themes: "src/platform/theme" },
  platforms: ["web"]
})
