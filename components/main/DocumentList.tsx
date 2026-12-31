"use client";
import { useQuery } from "convex/react";

import { PageId } from "@/lib/pages";
import Collapse from "@/components/Collapse";
import Item from "@/components/main/Item";
import { api } from "@/convex/_generated/api";
import PageRow from "@/components/main/PageRow";
import { useExpandedPages } from "@/hooks/useExpandedPages";

interface DocumentListProps {
  parentDocumentId?: PageId;
  level?: number;
}

const DocumentList = ({ parentDocumentId, level = 0 }: DocumentListProps) => {
  const { expanded, setPageExpanded } = useExpandedPages();
  const documents = useQuery(api.document.getSidebar, {
    parentDocument: parentDocumentId,
  });

  if (documents === undefined) {
    return (
      <>
        <Item.Skeleton level={level} />
        {level === 0 && (
          <>
            <Item.Skeleton className="w-3/5" />
            <Item.Skeleton className="w-1/3" />
          </>
        )}
      </>
    );
  }

  if (documents.length === 0) {
    return (
      <p
        style={{ paddingLeft: `${level * 14 + 10}px` }}
        className="py-1.5 text-sm text-muted-foreground"
      >
        {level === 0 ? "No pages yet" : "No pages inside"}
      </p>
    );
  }

  return (
    <ul className="space-y-px">
      {documents.map((page) => (
        <li key={page._id}>
          <PageRow
            page={page}
            level={level}
            expanded={expanded[page._id]}
            onExpand={() => setPageExpanded(page._id, !expanded[page._id])}
          />
          <Collapse open={!!expanded[page._id]}>
            <DocumentList parentDocumentId={page._id} level={level + 1} />
          </Collapse>
        </li>
      ))}
    </ul>
  );
};

export default DocumentList;
