import "@/app/globals.css";
import { beforeEach } from "vitest";

import { useMovePage } from "@/hooks/useMovePage";
import { useSearch } from "@/hooks/useSearch";
import { useTrash } from "@/hooks/useTrash";

beforeEach(() => {
  localStorage.clear();
  useSearch.getState().onClose();
  useTrash.getState().onClose();
  useMovePage.setState({ pageId: undefined, draggedId: undefined });
});
