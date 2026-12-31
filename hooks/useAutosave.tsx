import { toast } from "sonner";
import { useLayoutEffect, useRef } from "react";

import { createAutosave } from "@/lib/autosave";
import { resetSaveStatus, useSaveStatus } from "@/hooks/useSaveStatus";

/** Returns a function to call after every edit. */
export const useAutosave = (save: () => Promise<unknown>) => {
  const latestSave = useRef(save);
  const autosave = useRef<ReturnType<typeof createAutosave> | null>(null);

  useLayoutEffect(() => {
    latestSave.current = save;
  });

  // A layout effect, because its cleanup runs while the editor is still there
  useLayoutEffect(() => {
    let isOpen = true;
    const current = createAutosave({
      save: () => latestSave.current(),
      onStatus: (status) => {
        if (isOpen) useSaveStatus.setState({ status });
        else if (status === "error") {
          toast.error("Couldn't save your last changes");
        }
      },
    });
    autosave.current = current;
    useSaveStatus.setState({ status: "idle", flush: current.flush });

    const onHide = () => {
      if (document.visibilityState === "hidden") current.flush();
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!current.hasUnsaved()) return;
      current.flush();
      e.preventDefault();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", current.flush);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      isOpen = false;
      current.flush();
      resetSaveStatus();
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", current.flush);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  return () => autosave.current?.schedule();
};
