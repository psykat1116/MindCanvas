import { toast } from "sonner";
import { useConvex, useMutation, useQuery } from "convex/react";
import { useParams, useRouter } from "next/navigation";

import { Template } from "@/lib/templates";
import { api } from "@/convex/_generated/api";
import { isWithin, Page, PageId } from "@/lib/pages";
import { useSaveStatus } from "@/hooks/useSaveStatus";
import { downloadText, toFileName } from "@/lib/files";
import { useExpandedPages } from "@/hooks/useExpandedPages";

/** Convex stores at most 1 MiB per page, including its title and cover. */
const MAX_CONTENT_SIZE = 1_000_000;

/** Everything you can do to a page, shared by the sidebar, header and home. */
export const usePageActions = () => {
  const router = useRouter();
  const convex = useConvex();
  const params = useParams();
  const pages = useQuery(api.document.getSearch);
  const { setPageExpanded } = useExpandedPages();

  const createPage = useMutation(api.document.create);
  const updatePage = useMutation(api.document.update);
  const movePage = useMutation(api.document.move);
  const archivePage = useMutation(api.document.archive);
  const restorePage = useMutation(api.document.restore);
  const duplicatePage = useMutation(api.document.duplicate);

  /** Sends the latest edits first, for anything that works on a saved page. */
  const saveEdits = async (page: Page) => {
    if (page._id !== params.documentId) return;
    if (!(await useSaveStatus.getState().flush())) {
      throw new Error("Latest edits not saved");
    }
  };

  const create = (options: { parent?: PageId; template?: Template } = {}) => {
    const { parent, template } = options;
    const promise = createPage({
      title: template?.title ?? "Untitled",
      icon: template?.icon,
      content: template?.content,
      parentDocument: parent,
    }).then((id) => {
      if (parent) setPageExpanded(parent, true);
      router.push(`/documents/${id}`);
    });
    toast.promise(promise, {
      loading: "Creating a page...",
      success: "Page created",
      error: "Couldn't create the page",
    });
  };

  /** Makes a page without leaving the open one. */
  const createInside = async (parent: PageId, title: string) => {
    try {
      const id = await createPage({ title, parentDocument: parent });
      setPageExpanded(parent, true);
      return id;
    } catch (error) {
      toast.error("Couldn't create the page");
      throw error;
    }
  };

  const importFile = async (file: File) => {
    const { markdownToPage } = await import("@/lib/markdown");
    const { title, content } = markdownToPage(await file.text(), file.name);
    if (new Blob([content]).size > MAX_CONTENT_SIZE) {
      throw new Error("Too large for one page");
    }
    return createPage({ title, content });
  };

  const importFiles = async (files: File[]) => {
    if (!files.length) return;
    const toastId = toast.loading("Importing...");
    const ids: PageId[] = [];
    const failed: string[] = [];
    for (const file of files) {
      try {
        ids.push(await importFile(file));
      } catch {
        failed.push(file.name);
      }
    }
    if (failed.length) {
      toast.error(`Couldn't import ${failed.join(", ")}`, {
        id: toastId,
        description:
          ids.length > 0
            ? `${ids.length} of ${files.length} files imported`
            : "The file may be too large, or you may be offline",
      });
    } else {
      toast.success(
        ids.length === 1 ? "Page imported" : `${ids.length} pages imported`,
        { id: toastId }
      );
    }
    if (files.length === 1 && ids.length === 1) {
      router.push(`/documents/${ids[0]}`);
    }
  };

  const exportMarkdown = async (page: Page) => {
    try {
      await saveEdits(page);
      const [{ pageToMarkdown }, latest] = await Promise.all([
        import("@/lib/markdown"),
        convex.query(api.document.getById, { id: page._id }),
      ]);
      if (!latest) throw new Error("Page not found");
      downloadText(
        `${toFileName(latest.title)}.md`,
        pageToMarkdown(latest.title, latest.content)
      );
    } catch {
      toast.error("Couldn't export the page");
    }
  };

  const rename = (page: Page, title: string) => {
    const next = title.trim() || "Untitled";
    if (next === page.title) return;
    updatePage({ id: page._id, title: next }).catch(() =>
      toast.error("Couldn't rename the page")
    );
  };

  const toggleFavorite = (page: Page) => {
    updatePage({ id: page._id, isFavorite: !page.isFavorite }).catch(() =>
      toast.error("Couldn't update your favorites")
    );
  };

  const duplicate = (page: Page) => {
    const promise = saveEdits(page)
      .then(() => duplicatePage({ id: page._id }))
      .then((id) => router.push(`/documents/${id}`));
    toast.promise(promise, {
      loading: "Duplicating...",
      success: "Page duplicated",
      error: "Couldn't duplicate the page",
    });
  };

  const copyLink = async (page: Page) => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/documents/${page._id}`
      );
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  const canMove = (id: PageId, parent?: PageId) => {
    const page = pages?.find((item) => item._id === id);
    if (!pages || !page || page.parentDocument === parent) return false;
    const target = pages.find((item) => item._id === parent);
    return !target || !isWithin(pages, target, id);
  };

  const move = (id: PageId, parent?: PageId) => {
    const promise = movePage({ id, parentDocument: parent }).then(() => {
      if (parent) setPageExpanded(parent, true);
    });
    toast.promise(promise, {
      loading: "Moving...",
      success: "Page moved",
      error: "Couldn't move the page",
    });
  };

  const trash = async (page: Page) => {
    // Leave first if the open page is about to go, along with its parent
    const open = pages?.find((item) => item._id === params.documentId);
    if (pages && open && isWithin(pages, open, page._id)) {
      router.push("/documents");
    }
    try {
      const archived = await archivePage({ id: page._id });
      toast.success("Page moved to trash", {
        action: {
          label: "Undo",
          onClick: () =>
            restorePage({ id: page._id, only: archived }).catch(() =>
              toast.error("Couldn't restore the page")
            ),
        },
      });
    } catch {
      toast.error("Couldn't move the page to trash");
    }
  };

  return {
    pages,
    create,
    createInside,
    importFiles,
    exportMarkdown,
    rename,
    toggleFavorite,
    duplicate,
    copyLink,
    canMove,
    move,
    trash,
  };
};
