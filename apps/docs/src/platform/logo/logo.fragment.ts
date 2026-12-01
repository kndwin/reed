import type { Html } from "@effect/ui/html"

const threadsPath = "M12 4.5V27.5M20 4.5V27.5"

export const Logo = <Msg>(h: Html.H<Msg>, size: number) =>
  h.svg
    .attr("viewBox", "0 0 32 32")
    .attr("width", String(size))
    .attr("height", String(size))
    .attr("fill", "none")
    .attr("stroke-width", "3.2")
    .attr("stroke-linecap", "round")
    .attr("aria-hidden", "true")
    .children(
      h.path.attr("d", threadsPath).attr("stroke", "var(--gray-9)"),
      h.rect
        .attr("x", "5")
        .attr("y", "10.5")
        .attr("width", "22")
        .attr("height", "11")
        .attr("rx", "3.5")
        .attr("stroke", "var(--gray-12)")
    )
