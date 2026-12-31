"use client";
import { useParams } from "next/navigation";

import { cn } from "@/lib/utils";
import LogoMark from "@/components/LogoMark";
import { Skeleton } from "@/components/ui/skeleton";
import HomeSkeleton from "@/components/main/HomeSkeleton";
import PageSkeleton from "@/components/documents/PageSkeleton";
import { NavbarSkeleton } from "@/components/documents/MainNavbar";

const Rows = ({ widths }: { widths: string[] }) =>
  widths.map((width) => (
    <div key={width} className="flex h-8 items-center gap-2.5 px-2">
      <Skeleton className="h-4 w-4 shrink-0" />
      <Skeleton className={cn("h-3.5", width)} />
    </div>
  ));

/** The workspace's outline, shown while the sign-in is being checked. */
const WorkspaceSkeleton = () => {
  const { documentId } = useParams();

  return (
    <div role="status" aria-label="Loading your workspace" className="flex h-full">
      <div className="flex w-[260px] shrink-0 flex-col bg-sidebar p-2 max-md:hidden">
        <div className="flex h-10 items-center gap-2 pl-2 text-[15px] font-semibold tracking-tight">
          <LogoMark className="h-5 w-5" />
          MindCanvas
        </div>
        <div className="mt-2 space-y-px">
          <Rows widths={["w-14", "w-16", "w-20"]} />
        </div>
        <Skeleton className="mb-3 ml-2 mt-6 h-3 w-12" />
        <Rows widths={["w-32", "w-40", "w-24", "w-36"]} />
        <div className="-mx-2 mt-auto border-t px-2 pt-2">
          <Rows widths={["w-[4.5rem]", "w-12"]} />
          <div className="mt-1 flex items-center gap-2.5 px-2 py-1">
            <Skeleton className="h-8 w-8 shrink-0" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        </div>
      </div>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        {documentId ? (
          <>
            <div className="absolute inset-x-0 top-0">
              <NavbarSkeleton />
            </div>
            <PageSkeleton />
          </>
        ) : (
          <HomeSkeleton />
        )}
      </div>
    </div>
  );
};

export default WorkspaceSkeleton;
