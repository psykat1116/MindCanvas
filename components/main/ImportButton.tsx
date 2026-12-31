"use client";
import { useRef } from "react";
import { FileDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePageActions } from "@/hooks/usePageActions";

const ImportButton = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { importFiles } = usePageActions();

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        accept=".md,.markdown,text/markdown"
        aria-label="Markdown files to import"
        onChange={(e) => {
          importFiles([...(e.target.files ?? [])]);
          // Lets the same file be chosen again
          e.target.value = "";
        }}
      />
      <Button
        variant="outline"
        title="Import Markdown files"
        onClick={() => inputRef.current?.click()}
      >
        <FileDown className="mr-2 h-4 w-4" />
        Import
      </Button>
    </>
  );
};

export default ImportButton;
