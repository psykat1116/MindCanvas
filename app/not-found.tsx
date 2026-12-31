import Link from "next/link";
import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import StatusPage from "@/components/StatusPage";

export const metadata: Metadata = { title: "Page not found" };

const NotFound = () => (
  <StatusPage
    kind="missing"
    title="There's nothing on this part of the canvas"
    description="The link may have a typo, or the page it led to is gone."
  >
    <Button variant="outline" asChild>
      <Link href="/">Go home</Link>
    </Button>
    <Button asChild>
      <Link href="/documents">Open your workspace</Link>
    </Button>
  </StatusPage>
);

export default NotFound;
