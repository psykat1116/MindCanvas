"use client";
import { cn } from "@/lib/utils";
import { formatEdited } from "@/lib/pages";
import { useSaveStatus } from "@/hooks/useSaveStatus";

const SaveStatus = ({ editedAt }: { editedAt: number }) => {
  const { status, flush } = useSaveStatus();

  return (
    <div
      role="status"
      className={cn(
        "mr-2 text-xs text-muted-foreground",
        // Never hide a problem, but there's no room for the rest on phones
        status === "idle" && "max-lg:hidden",
        status !== "error" && "max-sm:hidden"
      )}
    >
      {status === "idle" && `Edited ${formatEdited(editedAt)}`}
      {status === "saving" && <span className="animate-appear">Saving…</span>}
      {status === "saved" && <span className="animate-appear">Saved</span>}
      {status === "error" && (
        <>
          <span className="text-destructive dark:text-red-400">Not saved</span>
          <button
            type="button"
            onClick={() => flush()}
            className="ml-1 rounded-sm px-1 py-2 font-medium text-foreground underline underline-offset-4 outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            Try again
          </button>
        </>
      )}
    </div>
  );
};

export default SaveStatus;
