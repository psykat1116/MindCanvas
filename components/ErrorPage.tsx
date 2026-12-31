"use client";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import StatusPage from "@/components/StatusPage";

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
  /** Where to go instead, if trying again doesn't help. */
  children: React.ReactNode;
}

const ErrorPage = ({ error, retry, children }: ErrorPageProps) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      kind="broken"
      title="Something spilled on this page"
      description="It didn't load the way it should. Trying again usually clears it up, and everything already saved is still there."
    >
      {children}
      <Button onClick={() => retry()}>Try again</Button>
    </StatusPage>
  );
};

export default ErrorPage;
