"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { useParams } from "next/navigation";

import { api } from "@/convex/_generated/api";
import { useFiles } from "@/hooks/useFiles";
import { Id } from "@/convex/_generated/dataModel";
import { useCoverImage } from "@/hooks/useCoverImage";
import { SingleImageDropzone } from "@/components/SingleImageDropzone";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const CoverImageModal = () => {
  const params = useParams();
  const [file, setFile] = useState<File>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isOpen, onClose, url } = useCoverImage();
  const { upload } = useFiles();
  const update = useMutation(api.document.update);

  // Handle File Upload
  const onChange = async (file?: File) => {
    if (file) {
      setIsSubmitting(true);
      setFile(file);

      try {
        await update({
          id: params.documentId as Id<"documents">,
          coverImage: await upload(file, url),
        });
        onClose();
      } catch {
        toast.error("Couldn't upload the cover");
      } finally {
        setIsSubmitting(false);
        setFile(undefined);
      }
    }
  };

  // Close Modal
  const onModalClose = () => {
    setFile(undefined);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onModalClose}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle className="font-medium">Cover image</DialogTitle>
        </DialogHeader>
        <div>
          <SingleImageDropzone
            className="w-full outline-hidden"
            disabled={isSubmitting}
            value={file}
            onChange={onChange}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CoverImageModal;
