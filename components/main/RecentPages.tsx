import Link from "next/link";
import Image from "next/image";
import { FileText } from "lucide-react";

import { formatEdited, getEditedAt, getSnippet, Page } from "@/lib/pages";

const RecentPages = ({ pages }: { pages: Page[] }) => (
  <ul className="-mx-6 flex snap-x mask-r-from-[calc(100%-24px)] scroll-px-6 gap-3 overflow-x-auto px-6 pb-4 pt-1 [scrollbar-width:none]">
    {pages.map((page) => (
      <li key={page._id} className="w-48 shrink-0 snap-start">
        <Link
          href={`/documents/${page._id}`}
          className="flex h-52 flex-col overflow-hidden rounded-xl border bg-card outline-hidden transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-foreground/25 hover:shadow-[0_12px_24px_-16px_hsl(240_10%_8%/0.3)] focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="canvas-dots relative h-16 shrink-0 border-b bg-sidebar">
            {page.coverImage && (
              <Image
                src={page.coverImage}
                alt=""
                fill
                sizes="192px"
                className="object-cover"
              />
            )}
          </div>
          <div className="relative flex min-h-0 flex-1 flex-col p-3.5 pt-5">
            <span className="absolute -top-3.5 left-3 text-2xl leading-none">
              {page.icon ?? (
                <span className="flex h-7 w-7 items-center justify-center rounded-md border bg-card">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </span>
              )}
            </span>
            <span className="line-clamp-2 text-sm font-medium leading-snug">
              {page.title}
            </span>
            <span className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {getSnippet(page.content)}
            </span>
            <span className="mt-auto text-xs text-muted-foreground">
              {formatEdited(getEditedAt(page))}
            </span>
          </div>
        </Link>
      </li>
    ))}
  </ul>
);

export default RecentPages;
