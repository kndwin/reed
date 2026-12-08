import { Match } from "effect"
import type { Area, Page, PageInputSchema } from "../content/content.schema.ts"
import { pages } from "./app.constant.ts"
import { AppRoute } from "./app.route.ts"
import type { Mode, ModeChoiceInputSchema, ModeInputSchema } from "./app-search.schema.ts"
import type { PageRouteInputSchema, RouteInputSchema } from "./app.schema.ts"

const getAreaPage = ({ area, id }: { readonly area: Area; readonly id: string }): Page | undefined =>
  pages.find((page) => page.area === area && page.id === id)

const isHomePage = ({ page }: { readonly page: Page }): boolean =>
  page.area === pages[0]?.area && page.id === pages[0]?.id

export const getRoutePage = ({ route }: typeof RouteInputSchema.Type): Page | undefined =>
  AppRoute.match(route, {
    Home: () => pages[0],
    Guide: ({ params }) => getAreaPage({ area: "Guide", id: params.id }),
    Example: ({ params }) => getAreaPage({ area: "Examples", id: params.id }),
    Rule: ({ params }) => getAreaPage({ area: "Rules", id: params.id }),
    Reference: ({ params }) => getAreaPage({ area: "Reference", id: params.id }),
    NotFound: () => undefined
  })

export const getMode = ({ chosen, system }: typeof ModeChoiceInputSchema.Type): Mode => chosen ?? system

export const getOtherMode = ({ mode }: typeof ModeInputSchema.Type): Mode =>
  Match.value(mode).pipe(
    Match.when("light", () => "dark" as const),
    Match.orElse(() => "light" as const)
  )

export const getPageRoute = ({ page, search }: typeof PageRouteInputSchema.Type): AppRoute => {
  const params = { id: page.id }
  return Match.value(page.area).pipe(
    Match.when("Guide", () =>
      Match.value(isHomePage({ page })).pipe(
        Match.when(true, () => AppRoute.Home({ search })),
        Match.orElse(() => AppRoute.Guide({ params, search }))
      )
    ),
    Match.when("Examples", () => AppRoute.Example({ params, search })),
    Match.when("Rules", () => AppRoute.Rule({ params, search })),
    Match.when("Reference", () => AppRoute.Reference({ params, search })),
    Match.exhaustive
  )
}

export const getPagePath = ({ page }: typeof PageInputSchema.Type): string =>
  AppRoute.printPath(getPageRoute({ page, search: {} }))
