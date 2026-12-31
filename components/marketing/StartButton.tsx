"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useConvexAuth } from "convex/react";

import { Button } from "@/components/ui/button";

const StartButton = () => {
  const { isAuthenticated } = useConvexAuth();

  return (
    <Button size="lg" className="group" asChild>
      <Link href={isAuthenticated ? "/documents" : "/sign-up"}>
        {isAuthenticated ? "Open your workspace" : "Start writing"}
        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </Button>
  );
};

export default StartButton;
