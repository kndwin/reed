import * as Recipe from "@weft/design-system/Recipe"
import * as Variant from "@weft/design-system/Variant"
import { OrientationSchema } from "./scales.ts"
import { NavigationMenuParts } from "./navigation-menu.parts.constant.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const NavigationMenuBaseRecipe = Recipe.make(NavigationMenuParts)({
  base: {
    root: { fontFamily: Tokens.Font.Body },
    list: {
      display: Style.Display.Flex,
      gap: Tokens.Spacing({ value: 1 }),
      margin: Style.Length.Zero,
      padding: Style.Length.Zero
    },
    link: {
      display: Style.Display.InlineFlex,
      alignItems: Style.Align.Center,
      paddingBlock: Tokens.Spacing({ value: 2 }),
      paddingInline: Tokens.Spacing({ value: 3 }),
      fontSize: Tokens.Text({ value: 2 }),
      fontWeight: Tokens.Weight.Medium,
      color: Tokens.Gray({ value: 11 }),
      textDecoration: Style.TextDecoration.None,
      transitionDuration: Tokens.Motion.Fast,
      states: {
        hover: { color: Tokens.Gray({ value: 12 }), background: Tokens.Gray({ value: 3 }) },
        active: { color: Tokens.Gray({ value: 12 }), background: Tokens.Gray({ value: 3 }) }
      }
    }
  },
  variants: {
    orientation: Variant.make(
      OrientationSchema,
      {
        horizontal: { list: { flexDirection: Style.FlexDirection.Row } },
        vertical: { list: { flexDirection: Style.FlexDirection.Column } }
      },
      { default: "horizontal" }
    )
  }
})
