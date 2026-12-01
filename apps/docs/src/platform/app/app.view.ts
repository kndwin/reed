import type { Html } from "@effect/ui/html"
import { Match } from "effect"
import { Button, ButtonLink } from "../../components/ui/button.ts"
import { Layout, LayoutContent, LayoutHeader, LayoutPanel, LayoutSlot } from "../../components/ui/layout.ts"
import { ScrollArea } from "../../components/ui/scroll-area.ts"
import { Section } from "../../components/ui/section.ts"
import { HStack, VStack } from "../../components/ui/stack.ts"
import { Text } from "../../components/ui/text.ts"
import { getAreaPages, getNeighbours, getSections } from "../content/content.pure.ts"
import { type Area, AreaSchema, type Hero, type Page } from "../content/content.schema.ts"
import { Logo } from "../logo/logo.fragment.ts"
import { Blocks, Inline } from "../ui/blocks.fragment.ts"
import type { AppDef } from "./app.component.ts"
import { pages, repoUrl } from "./app.constant.ts"
import { AppRoute } from "./app.route.ts"
import { type AppModel, AppMessageSchema as Msg } from "./app.schema.ts"

type H = Html.H<typeof Msg.Type>

const inArea = (area: Area, id: string): Page | undefined => pages.find((page) => page.area === area && page.id === id)

const findPage = (route: AppRoute): Page | undefined =>
  AppRoute.match(route, {
    Home: () => pages[0],
    Guide: ({ params }) => inArea("Guide", params.id),
    Rule: ({ params }) => inArea("Rules", params.id),
    Reference: ({ params }) => inArea("Reference", params.id),
    NotFound: () => undefined
  })

const getHref = (model: AppModel, page: Page): string => {
  const search = model.route.search
  const params = { id: page.id }
  return AppRoute.print(
    Match.value(page.area).pipe(
      Match.when("Guide", () =>
        Match.value(page === pages[0]).pipe(
          Match.when(true, () => AppRoute.Home({ search })),
          Match.orElse(() => AppRoute.Guide({ params, search }))
        )
      ),
      Match.when("Rules", () => AppRoute.Rule({ params, search })),
      Match.when("Reference", () => AppRoute.Reference({ params, search })),
      Match.exhaustive
    )
  )
}

const PageLink = (h: H, model: AppModel, page: Page, label: string, current: boolean, fill = true) =>
  ButtonLink(h.a.attr("href", getHref(model, page)).attr("aria-current", (current && "page") || undefined), {
    tone: "ghost",
    size: "1",
    fill
  }).children(label)

const getArea = (page: Page | undefined): Area => page?.area ?? "Guide"

const AreaTabs = (h: H, model: AppModel, current: Page | undefined) =>
  HStack(h.nav, { gap: "1", wrap: true })
    .attr("aria-label", "Areas")
    .children(
      ...AreaSchema.literals.map((area) =>
        ButtonLink(
          h.a
            .attr("href", getHref(model, getAreaPages({ pages, area })[0] ?? pages[0]!))
            .attr("aria-current", (getArea(current) === area && "page") || undefined),
          { tone: "ghost", size: "1" }
        ).children(area)
      )
    )

const Sidebar = (h: H, model: AppModel, current: Page | undefined) => {
  const areaPages = getAreaPages({ pages, area: getArea(current) })
  return Section(h.div, { gap: "6", pad: "6" }).children(
    LayoutSlot(h.div, { show: "narrow" }).children(AreaTabs(h, model, current)),
    ...getSections({ pages: areaPages }).map((section) =>
      VStack(h.div, { gap: "1" }).children(
        Text(h.div, { size: "1", weight: "semibold", tone: "muted", caps: true }).children(section),
        ...areaPages
          .filter((page) => page.section === section)
          .map((page) => PageLink(h, model, page, page.title, page === current))
      )
    )
  )
}

const Header = (h: H, model: AppModel, current: Page | undefined) =>
  LayoutHeader(h.header).children(
    HStack(h.div, { gap: "2", align: "center" }).children(
      LayoutSlot(h.div, { show: "narrow" }).children(
        Button(h, {
          size: "1",
          tone: "ghost",
          onPress: Msg.ToggledMenu(),
          label: (model.menu && "Close menu") || "Open menu",
          children: (model.menu && "✕") || "☰"
        })
      ),
      ButtonLink(h.a.attr("href", AppRoute.print(AppRoute.Home({ search: model.route.search }))), {
        tone: "ghost"
      }).children(Logo(h, 20), Text(h.span, { weight: "semibold" }).children("reed")),
      LayoutSlot(h.div, { show: "wide" }).children(AreaTabs(h, model, current))
    ),
    HStack(h.div, { gap: "2", align: "center", justify: "end" }).children(
      Button(h, {
        size: "1",
        onPress: Msg.PressedMode(),
        label: (model.route.search.mode === "light" && "Dark mode") || "Light mode",
        children: (model.route.search.mode === "light" && "☾") || "☀"
      }),
      LayoutSlot(h.div, { show: "wide" }).children(
        Text(h.a, { size: "2", tone: "muted" }).attr("href", repoUrl).attr("target", "_blank").children("GitHub")
      )
    )
  )

const Pager = (h: H, model: AppModel, page: Page) => {
  const { previous, next } = getNeighbours({ pages: getAreaPages({ pages, area: page.area }), id: page.id })
  return HStack(h.nav, { justify: "between", gap: "3" }).children(
    (previous !== undefined && PageLink(h, model, previous, `← ${previous.title}`, false, false)) || h.span,
    (next !== undefined && PageLink(h, model, next, `${next.title} →`, false, false)) || h.span
  )
}

const PageHeader = (h: H, page: Page) =>
  VStack(h.header, { gap: "2" }).children(
    Text(h.div, { size: "2", tone: "muted", weight: "medium" }).children(page.section),
    Text(h.h1, { size: "6", weight: "semibold" }).children(page.title),
    Text(h.p, { size: "4", tone: "muted" }).children(...Inline(h, page.lead))
  )

const HeroHeader = (h: H, model: AppModel, hero: Hero) =>
  VStack(h.header, { gap: "4", align: "center" })
    .attr("style", "padding:48px 0 8px;text-align:center")
    .children(
      Logo(h, 72),
      Text(h.h1, { size: "6", weight: "semibold" }).attr("style", "font-size:3rem;line-height:1").children(hero.name),
      Text(h.p, { size: "5", weight: "medium" }).children(hero.tagline),
      HStack(h.div, { gap: "2", justify: "center", wrap: true }).children(
        ...hero.actions.map((action) =>
          ButtonLink(h.a.attr("href", getHref(model, inArea(action.area, action.id) ?? pages[0]!)), {
            tone: (action.primary && "primary") || "neutral"
          }).children(action.label)
        )
      )
    )

const Content = (h: H, model: AppModel, page: Page | undefined) =>
  Match.value(page).pipe(
    Match.when(undefined, () =>
      VStack(h.div, { gap: "4" }).children(
        Text(h.h1, { size: "6", weight: "semibold" }).children("Not found"),
        Text(h.p, { size: "4", tone: "muted" }).children("There's no page at this address."),
        PageLink(h, model, pages[0]!, "Back to the introduction", false)
      )
    ),
    Match.orElse((found) =>
      VStack(h.article, { gap: "8" })
        .attr("style", "max-width:52rem")
        .children(
          Match.value(found.hero).pipe(
            Match.when(undefined, () => PageHeader(h, found)),
            Match.orElse((hero) => HeroHeader(h, model, hero))
          ),
          ...Blocks(h, `${found.id}-intro`, found.intro),
          ...found.sections.map((section, index) =>
            VStack(h.section, { gap: "4" }).children(
              Text(h.h2, { size: "5", weight: "semibold" }).children(section.heading),
              ...Blocks(h, `${found.id}-${index}`, section.blocks)
            )
          ),
          ...((found.hero === undefined && [Pager(h, model, found)]) || [])
        )
    )
  )

export const view = (def: typeof AppDef) =>
  def.view((h, model) => {
    const page = findPage(model.route)
    return Layout(h.div)
      .attr("data-theme", "reed")
      .attr("data-mode", model.route.search.mode)
      .children(
        Header(h, model, page),
        LayoutPanel(h.nav, { side: "start", flush: true, drawer: true, collapse: !model.menu })
          .attr("aria-label", "Pages")
          .children(ScrollArea(h, { key: "sidebar", bare: true, label: "Pages", children: [Sidebar(h, model, page)] })),
        LayoutContent(h.main).children(Content(h, model, page))
      )
  })
