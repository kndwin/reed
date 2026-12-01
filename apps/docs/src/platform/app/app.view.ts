import type { Html } from "@effect/ui/html"
import { Match } from "effect"
import { Button, ButtonLink } from "../../components/ui/button.ts"
import { Layout, LayoutContent, LayoutHeader, LayoutPanel, LayoutSlot } from "../../components/ui/layout.ts"
import { ScrollArea } from "../../components/ui/scroll-area.ts"
import { Section } from "../../components/ui/section.ts"
import { HStack, VStack } from "../../components/ui/stack.ts"
import { Text } from "../../components/ui/text.ts"
import { getGroups, getNeighbours } from "../content/content.pure.ts"
import type { Page } from "../content/content.schema.ts"
import { Logo } from "../logo/logo.fragment.ts"
import { Blocks, Inline } from "../ui/blocks.fragment.ts"
import type { AppDef } from "./app.component.ts"
import { pages, repoUrl } from "./app.constant.ts"
import { AppRoute } from "./app.route.ts"
import { type AppModel, AppMessageSchema as Msg } from "./app.schema.ts"

type H = Html.H<typeof Msg.Type>

const findPage = (route: AppRoute): Page | undefined =>
  AppRoute.match(route, {
    Home: () => pages[0],
    Guide: ({ params }) => pages.find((page) => page.group === "Guide" && page.id === params.id),
    Rule: ({ params }) => pages.find((page) => page.group !== "Guide" && page.id === params.id),
    NotFound: () => undefined
  })

const getHref = (model: AppModel, page: Page): string => {
  const search = model.route.search
  return AppRoute.print(
    Match.value(page.group).pipe(
      Match.when("Guide", () => AppRoute.Guide({ params: { id: page.id }, search })),
      Match.orElse(() => AppRoute.Rule({ params: { id: page.id }, search }))
    )
  )
}

const PageLink = (h: H, model: AppModel, page: Page, label: string, current: boolean) =>
  ButtonLink(h.a.attr("href", getHref(model, page)).attr("aria-current", (current && "page") || undefined), {
    tone: "ghost",
    size: "1",
    fill: true
  }).children(label)

const Sidebar = (h: H, model: AppModel, current: Page | undefined) =>
  Section(h.div, { gap: "6", pad: "6" }).children(
    ...getGroups({ pages }).map((group) =>
      VStack(h.div, { gap: "1" }).children(
        Text(h.div, { size: "1", weight: "semibold", tone: "muted", caps: true }).children(group),
        ...pages
          .filter((page) => page.group === group)
          .map((page) => PageLink(h, model, page, page.title, page === current))
      )
    )
  )

const getArea = (page: Page | undefined): string => (page?.group === "Guide" && "Guide") || "Rules"

const AreaTabs = (h: H, model: AppModel, current: Page | undefined) =>
  HStack(h.nav, { gap: "1" })
    .attr("aria-label", "Areas")
    .children(
      ...["Guide", "Rules"].map((area) =>
        ButtonLink(
          h.a
            .attr("href", getHref(model, pages.find((page) => getArea(page) === area) ?? pages[0]!))
            .attr("aria-current", (getArea(current) === area && "page") || undefined),
          { tone: "ghost", size: "1" }
        ).children(area)
      )
    )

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
  const { previous, next } = getNeighbours({ pages, id: page.id })
  return HStack(h.nav, { justify: "between", gap: "3" }).children(
    (previous !== undefined && PageLink(h, model, previous, `← ${previous.title}`, false)) || h.span,
    (next !== undefined && PageLink(h, model, next, `${next.title} →`, false)) || h.span
  )
}

const Content = (h: H, model: AppModel, page: Page | undefined) =>
  Match.value(page).pipe(
    Match.when(undefined, () =>
      VStack(h.div, { gap: "4" }).children(
        Text(h.h1, { size: "6", weight: "semibold" }).children("Not found"),
        Text(h.p, { size: "4", tone: "muted" }).children("There's no page at this address."),
        PageLink(h, model, pages[0]!, "Back to the start", false)
      )
    ),
    Match.orElse((found) =>
      VStack(h.article, { gap: "8" })
        .attr("style", "max-width:52rem")
        .children(
          VStack(h.header, { gap: "2" }).children(
            Text(h.div, { size: "2", tone: "muted", weight: "medium" }).children(found.group),
            Text(h.h1, { size: "6", weight: "semibold" }).children(found.title),
            Text(h.p, { size: "4", tone: "muted" }).children(...Inline(h, found.lead))
          ),
          ...Blocks(h, `${found.id}-intro`, found.intro),
          ...found.sections.map((section, index) =>
            VStack(h.section, { gap: "4" }).children(
              Text(h.h2, { size: "5", weight: "semibold" }).children(section.heading),
              ...Blocks(h, `${found.id}-${index}`, section.blocks)
            )
          ),
          Pager(h, model, found)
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
