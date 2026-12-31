import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

type Point = [x: number, y: number];

const LAYOUTS = {
  tall: {
    size: [460, 560],
    page: "left-[80px] top-0 w-[300px] h-[290px]",
    cards: [
      "left-0 top-[350px] w-[200px] h-[116px]",
      "left-[244px] top-[336px] w-[216px] h-[132px]",
      "left-[116px] top-[504px] w-[190px] h-[56px]",
    ],
    lines: [
      [[180, 290], [100, 350]],
      [[280, 290], [352, 336]],
      [[230, 290], [222, 504]],
    ] as [Point, Point][],
    vertical: true,
  },
  wide: {
    size: [1040, 400],
    page: "left-[345px] top-[60px] w-[350px] h-[270px]",
    cards: [
      "left-[30px] top-[70px] w-[220px] h-[104px]",
      "left-[790px] top-[40px] w-[220px] h-[132px]",
      "left-[776px] top-[290px] w-[200px] h-[56px]",
    ],
    lines: [
      [[345, 160], [250, 122]],
      [[695, 140], [790, 106]],
      [[695, 260], [776, 318]],
    ] as [Point, Point][],
    vertical: false,
  },
};

const curve = ([x1, y1]: Point, [x2, y2]: Point, vertical: boolean) => {
  if (vertical) {
    const my = (y1 + y2) / 2;
    return `M${x1} ${y1} C${x1} ${my} ${x2} ${my} ${x2} ${y2}`;
  }
  const mx = (x1 + x2) / 2;
  return `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
};

const Todo = ({ done, children }: { done?: boolean; children: string }) => (
  <li className="flex items-center gap-2">
    <span
      className={cn(
        "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border",
        done && "border-ink bg-ink text-background"
      )}
    >
      {done && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}
    </span>
    <span className={cn(done && "text-muted-foreground line-through")}>
      {children}
    </span>
  </li>
);

interface CanvasSceneProps {
  layout: keyof typeof LAYOUTS;
  /** "filled" is a canvas in use; "blank" is one waiting for a first page. */
  state?: "filled" | "blank";
}

/** Decorative: one page and the pages nested inside it, laid out on a canvas. */
const CanvasScene = ({ layout, state = "filled" }: CanvasSceneProps) => {
  const { size, page, cards, lines, vertical } = LAYOUTS[layout];
  const [width, height] = size;
  const blank = state === "blank";

  const card = (index: number) => ({
    className: cn(
      "absolute rounded-lg p-4 text-[13px] leading-snug animate-rise",
      blank
        ? "border border-dashed border-foreground/20"
        : "border bg-card shadow-[0_1px_2px_hsl(240_10%_8%/0.04),0_8px_24px_-12px_hsl(240_10%_8%/0.12)]",
      cards[index]
    ),
    style: { animationDelay: `${250 + index * 120}ms` },
  });

  return (
    <div
      aria-hidden="true"
      className="relative shrink-0 select-none text-left"
      style={{ width, height }}
    >
      <svg
        className="absolute inset-0 z-10"
        width={width}
        height={height}
        fill="none"
      >
        {lines.map(([from, to], i) => (
          <g key={to.join()} className={blank ? "text-foreground/25" : "text-ink"}>
            <path
              d={curve(from, to, vertical)}
              stroke="currentColor"
              strokeWidth={1.25}
              // A filled canvas draws its lines; a blank one has them dashed
              {...(blank
                ? { strokeDasharray: "4 5", className: "animate-appear" }
                : {
                    pathLength: 1,
                    strokeDasharray: 1,
                    className: "animate-draw",
                  })}
              style={{ animationDelay: `${700 + i * 120}ms` }}
            />
            <circle
              cx={to[0]}
              cy={to[1]}
              r={3}
              fill="currentColor"
              className="animate-appear"
              style={{ animationDelay: `${1000 + i * 120}ms` }}
            />
          </g>
        ))}
      </svg>

      <div
        className={cn(
          "absolute animate-rise rounded-xl border bg-card p-7 shadow-[0_1px_2px_hsl(240_10%_8%/0.05),0_24px_48px_-24px_hsl(240_10%_8%/0.22)]",
          page
        )}
      >
        {blank ? (
          <>
            <p className="flex items-center text-2xl font-medium tracking-tight text-foreground/25">
              <span className="mr-0.5 h-7 w-[2px] animate-caret bg-ink" />
              Untitled
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Start typing, or press{" "}
              <kbd className="rounded border bg-muted px-1.5 py-0.5 font-sans text-xs">
                /
              </kbd>{" "}
              for blocks.
            </p>
          </>
        ) : (
          <>
            <p className="text-2xl font-medium tracking-tight">
              Autumn in Kyoto
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Ten days, no fixed plan. Walk in the mornings, write in the
              afternoons, eat well at night.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm">
              <Todo done>Book the train from Tokyo</Todo>
              <Todo done>Ask Mei about the tea house</Todo>
              <Todo>Leave two days empty</Todo>
            </ul>
          </>
        )}
      </div>

      <div {...card(0)}>
        {!blank && (
          <>
            <p className="font-medium">Where to stay</p>
            <p className="mt-1.5 text-muted-foreground">
              Something small near the river, with a desk by the window.
            </p>
          </>
        )}
      </div>
      <div {...card(1)}>
        {!blank && (
          <>
            <p className="mb-2.5 font-medium">Packing</p>
            <ul className="space-y-2">
              <Todo done>Good shoes</Todo>
              <Todo>Film, 3 rolls</Todo>
              <Todo>One book, not four</Todo>
            </ul>
          </>
        )}
      </div>
      <div {...card(2)}>
        {!blank && <p className="font-medium">Places Mei loves</p>}
      </div>
    </div>
  );
};

export default CanvasScene;
