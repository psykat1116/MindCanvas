"use client";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { ImageIcon, X } from "lucide-react";
import { useParams } from "next/navigation";

import { cn } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import { useFiles } from "@/hooks/useFiles";
import { Button } from "@/components/ui/button";
import { Id } from "@/convex/_generated/dataModel";
import { Skeleton } from "@/components/ui/skeleton";
import { useCoverImage } from "@/hooks/useCoverImage";

interface CoverProps {
  url?: string;
  preview?: boolean;
}

const Cover = ({ url, preview }: CoverProps) => {
  const { remove } = useFiles();
  const params = useParams();
  const { onReplace } = useCoverImage();
  const removeCoverImage = useMutation(api.document.removeCoverImage);

  // The photo that has finished loading, if any
  const [loadedUrl, setLoadedUrl] = useState<string>();

  // Remove cover image
  const onRemove = async () => {
    try {
      // A file that can't be deleted shouldn't keep the cover on the page
      if (url) await remove(url).catch(console.error);
      await removeCoverImage({ id: params.documentId as Id<"documents"> });
    } catch {
      toast.error("Couldn't remove the cover");
    }
  };

  return (
    <div
      className={cn(
        "relative w-full h-[35vh] group",
        !url && "h-[12vh]",
        url && "bg-muted"
      )}
    >
      {!!url && (
        <>
          {loadedUrl !== url && (
            <Skeleton className="absolute inset-0 rounded-none" />
          )}
          <Image
            src={url}
            fill
            sizes="100vw"
            alt=""
            onLoad={() => setLoadedUrl(url)}
            // Don't pulse forever over a photo that isn't coming
            onError={() => setLoadedUrl(url)}
            className={cn(
              "object-cover transition-opacity duration-500",
              loadedUrl !== url && "opacity-0"
            )}
          />
        </>
      )}
      {url && !preview && (
        <div className="transition-opacity duration-200 focus-within:opacity-100 group-hover:opacity-100 md:opacity-0 absolute bottom-5 right-5 flex items-center gap-x-2">
          <Button
            onClick={() => onReplace(url)}
            className="text-xs"
            variant="outline"
            size="sm"
          >
            <ImageIcon className="h-4 w-4 mr-2" />
            Change cover
          </Button>
          <Button
            onClick={onRemove}
            className="text-xs"
            variant="outline"
            size="sm"
          >
            <X className="h-4 w-4 mr-2" />
            Remove
          </Button>
        </div>
      )}
    </div>
  );
};

export default Cover;
