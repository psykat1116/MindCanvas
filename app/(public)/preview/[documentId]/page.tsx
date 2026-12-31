"use client";
import React, { use } from "react";
import dynamic from "next/dynamic";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Toolbar from "@/components/documents/Toolbar";
import Cover from "@/components/documents/Cover";
import NotFound from "@/components/documents/NotFound";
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

  if (document === undefined) return <PageSkeleton />;

  if (document === null) {
    return <NotFound preview />;
  }

  return (
    <div className="animate-appear pb-40">
      <Cover preview url={document.coverImage} />
      <div className="md:max-w-3xl lg:max-w-4xl mx-auto">
        <Toolbar preview initialData={document} />
        <Editor
          key={documentId}
          documentId={documentId}
          initialContent={document.content}
        />
      </div>
    </div>
  );
};

export default Page;
