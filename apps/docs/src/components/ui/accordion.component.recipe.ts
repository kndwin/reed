import * as Recipe from "@weft/design-system/Recipe"
import * as TokenColor from "@weft/design-system/TokenColor"
import { AccordionParts } from "./accordion.parts.constant.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const AccordionBaseRecipe = Recipe.make(AccordionParts)({
  base: {
    root: {
      width: Style.Length.Fill,
      maxWidth: Tokens.Size.Content,
      fontFamily: Tokens.Font.Body
    },
    header: { margin: Style.Length.Zero },
    trigger: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      justifyContent: Style.Justify.Between,
      gap: Tokens.Spacing({ value: 3 }),
      width: Style.Length.Fill,
      paddingBlock: Tokens.Spacing({ value: 4 }),
      paddingInline: Style.Length.Zero,
      fontFamily: Tokens.Font.Body,
      fontSize: Tokens.Text({ value: 2 }),
      fontWeight: Tokens.Weight.Medium,
      textAlign: Style.TextAlign.Left,
      color: Tokens.Gray({ value: 12 }),
      background: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 1 }), percent: 0 }),
      borderWidth: Style.Length.Zero,
      states: {
        hover: { textDecoration: Style.TextDecoration.Underline },
        disabled: { opacity: Style.Opacity({ value: 0.5 }) }
      }
    },
    icon: { color: Tokens.Gray({ value: 11 }), transitionDuration: Tokens.Motion.Fast },
    panel: {
      overflow: Style.Overflow.Hidden,
      transitionDuration: Tokens.Motion.Fast,
      states: { starting: { height: Style.Length.Zero }, ending: { height: Style.Length.Zero } }
    },
    content: {
      paddingBottom: Tokens.Spacing({ value: 4 }),
      fontSize: Tokens.Text({ value: 2 }),
      lineHeight: Style.LineHeight({ value: 1.6 }),
      color: Tokens.Gray({ value: 11 })
    }
  }
})
