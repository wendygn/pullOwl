import type { UseEmblaCarouselType } from "embla-carousel-react";
import type * as React from "react";

export type CarouselApi = UseEmblaCarouselType[1];

type ChartTheme = "light" | "dark";

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    icon?: React.ComponentType;
  } & ({ color?: string; theme?: never } | { color?: never; theme: Record<ChartTheme, string> })
>;
