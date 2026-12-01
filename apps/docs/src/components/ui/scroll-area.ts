import { getRecipeClasses } from "@weft/engine-html-css/Classes"
import { ScrollArea as KitScrollArea } from "@effect/ui-kit/ScrollArea"
import type * as Recipe from "@weft/design-system/Recipe"
import type { Html } from "@effect/ui/html"
import type { Child, Input } from "@effect/ui/View"
import { Match } from "effect"
import { ScrollAreaWebRecipe } from "./scroll-area.component.recipe.web.ts"

export type ScrollAreaProps = Recipe.Props<typeof ScrollAreaWebRecipe>

export const ScrollArea = <Msg>(
  h: Html.H<Msg>,
  options: ScrollAreaProps & {
    readonly children: ReadonlyArray<Input<Msg, unknown>>
    readonly label?: string | undefined
    readonly key?: string | undefined
    readonly class?: string | undefined
    readonly maxHeight?: string | undefined
  }
): Child<Msg> => {
  const classes = getRecipeClasses({ recipe: ScrollAreaWebRecipe, props: options })
  return KitScrollArea(h, {
    ...Match.value(options.key).pipe(
      Match.when(undefined, () => ({})),
      Match.orElse((key) => ({ key }))
    ),
    view: (scrollArea) =>
      scrollArea
        .root(
          h.div.class(classes.root, options.class).attr(
            "style",
            Match.value(options.maxHeight).pipe(
              Match.when(undefined, () => undefined),
              Match.orElse((height) => `--scroll-area-max-height:${height}`)
            )
          )
        )
        .children(
          scrollArea
            .viewport(h.div.class(classes.viewport).attr("aria-label", options.label))
            .children(scrollArea.content(h.div.class(classes.content)).children(...options.children)),
          scrollArea.scrollbar({ element: h.div.class(classes.scrollbar), thumb: h.div.class(classes.thumb) }),
          scrollArea.scrollbar({
            element: h.div.class(classes.scrollbar),
            thumb: h.div.class(classes.thumb),
            orientation: "horizontal"
          })
        )
  }) as Child<Msg>
}
