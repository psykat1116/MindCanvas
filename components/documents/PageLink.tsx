"use client";
import Link from "next/link";
import { createContext, useContext } from "react";
import { FileText } from "lucide-react";
import { createReactInlineContentSpec } from "@blocknote/react";

import { Page } from "@/lib/pages";

interface PageLinks {
  /** Undefined while loading, and on public pages, which can't list them. */
  pages?: Page[];
  isPublic?: boolean;
}

/** Lets links show a page's current title and icon, not the ones saved. */
export const PageLinksContext = createContext<PageLinks>({});

const linkClass =
  "page-link rounded-sm font-medium outline-hidden transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring";

const PageLink = ({ pageId, title }: { pageId: string; title: string }) => {
  const { pages, isPublic } = useContext(PageLinksContext);
  const page = pages?.find((item) => item._id === pageId);

  if (pages && !page) {
    return (
      <span
        title="This page is in the trash or was deleted"
        className="text-muted-foreground line-through"
      >
        {title}
      </span>
    );
  }

  return (
    <Link
      href={`/${isPublic ? "preview" : "documents"}/${pageId}`}
      draggable={false}
      className={linkClass}
    >
      <span aria-hidden="true" className="mr-1">
        {page?.icon ?? (
          <FileText className="inline h-[1em] w-[1em] align-[-0.125em] text-muted-foreground" />
        )}
      </span>
      {page?.title ?? title}
    </Link>
  );
};

const spec = createReactInlineContentSpec(
  {
    type: "pageLink",
    propSchema: { pageId: { default: "" }, title: { default: "Untitled" } },
    content: "none",
  },
  {
    render: ({ inlineContent }) => <PageLink {...inlineContent.props} />,
    toExternalHTML: ({ inlineContent: { props } }) => (
      <a href={`/documents/${props.pageId}`}>{props.title}</a>
    ),
  }
);

// Saving can happen while React is removing the editor, when it can't render
// anything new, so build the saved HTML by hand
spec.implementation!.toExternalHTML = ({ props }) => {
  const dom = document.createElement("span");
  dom.dataset.inlineContentType = "pageLink";
  dom.dataset.pageId = props.pageId;
  dom.dataset.title = props.title;
  const link = document.createElement("a");
  link.href = `/documents/${props.pageId}`;
  link.textContent = props.title;
  dom.append(link);
  return { dom };
};

export const pageLinkSpec = spec;
