"use client";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import ErrorPage from "@/components/ErrorPage";

const Error = (props: { error: unknown; retry: () => void }) => (
  <ErrorPage {...props}>
    <Button variant="outline" asChild>
      <Link href="/">Go home</Link>
    </Button>
  </ErrorPage>
);

export default Error;
