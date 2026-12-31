"use client";
import { LogOut } from "lucide-react";
import { SignOutButton, useUser } from "@clerk/react";

import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const UserItem = () => {
  const { user, isLoaded } = useUser();
  const name = user?.fullName ?? user?.username ?? "My workspace";

  if (!isLoaded) {
    return (
      <div className="flex h-10 items-center gap-2.5 px-2">
        <Skeleton className="h-8 w-8 shrink-0" />
        <Skeleton className="h-3.5 w-24" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 px-2 py-1">
      <Avatar className="h-8 w-8">
        <AvatarImage src={user?.imageUrl} alt="" />
        <AvatarFallback className="text-xs">{name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {user?.primaryEmailAddress?.emailAddress}
        </p>
      </div>
      <SignOutButton redirectUrl="/sign-in">
        <button
          type="button"
          aria-label="Sign out"
          title="Sign out"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-hidden transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-md:h-11 max-md:w-11"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </SignOutButton>
    </div>
  );
};

export default UserItem;
