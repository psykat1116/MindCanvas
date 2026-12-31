import { Doc, Id } from "@/convex/_generated/dataModel";

export type Page = Doc<"documents">;
export type PageId = Id<"documents">;

export const getEditedAt = (page: Page) => page.updatedAt ?? page._creationTime;

/** Ancestors of a page, outermost first. */
export const getAncestors = (pages: Page[], page: Page) => {
  const ancestors: Page[] = [];
  let parentId = page.parentDocument;
  while (parentId) {
    const parent = pages.find((item) => item._id === parentId);
    if (!parent || ancestors.includes(parent)) break;
    ancestors.unshift(parent);
    parentId = parent.parentDocument;
  }
  return ancestors;
};

/** Whether `page` is `rootId` itself or nested anywhere inside it. */
export const isWithin = (pages: Page[], page: Page, rootId: PageId) =>
  page._id === rootId ||
  getAncestors(pages, page).some((ancestor) => ancestor._id === rootId);

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

export const formatEdited = (time: number) => {
  const elapsed = Date.now() - time;
  if (elapsed < 60_000) return "just now";
  if (elapsed > 7 * 86_400_000) {
    return new Date(time).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  const [unit, size] = UNITS.find(([, size]) => elapsed >= size)!;
  return new Intl.RelativeTimeFormat(undefined, { numeric: "auto" }).format(
    -Math.floor(elapsed / size),
    unit
  );
};

/** Everything written on a page, as plain text on one line. */
export const getText = (content?: string) => {
  if (!content) return "";
  const spaced = content.replace(/<\/(p|h\d|li|td|th|pre)>|<br\s*\/?>/g, " $&");
  const { body } = new DOMParser().parseFromString(spaced, "text/html");
  return (body.textContent ?? "").replace(/\s+/g, " ").trim();
};

/** The first words of a page, as plain text. */
export const getSnippet = (content?: string) =>
  getText(content?.slice(0, 1500)).slice(0, 140);

/** Pages that link to this one. */
export const getBacklinks = (pages: Page[], id: PageId) =>
  pages.filter(
    (page) => page._id !== id && page.content?.includes(`data-page-id="${id}"`)
  );
