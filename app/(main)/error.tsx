"use client";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import ErrorPage from "@/components/ErrorPage";

/** Keeps the sidebar around, so the rest of the workspace stays in reach. */
const Error = (props: { error: unknown; retry: () => void }) => (
  <ErrorPage {...props}>
    <Button variant="outline" asChild>
      <Link href="/documents">Go to your pages</Link>
    </Button>
  </ErrorPage>
);

export default Error;
