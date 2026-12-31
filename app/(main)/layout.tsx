"use client";
import { useAuth } from "@clerk/react";
import { redirect } from "next/navigation";
import { useConvexAuth } from "convex/react";
import SearchCommand from "@/components/SearchCommand";
import WorkspaceSkeleton from "@/components/main/WorkspaceSkeleton";
import MovePageModal from "@/components/modal/MovePageModal";
import Navigation from "@/components/main/Navigation";

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { isSignedIn } = useAuth();

  if (isLoading) return <WorkspaceSkeleton />;

  if (!isAuthenticated) {
    // Still signed in to Clerk means Convex rejected the session. Sending that
    // user to /sign-in would bounce them straight back here in a loop.
    return redirect(isSignedIn ? "/" : "/sign-in");
  }

  return (
    <div className="h-full flex print:block print:h-auto">
      <Navigation />
      <main className="flex-1 h-full overflow-y-auto print:h-auto print:overflow-visible">
        <SearchCommand />
        <MovePageModal />
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
