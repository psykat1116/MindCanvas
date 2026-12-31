"use client";
import { File } from "lucide-react";
import { useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState } from "react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import ListSkeleton from "@/components/ListSkeleton";
import { getEditedAt } from "@/lib/pages";
import { api } from "@/convex/_generated/api";
import { useSearch } from "@/hooks/useSearch";
import { getTerms, searchPages, SearchResult } from "@/lib/search";

const RECENT_COUNT = 8;

const Highlight = ({ text, terms }: { text: string; terms: string[] }) => {
  if (!terms.length) return text;
  const pattern = terms
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  // Splitting on a group keeps the matches, at every odd position
  return text.split(new RegExp(`(${pattern})`, "gi")).map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-xs bg-ink/15 text-foreground">
        {part}
      </mark>
    ) : (
      part
    )
  );
};

/** Only there while the dialog is open, so each search starts fresh. */
const SearchResults = ({ onSelect }: { onSelect: (id: string) => void }) => {
  const [input, setInput] = useState("");
  const query = useDeferredValue(input);
  const pages = useQuery(api.document.getSearch);
  const terms = getTerms(query);
  const isSearching = terms.length > 0;

  const results = useMemo<SearchResult[]>(() => {
    if (!pages) return [];
    if (getTerms(query).length) return searchPages(pages, query);
    return [...pages]
      .sort((a, b) => getEditedAt(b) - getEditedAt(a))
      .slice(0, RECENT_COUNT)
      .map((page) => ({ page, excerpt: "" }));
  }, [pages, query]);

  return (
    <>
      <CommandInput
        placeholder="Search titles and notes"
        value={input}
        onValueChange={setInput}
      />
      <CommandList className="max-h-[min(420px,60dvh)]">
        {pages ? (
          <CommandEmpty>
            {isSearching ? "Nothing matches that search." : "No pages yet."}
          </CommandEmpty>
        ) : (
          <ListSkeleton label="Loading your pages" />
        )}
        {results.length > 0 && (
          <CommandGroup heading={isSearching ? "Results" : "Recently edited"}>
            {results.map(({ page, excerpt }) => (
              <CommandItem
                key={page._id}
                value={page._id}
                onSelect={() => onSelect(page._id)}
                className="cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="mr-2.5 flex w-5 shrink-0 justify-center text-[18px] leading-none"
                >
                  {page.icon ?? <File className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">
                    <Highlight text={page.title} terms={terms} />
                  </span>
                  {excerpt && (
                    <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">
                      <Highlight text={excerpt} terms={terms} />
                    </span>
                  )}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </>
  );
};

const SearchCommand = () => {
  const router = useRouter();
  const { isOpen, onClose, toggle } = useSearch();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggle();
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [toggle]);

  // Redirect to document page
  const onSelect = (id: string) => {
    router.push(`/documents/${id}`);
    onClose();
  };

  return (
    <CommandDialog
      title="Search pages"
      shouldFilter={false}
      open={isOpen}
      onOpenChange={onClose}
    >
      <SearchResults onSelect={onSelect} />
    </CommandDialog>
  );
};

export default SearchCommand;
