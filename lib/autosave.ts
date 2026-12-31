export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface AutosaveOptions {
  /** Called without waiting first, so it still works while a page closes. */
  save: () => Promise<unknown>;
  onStatus: (status: SaveStatus) => void;
  /** How long to wait after the last edit. */
  delay?: number;
  /** The longest a steady stream of edits can go without being saved. */
  maxWait?: number;
}

/** Saves once typing pauses, instead of on every keystroke. */
export const createAutosave = ({
  save,
  onStatus,
  delay = 800,
  maxWait = 5000,
}: AutosaveOptions) => {
  let edited = 0;
  let sent = 0;
  let saved = 0;
  let firstEditAt: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastSave = Promise.resolve(true);

  /** Saves anything waiting right now. Resolves to whether it was saved. */
  const flush = () => {
    clearTimeout(timer);
    firstEditAt = undefined;
    if (sent === edited) return lastSave;

    const version = edited;
    sent = version;
    lastSave = save().then(
      () => {
        saved = Math.max(saved, version);
        // Edits made in the meantime still have to be saved
        if (version === edited) onStatus("saved");
        return true;
      },
      () => {
        if (version === edited) {
          // Lets the next flush try again
          sent = saved;
          onStatus("error");
        }
        return false;
      }
    );
    return lastSave;
  };

  const schedule = () => {
    const now = Date.now();
    edited++;
    firstEditAt ??= now;
    onStatus("saving");
    clearTimeout(timer);
    timer = setTimeout(
      flush,
      Math.max(0, Math.min(delay, firstEditAt + maxWait - now))
    );
  };

  return { schedule, flush, hasUnsaved: () => saved !== edited };
};
