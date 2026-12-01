import type * as Recipe from "@weft/design-system/Recipe"
import { getRecipeClasses } from "@weft/engine-html-css/Classes"
import { ToggleGroup as KitToggleGroup } from "@effect/ui-kit/ToggleGroup"
import type { Html } from "@effect/ui/html"
import type { Child } from "@effect/ui/View"
import { Match } from "effect"
import { ToggleWebRecipe } from "./toggle.component.recipe.web.ts"
import { ToggleGroupWebRecipe } from "./toggle-group.component.recipe.web.ts"

export type ToggleGroupProps = Recipe.Props<typeof ToggleWebRecipe>

export const ToggleGroup = <Msg>(
  h: Html.H<Msg>,
  options: ToggleGroupProps & {
    readonly label: string
    readonly items: ReadonlyArray<{
      readonly value: string
      readonly label: string
      readonly disabled?: boolean | undefined
    }>
    readonly value: ReadonlyArray<string>
    readonly onToggle: (event: { readonly value: ReadonlyArray<string> }) => NoInfer<Msg> | undefined
    readonly multiple?: boolean | undefined
    readonly orientation?: "horizontal" | "vertical" | undefined
    readonly disabled?: boolean | undefined
    readonly key?: string | undefined
  }
): Child<Msg> => {
  const classes = getRecipeClasses({ recipe: ToggleGroupWebRecipe, props: {} })
  const item = getRecipeClasses({ recipe: ToggleWebRecipe, props: options })
  return KitToggleGroup(h, {
    ...Match.value(options.key).pipe(
      Match.when(undefined, () => ({})),
      Match.orElse((key) => ({ key }))
    ),
    props: {
      value: options.value,
      items: options.items,
      multiple: options.multiple,
      orientation: options.orientation,
      disabled: options.disabled
    },
    onEmit: options.onToggle,
    view: (group) =>
      group
        .root(h.div.class(classes.root).attr("aria-label", options.label))
        .children(
          ...options.items.map((entry) =>
            group.item({ element: h.button.class(item.root), value: entry.value }).children(entry.label)
          )
        )
  }) as Child<Msg>
}
