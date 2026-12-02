import * as Recipe from "@weft/design-system/Recipe"
import * as TokenColor from "@weft/design-system/TokenColor"
import * as Variant from "@weft/design-system/Variant"
import { ControlSizeSchema } from "./scales.ts"
import { SelectParts } from "./select.parts.constant.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const SelectBaseRecipe = Recipe.make(SelectParts)({
  base: {
    root: { display: Style.Display.InlineFlex, width: Style.Length.Fill, maxWidth: Tokens.Size.Field },
    trigger: {
      display: Style.Display.InlineFlex,
      alignItems: Style.Align.Center,
      justifyContent: Style.Justify.Between,
      gap: Tokens.Spacing({ value: 2 }),
      width: Style.Length.Fill,
      paddingInline: Tokens.Spacing({ value: 3 }),
      fontFamily: Tokens.Font.Body,
      fontSize: Tokens.Text({ value: 2 }),
      color: Tokens.Gray({ value: 12 }),
      background: Tokens.Gray({ value: 1 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 }),
      transitionDuration: Tokens.Motion.Fast,
      states: {
        hover: { borderColor: Tokens.Gray({ value: 11 }) },
        open: { borderColor: Tokens.Accent({ value: 9 }) },
        placeholder: { color: Tokens.Gray({ value: 11 }) },
        disabled: { opacity: Style.Opacity({ value: 0.5 }) }
      }
    },
    value: {
      overflow: Style.Overflow.Hidden,
      textOverflow: Style.TextOverflow.Ellipsis,
      whiteSpace: Style.WhiteSpace.NoWrap
    },
    icon: { color: Tokens.Gray({ value: 11 }), fontSize: Tokens.Text({ value: 1 }) },
    positioner: {
      margin: Style.Length.Zero,
      padding: Style.Length.Zero,
      borderWidth: Style.Length.Zero,
      background: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 1 }), percent: 0 }),
      overflow: Style.Overflow.Visible
    },
    popup: {
      padding: Tokens.Spacing({ value: 1 }),
      fontFamily: Tokens.Font.Body,
      fontSize: Tokens.Text({ value: 2 }),
      color: Tokens.Gray({ value: 12 }),
      background: Tokens.Gray({ value: 1 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 })
    },
    item: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      justifyContent: Style.Justify.Between,
      gap: Tokens.Spacing({ value: 2 }),
      paddingBlock: Tokens.Spacing({ value: 2 }),
      paddingInline: Tokens.Spacing({ value: 2 }),
      states: {
        highlighted: { background: Tokens.Gray({ value: 3 }) },
        selected: { fontWeight: Tokens.Weight.Semibold },
        disabled: { opacity: Style.Opacity({ value: 0.5 }) }
      }
    },
    itemText: { display: Style.Display.Flex, alignItems: Style.Align.Center, gap: Tokens.Spacing({ value: 2 }) },
    itemSwatch: {
      flexShrink: Style.FlexFactor({ value: 0 }),
      width: Tokens.Spacing({ value: 3 }),
      height: Tokens.Spacing({ value: 3 }),
      borderWidth: Tokens.Stroke.Border,
      borderStyle: Style.BorderStyle.Solid,
      borderColor: Tokens.Gray({ value: 6 })
    },
    itemIcon: {
      flexShrink: Style.FlexFactor({ value: 0 }),
      width: Tokens.Spacing({ value: 4 }),
      height: Tokens.Spacing({ value: 4 })
    },
    indicator: { color: Tokens.Accent({ value: 9 }) }
  },
  variants: {
    size: Variant.make(
      ControlSizeSchema,
      {
        1: { trigger: { height: Tokens.Size.Control1 } },
        2: { trigger: { height: Tokens.Size.Control2 } }
      },
      { default: "2" }
    )
  }
})
