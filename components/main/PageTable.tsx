"use client";
import Link from "next/link";
import { useState } from "react";
import { FileText, Globe, MoreHorizontal, Star } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import PageMenu from "@/components/documents/PageMenu";
import { formatEdited, getAncestors, getEditedAt, Page } from "@/lib/pages";

const FILTERS = [
  { label: "All", test: () => true, empty: "" },
  {
    label: "Favorites",
    test: (page: Page) => !!page.isFavorite,
    empty: "Star a page and it will show up here and in the sidebar.",
  },
  {
    label: "Published",
    test: (page: Page) => page.isPublished,
    empty: "Pages you publish to the web will be listed here.",
  },
];

const PAGE_SIZE = 10;

const PageTable = ({ pages }: { pages: Page[] }) => {
  const [filter, setFilter] = useState(FILTERS[0]);
  const [showAll, setShowAll] = useState(false);

  const matching = pages.filter(filter.test);
  const visible = showAll ? matching : matching.slice(0, PAGE_SIZE);

  return (
    <div>
      <div role="group" aria-label="Filter pages" className="-ml-2.5 flex gap-1 pb-2">
        {FILTERS.map((item) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={item === filter}
            onClick={() => setFilter(item)}
            className={cn(
              "h-8 rounded-md px-2.5 text-sm text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-md:h-11",
              item === filter && "bg-foreground/[0.07] font-medium text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {matching.length === 0 && (
        <p className="border-t py-8 text-muted-foreground">{filter.empty}</p>
      )}
      <ul key={filter.label} className="animate-appear border-t">
        {visible.map((page) => (
          <li
            key={page._id}
            className="group relative flex h-12 items-center gap-3 border-b transition-colors hover:bg-foreground/[0.03]"
          >
            <span className="flex w-5 shrink-0 justify-center">
              {page.icon ?? (
                <FileText className="h-4 w-4 text-muted-foreground" />
              )}
            </span>
            {/* The link covers the row; the menu sits above it */}
            <Link
              href={`/documents/${page._id}`}
              className="min-w-0 truncate outline-hidden after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {page.title}
            </Link>
            {page.isFavorite && (
              <Star aria-label="Favorite" className="h-3.5 w-3.5 shrink-0 fill-ink text-ink" />
            )}
            {page.isPublished && (
              <Globe aria-label="Published" className="h-3.5 w-3.5 shrink-0 text-ink" />
            )}
            <span className="ml-auto max-w-[30%] shrink-0 truncate pl-2 text-sm text-muted-foreground max-md:hidden">
              {getAncestors(pages, page)
                .map((ancestor) => ancestor.title)
                .join(" / ")}
            </span>
            <span className="shrink-0 text-right text-sm tabular-nums text-muted-foreground max-md:ml-auto md:w-28">
              {formatEdited(getEditedAt(page))}
            </span>
            <PageMenu page={page}>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Options for ${page.title}`}
                className="relative z-10 h-8 w-8 shrink-0 text-muted-foreground"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </PageMenu>
          </li>
        ))}
      </ul>
      {matching.length > PAGE_SIZE && (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 mt-3 text-muted-foreground"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show fewer" : `Show all ${matching.length} pages`}
        </Button>
      )}
    </div>
  );
};

export default PageTable;
