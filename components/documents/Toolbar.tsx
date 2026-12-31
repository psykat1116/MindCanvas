"use client";
import { useMutation } from "convex/react";
import { ImageIcon, Smile, X } from "lucide-react";
import { Doc } from "@/convex/_generated/dataModel";
import TextAreaAutosize from "react-textarea-autosize";
import { ElementRef, useRef, useState } from "react";

import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { useCoverImage } from "@/hooks/useCoverImage";
import IconPicker from "@/components/documents/IconPicker";

interface ToolbarProps {
  initialData: Doc<"documents">;
  preview?: boolean;
}

const Toolbar = ({ initialData, preview }: ToolbarProps) => {
  const { onOpen } = useCoverImage();
  const inputRef = useRef<ElementRef<"textarea">>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialData.title);
  const update = useMutation(api.document.update);
  const removeIcon = useMutation(api.document.removeIcon);

  const enableInput = () => {
    if (preview) return;
    setIsEditing(true);
    setTimeout(() => {
      setValue(initialData.title);
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(0, inputRef.current.value.length);
    }, 0);
  };

  const saveTitle = () => {
    setIsEditing(false);
    const next = value.trim() || "Untitled";
    if (next !== initialData.title) {
      update({ id: initialData._id, title: next });
    }
  };

  // Enter saves through blur; Escape leaves the title as it was
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.blur();
    }
    if (e.key === "Escape") setIsEditing(false);
  };

  const onIconSelect = (icon: string) => {
    update({ id: initialData._id, icon });
  };

  const onRemoveIcon = () => {
    removeIcon({ id: initialData._id });
  };

  return (
    <div className="pl-[54px] group relative animate-rise">
      {!!initialData.icon && !preview && (
        <div className="flex items-center gap-x-2 group/icon pt-6">
          <IconPicker onChange={onIconSelect}>
            <p className="text-6xl hover:opacity-75 transition">
              {initialData.icon}
            </p>
          </IconPicker>
          <Button
            onClick={onRemoveIcon}
            className="rounded-full transition group-hover/icon:opacity-100 focus-visible:opacity-100 md:opacity-0 text-muted-foreground"
            variant="ghost"
            size="icon"
            aria-label="Remove icon"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
      {!!initialData.icon && preview && (
        <p className="text-6xl pt-6">{initialData.icon}</p>
      )}
      <div className="flex items-center transition-opacity focus-within:opacity-100 group-hover:opacity-100 md:opacity-0 gap-x-1 py-4 print:invisible">
        {!initialData.icon && !preview && (
          <IconPicker asChild onChange={onIconSelect}>
            <Button
              className="text-muted-foreground"
              variant="ghost"
              size="sm"
            >
              <Smile className="h-4 w-4 mr-2" />
              Add icon
            </Button>
          </IconPicker>
        )}
        {!initialData.coverImage && !preview && (
          <Button
            className="text-muted-foreground"
            variant="ghost"
            size="sm"
            onClick={onOpen}
          >
            <ImageIcon className="h-4 w-4 mr-2" />
            Add cover
          </Button>
        )}
      </div>
      {isEditing && !preview ? (
        <TextAreaAutosize
          ref={inputRef}
          onBlur={saveTitle}
          onKeyDown={onKeyDown}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="text-4xl sm:text-5xl tracking-[-0.03em] leading-tight bg-transparent font-semibold wrap-break-word outline-hidden text-foreground resize-none"
        />
      ) : (
        <div
          onClick={enableInput}
          className="pb-[11.5px] text-4xl sm:text-5xl tracking-[-0.03em] leading-tight wrap-break-word outline-hidden font-semibold text-foreground"
        >
          {initialData.title}
        </div>
      )}
    </div>
  );
};

export default Toolbar;
