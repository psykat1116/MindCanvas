import { getEditedAt, getText, Page } from "@/lib/pages";

const MAX_RESULTS = 20;
const EXCERPT_LENGTH = 120;
/** Words kept before the match, so it reads in context. */
const EXCERPT_LEAD = 36;

export interface SearchResult {
  page: Page;
  /** The part of the page that matched, or empty if only the title did. */
  excerpt: string;
}

// Reading the text out of a page is the slow part, so keep it until it changes
const textCache = new Map<string, { content?: string; text: string }>();

const getCachedText = ({ _id, content }: Page) => {
  const cached = textCache.get(_id);
  if (cached && cached.content === content) return cached.text;
  const text = getText(content);
  textCache.set(_id, { content, text });
  return text;
};

export const getTerms = (query: string) =>
  query.toLowerCase().split(/\s+/).filter(Boolean);

const getExcerpt = (text: string, index: number) => {
  let start = Math.max(0, index - EXCERPT_LEAD);
  // Start on a whole word
  if (start > 0) {
    const space = text.indexOf(" ", start);
    if (space !== -1 && space < index) start = space + 1;
  }
  const end = start + EXCERPT_LENGTH;
  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
};

/** Pages containing every word of the query, best matches first. */
export const searchPages = (pages: Page[], query: string): SearchResult[] => {
  const terms = getTerms(query);
  if (!terms.length) return [];
  const phrase = terms.join(" ");

  return pages
    .flatMap((page) => {
      const title = page.title.toLowerCase();
      const text = getCachedText(page);
      const body = text.toLowerCase();
      if (!terms.every((term) => title.includes(term) || body.includes(term))) {
        return [];
      }

      const phraseIndex = body.indexOf(phrase);
      const firstTerm = terms.find((term) => body.includes(term));
      const index =
        phraseIndex !== -1 || !firstTerm ? phraseIndex : body.indexOf(firstTerm);

      let score = 0;
      if (title.startsWith(phrase)) score = 3;
      else if (terms.every((term) => title.includes(term))) score = 2;
      else if (phraseIndex !== -1) score = 1;

      return [{ page, score, excerpt: index === -1 ? "" : getExcerpt(text, index) }];
    })
    .sort(
      (a, b) => b.score - a.score || getEditedAt(b.page) - getEditedAt(a.page)
    )
    .slice(0, MAX_RESULTS);
};
