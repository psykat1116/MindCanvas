"use client";
import React, { use } from "react";
import dynamic from "next/dynamic";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Toolbar from "@/components/documents/Toolbar";
import Cover from "@/components/documents/Cover";
import NotFound from "@/components/documents/NotFound";
import Backlinks from "@/components/documents/Backlinks";
import { usePageActions } from "@/hooks/usePageActions";
import PageSkeleton, {
  EditorSkeleton,
} from "@/components/documents/PageSkeleton";

const Editor = dynamic(() => import("@/components/documents/Editor"), {
  ssr: false,
  loading: EditorSkeleton,
});

const Page = ({ params }: { params: Promise<{ documentId: string }> }) => {
  const documentId = use(params).documentId as Id<"documents">;
  const document = useQuery(api.document.getById, { id: documentId });
  const update = useMutation(api.document.update);

  const { pages, createInside } = usePageActions();

  if (document === undefined) return <PageSkeleton />;

  if (document === null) {
    return <NotFound />;
  }

  return (
    <div className="animate-appear pb-40">
      <Cover url={document.coverImage} />
      <div className="md:max-w-3xl lg:max-w-4xl mx-auto">
        <Toolbar initialData={document} />
        <Editor
          key={documentId}
          documentId={documentId}
          initialContent={document.content}
          onSave={(content) => update({ id: documentId, content })}
          pages={pages}
          // Nothing new can go inside a page that's in the trash
          onCreatePage={
            document.isArchived
              ? undefined
              : (title) => createInside(documentId, title)
          }
        />
        {pages && <Backlinks pages={pages} documentId={documentId} />}
      </div>
    </div>
  );
};

export default Page;
