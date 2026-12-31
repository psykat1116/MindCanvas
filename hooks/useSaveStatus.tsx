import { create } from "zustand";

import { SaveStatus } from "@/lib/autosave";

type SaveStatusState = {
  status: SaveStatus;
  /** Saves the open page now. Resolves to whether it was saved. */
  flush: () => Promise<boolean>;
};

const initialState: SaveStatusState = {
  status: "idle",
  flush: () => Promise.resolve(true),
};

/** Whether the open page is saved, shared by the editor and the header. */
export const useSaveStatus = create<SaveStatusState>(() => initialState);

export const resetSaveStatus = () => useSaveStatus.setState(initialState);
