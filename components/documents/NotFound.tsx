"use client";
import Link from "next/link";

import { useSearch } from "@/hooks/useSearch";
import { Button } from "@/components/ui/button";
import StatusPage from "@/components/StatusPage";

/** For a page that was deleted, is private, or never existed. */
const NotFound = ({ preview }: { preview?: boolean }) => {
  const { onOpen } = useSearch();

  if (preview) {
    return (
      <StatusPage
        kind="missing"
        title="This page isn't shared"
        description="Its owner may have unpublished or deleted it. If someone sent you the link, ask them to publish it again."
      >
        <Button asChild>
          <Link href="/">See what MindCanvas is</Link>
        </Button>
      </StatusPage>
    );
  }

  return (
    <StatusPage
      kind="missing"
      title="This page isn't on your canvas"
      description="It may have been deleted for good, or it belongs to someone else. If you remember a few words from it, try searching."
    >
      <Button variant="outline" onClick={onOpen}>
        Search your pages
      </Button>
      <Button asChild>
        <Link href="/documents">Go to your pages</Link>
      </Button>
    </StatusPage>
  );
};

export default NotFound;
