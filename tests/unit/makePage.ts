import { Page, PageId } from "@/lib/pages";

export const makePage = (id: string, page: Partial<Page> = {}): Page => ({
  _id: id as PageId,
  _creationTime: 0,
  title: id,
  userId: "ada",
  isArchived: false,
  isPublished: false,
  ...page,
});
