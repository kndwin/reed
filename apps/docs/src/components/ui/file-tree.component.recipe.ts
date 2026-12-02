import * as Recipe from "@weft/design-system/Recipe"
import * as TokenColor from "@weft/design-system/TokenColor"
import { FileTreeParts } from "./file-tree.parts.constant.ts"
import * as Style from "@weft/design-system/Style"
import * as Tokens from "./tokens.ts"

export const FileTreeBaseRecipe = Recipe.make(FileTreeParts)({
  base: {
    root: {
      display: Style.Display.Flex,
      flexDirection: Style.FlexDirection.Column,
      gap: Tokens.Spacing({ value: 1 }),
      width: Style.Length.Fill,
      margin: Style.Length.Zero,
      padding: Style.Length.Zero,
      fontFamily: Tokens.Font.Mono,
      fontSize: Tokens.Text({ value: 1 }),
      color: Tokens.Gray({ value: 12 })
    },
    group: {
      display: Style.Display.Flex,
      flexDirection: Style.FlexDirection.Column,
      gap: Tokens.Spacing({ value: 1 }),
      margin: Style.Length.Zero,
      padding: Style.Length.Zero
    },
    item: { display: Style.Display.Flex, flexDirection: Style.FlexDirection.Column, gap: Tokens.Spacing({ value: 1 }) },
    row: {
      display: Style.Display.Flex,
      alignItems: Style.Align.Center,
      gap: Tokens.Spacing({ value: 2 }),
      width: Style.Length.Fill,
      paddingBlock: Tokens.Spacing({ value: 1 }),
      paddingInline: Tokens.Spacing({ value: 2 }),
      fontFamily: Tokens.Font.Mono,
      fontSize: Tokens.Text({ value: 1 }),
      color: Tokens.Gray({ value: 12 }),
      background: TokenColor.makeAlpha({ color: Tokens.Gray({ value: 1 }), percent: 0 }),
      borderWidth: Style.Length.Zero,
      textAlign: Style.TextAlign.Left,
      transitionDuration: Tokens.Motion.Fast,
      states: {
        hover: { background: Tokens.Gray({ value: 3 }) },
        selected: { background: Tokens.Accent({ value: 3 }), color: Tokens.Accent({ value: 12 }) }
      }
    },
    chevron: {
      width: Tokens.Spacing({ value: 3 }),
      flexShrink: Style.FlexFactor({ value: 0 }),
      color: Tokens.Gray({ value: 11 })
    },
    name: {
      flexGrow: Style.FlexFactor({ value: 1 }),
      minWidth: Style.Length.Zero,
      overflow: Style.Overflow.Hidden,
      whiteSpace: Style.WhiteSpace.NoWrap,
      textOverflow: Style.TextOverflow.Ellipsis
    },
    tag: { flexShrink: Style.FlexFactor({ value: 0 }), color: Tokens.Gray({ value: 11 }) }
  }
})
