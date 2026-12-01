import { Option } from "effect"
import { assert, describe, it } from "@effect/vitest"
import { AppRoute } from "../src/platform/app/app.route.ts"

describe("AppRoute", () => {
  it("sends the introduction's old guide addresses to the home page, keeping the mode", () => {
    // Arrange
    const urls = ["/guide/overview?mode=dark", "/guide/introduction", "/guide/get-started"]
    // Act
    const hrefs = urls.map((url) => Option.getOrUndefined(Option.map(AppRoute.parse(url), AppRoute.print)))
    // Assert
    assert.deepStrictEqual(hrefs, ["/?mode=dark", "/", "/guide/get-started"])
  })
})
