"use client";
import Link from "next/link";
import { UserButton } from "@clerk/react";
import { useConvexAuth } from "convex/react";

import { cn } from "@/lib/utils";
import Logo from "@/components/marketing/Logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useScrollTop from "@/hooks/useScrollTop";
import ThemeToggle from "@/components/ThemeToggle";

const Navbar = () => {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const scrolled = useScrollTop();

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-transparent bg-background/85 backdrop-blur-md transition-colors",
        scrolled && "border-border",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="rounded-md">
          <Logo />
        </Link>
        <div className="flex items-center gap-x-1 sm:gap-x-2">
          <ThemeToggle />
          {isLoading ? (
            <div role="status" aria-label="Loading" className="flex gap-x-2">
              <Skeleton className="h-9 w-16" />
              <Skeleton className="h-9 w-24 max-sm:hidden" />
            </div>
          ) : isAuthenticated ? (
            <>
              <Button size="sm" asChild>
                <Link href="/documents">Open workspace</Link>
              </Button>
              {/* Sized to match the button beside it, also while it loads */}
              <div className="h-9 w-9">
                <UserButton
                  fallback={<Skeleton className="h-9 w-9" />}
                  appearance={{
                    elements: {
                      userButtonAvatarBox: { width: "2.25rem", height: "2.25rem" },
                    },
                  }}
                />
              </div>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/sign-in">Sign in</Link>
              </Button>
              <Button size="sm" className="hidden sm:inline-flex" asChild>
                <Link href="/sign-up">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
