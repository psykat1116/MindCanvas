import { cn } from "@/lib/utils";
import Illustration from "@/components/Illustration";

interface StatusPageProps {
  /** "missing" has empty slots around it; "broken" has cut connections. */
  kind: "missing" | "broken";
  title: string;
  description: string;
  /** Buttons that lead somewhere useful. */
  children: React.ReactNode;
}

const NEIGHBOURS = [
  {
    card: "left-[-220px] top-[70px] h-[104px] w-[140px]",
    line: "M0 200 C-40 200 -40 122 -80 122",
    end: [-80, 122],
  },
  {
    card: "left-[520px] top-[36px] h-[116px] w-[140px]",
    line: "M440 160 C480 160 480 94 520 94",
    end: [520, 94],
  },
  {
    card: "left-[510px] top-[330px] h-[60px] w-[140px]",
    line: "M440 290 C475 290 475 360 510 360",
    end: [510, 360],
  },
];

/** Bad news, told as a page on the canvas like any other. */
const StatusPage = ({ kind, title, description, children }: StatusPageProps) => {
  const isMissing = kind === "missing";

  return (
    <div className="canvas-dots @container flex min-h-full items-center justify-center overflow-hidden bg-sidebar px-4 py-20">
      <div className="relative w-full max-w-[440px]">
        <div aria-hidden="true" className="hidden @4xl:block">
          <svg
            width={440}
            height={400}
            fill="none"
            className={cn(
              "absolute left-0 top-0 overflow-visible",
              isMissing ? "text-foreground/25" : "text-ink"
            )}
          >
            {NEIGHBOURS.map(({ line, end: [x, y] }, i) => (
              <g
                key={line}
                className="animate-appear"
                style={{ animationDelay: `${400 + i * 120}ms` }}
              >
                <path
                  d={line}
                  stroke="currentColor"
                  strokeWidth={1.25}
                  {...(isMissing
                    ? { strokeDasharray: "4 5" }
                    : // Drawn, then a gap, then drawn again
                      { pathLength: 1, strokeDasharray: "0.34 0.3 0.36" })}
                />
                <circle cx={x} cy={y} r={3} fill="currentColor" />
              </g>
            ))}
          </svg>
          {NEIGHBOURS.map(({ card }, i) => (
            <div
              key={card}
              className={cn(
                "absolute animate-rise rounded-lg p-4",
                isMissing
                  ? "border border-dashed border-foreground/20"
                  : "border bg-card",
                card
              )}
              style={{ animationDelay: `${250 + i * 120}ms` }}
            >
              {!isMissing && (
                <>
                  <div className="h-2 w-3/5 rounded-full bg-foreground/15" />
                  <div className="mt-3 h-2 rounded-full bg-foreground/[0.07]" />
                </>
              )}
            </div>
          ))}
        </div>

        <div className="relative flex animate-rise flex-col items-center rounded-xl border bg-card px-6 pb-9 pt-8 text-center shadow-[0_1px_2px_hsl(240_10%_8%/0.05),0_24px_48px_-24px_hsl(240_10%_8%/0.22)] sm:px-10">
          <Illustration
            name={isMissing ? "Documents" : "Error"}
            className="h-auto w-64 max-w-full"
          />
          <h1 className="mt-7 text-balance text-2xl font-medium tracking-[-0.03em]">
            {title}
          </h1>
          <p className="mt-2.5 text-pretty leading-relaxed text-muted-foreground">
            {description}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusPage;
