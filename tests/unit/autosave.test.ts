import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAutosave, SaveStatus } from "@/lib/autosave";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const setup = (save = vi.fn<() => Promise<unknown>>(async () => {})) => {
  const statuses: SaveStatus[] = [];
  const autosave = createAutosave({
    save,
    onStatus: (status) => statuses.push(status),
  });
  return { save, autosave, latest: () => statuses.at(-1) };
};

describe("createAutosave", () => {
  it("saves once after a burst of edits", async () => {
    const { save, autosave, latest } = setup();
    for (let i = 0; i < 20; i++) {
      autosave.schedule();
      await vi.advanceTimersByTimeAsync(50);
    }
    expect(save).not.toHaveBeenCalled();
    expect(latest()).toBe("saving");

    await vi.advanceTimersByTimeAsync(800);
    expect(save).toHaveBeenCalledTimes(1);
    expect(latest()).toBe("saved");
    expect(autosave.hasUnsaved()).toBe(false);
  });

  it("still saves every few seconds when typing never stops", async () => {
    const { save, autosave } = setup();
    for (let i = 0; i < 110; i++) {
      autosave.schedule();
      await vi.advanceTimersByTimeAsync(100);
    }
    expect(save).toHaveBeenCalledTimes(2);
  });

  it("saves right away when flushed, and only if there's something new", async () => {
    const { save, autosave } = setup();
    expect(await autosave.flush()).toBe(true);
    expect(save).not.toHaveBeenCalled();

    autosave.schedule();
    const flushed = autosave.flush();
    // Not even a moment later, or it would be lost when a tab closes
    expect(save).toHaveBeenCalledTimes(1);
    expect(await flushed).toBe(true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("isn't done while a newer edit is waiting", async () => {
    const save = vi.fn(() => new Promise((resolve) => setTimeout(resolve, 300)));
    const { autosave, latest } = setup(save);
    autosave.schedule();
    void autosave.flush();
    autosave.schedule();
    await vi.advanceTimersByTimeAsync(400);
    expect(latest()).toBe("saving");
    expect(autosave.hasUnsaved()).toBe(true);
    await vi.advanceTimersByTimeAsync(1000);
    expect(latest()).toBe("saved");
  });

  it("reports a failure and can try again", async () => {
    const { save, autosave, latest } = setup();
    save.mockRejectedValueOnce(new Error("Offline"));
    autosave.schedule();
    expect(await autosave.flush()).toBe(false);
    expect(latest()).toBe("error");
    expect(autosave.hasUnsaved()).toBe(true);

    expect(await autosave.flush()).toBe(true);
    expect(latest()).toBe("saved");
  });
});
