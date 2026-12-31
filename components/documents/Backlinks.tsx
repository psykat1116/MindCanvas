"use client";
import Link from "next/link";
import { FileText } from "lucide-react";

import { getBacklinks, Page, PageId } from "@/lib/pages";

/** The pages that mention this one. */
const Backlinks = ({ pages, documentId }: { pages: Page[]; documentId: PageId }) => {
  const backlinks = getBacklinks(pages, documentId);
  if (!backlinks.length) return null;

  return (
    <section className="mx-[54px] mt-16 border-t pt-5 max-sm:mr-6 print:hidden">
      <h2 className="text-sm font-medium text-muted-foreground">Linked from</h2>
      <ul className="-mx-2 mt-1.5">
        {backlinks.map((page) => (
          <li key={page._id}>
            <Link
              href={`/documents/${page._id}`}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm outline-hidden transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring max-md:py-3"
            >
              <span
                aria-hidden="true"
                className="flex w-5 shrink-0 justify-center text-muted-foreground"
              >
                {page.icon ?? <FileText className="h-4 w-4" />}
              </span>
              <span className="truncate">{page.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Backlinks;
