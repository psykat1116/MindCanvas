"use client";
import Link from "next/link";
import { useQuery } from "convex/react";
import { useMediaQuery } from "usehooks-ts";
import { useParams } from "next/navigation";
import { Ellipsis, PanelLeft, Star } from "lucide-react";

import { cn } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import Title from "@/components/documents/Title";
import { Id } from "@/convex/_generated/dataModel";
import Banner from "@/components/documents/Banner";
import Publish from "@/components/documents/Publish";
import { Skeleton } from "@/components/ui/skeleton";
import PageMenu from "@/components/documents/PageMenu";
import { usePageActions } from "@/hooks/usePageActions";
import SaveStatus from "@/components/documents/SaveStatus";
import { getAncestors, getEditedAt } from "@/lib/pages";

interface MainNavbarProps {
  isCollapsed: boolean;
  onResetWidth: () => void;
}

export const NavbarSkeleton = () => (
  <div className="flex h-13 w-full items-center justify-between bg-background/85 px-3 backdrop-blur-md">
    <Title.Skeleton />
    <div className="flex items-center gap-2">
      <Skeleton className="h-7 w-16" />
      <Skeleton className="h-7 w-7 max-sm:hidden" />
      <Skeleton className="h-7 w-7" />
    </div>
  </div>
);

const MainNavbar = ({ isCollapsed, onResetWidth }: MainNavbarProps) => {
  const params = useParams();
  const isMobile = useMediaQuery("(max-width: 748px)");
  const { pages = [], toggleFavorite } = usePageActions();
  const document = useQuery(api.document.getById, {
    id: params.documentId as Id<"documents">,
  });

  if (document === undefined) {
    return <NavbarSkeleton />;
  }

  const openSidebarButton = isCollapsed && (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Open sidebar"
      title="Open sidebar"
      onClick={onResetWidth}
      className="h-9 w-9 shrink-0 text-muted-foreground"
    >
      <PanelLeft className="h-4 w-4" />
    </Button>
  );

  // The page itself says it's missing; the sidebar should stay in reach
  if (document === null) {
    return (
      <nav className="pointer-events-none flex h-13 w-full items-center px-3 *:pointer-events-auto">
        {openSidebarButton}
      </nav>
    );
  }

  return (
    <>
      <nav
        className={cn(
          "flex h-13 w-full items-center gap-x-2 bg-background/85 px-3 backdrop-blur-md",
          !isCollapsed && isMobile && "hidden"
        )}
      >
        {openSidebarButton}

        <div className="flex min-w-0 flex-1 items-center text-sm">
          {getAncestors(pages, document).map((ancestor) => (
            <span
              key={ancestor._id}
              className="flex min-w-0 max-w-40 items-center text-muted-foreground max-md:hidden"
            >
              <Link
                href={`/documents/${ancestor._id}`}
                className="truncate rounded-md px-1.5 py-1 outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {ancestor.icon} {ancestor.title}
              </Link>
              <span aria-hidden="true" className="px-0.5 text-muted-foreground/60">
                /
              </span>
            </span>
          ))}
          <Title key={document._id} initialData={document} />
        </div>

        {!document.isArchived && (
          <div className="flex shrink-0 items-center gap-x-0.5">
            <SaveStatus editedAt={getEditedAt(document)} />
            <Publish initialData={document} />
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 max-sm:hidden"
              aria-label="Favorite"
              aria-pressed={!!document.isFavorite}
              title={
                document.isFavorite ? "Remove from favorites" : "Add to favorites"
              }
              onClick={() => toggleFavorite(document)}
            >
              <Star
                className={cn(
                  "h-4 w-4",
                  document.isFavorite && "fill-ink text-ink"
                )}
              />
            </Button>
            <PageMenu page={document}>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                aria-label="Page options"
              >
                <Ellipsis className="h-4 w-4" />
              </Button>
            </PageMenu>
          </div>
        )}
      </nav>
      {document.isArchived && <Banner documentId={document._id} />}
    </>
  );
};

export default MainNavbar;
