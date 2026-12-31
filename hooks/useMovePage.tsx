import { create } from "zustand";

import { PageId } from "@/lib/pages";

type MovePageState = {
  /** The page the "Move to" dialog is open for. */
  pageId?: PageId;
  /** The page being dragged in the sidebar. */
  draggedId?: PageId;
  onOpen: (pageId: PageId) => void;
  onClose: () => void;
  setDragged: (pageId?: PageId) => void;
};

export const useMovePage = create<MovePageState>((set) => ({
  onOpen: (pageId) => set({ pageId }),
  onClose: () => set({ pageId: undefined }),
  setDragged: (draggedId) => set({ draggedId }),
}));
