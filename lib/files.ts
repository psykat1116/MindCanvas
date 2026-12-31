/** A page title with everything file systems reject taken out. */
export const toFileName = (title: string) =>
  title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .replace(/^\.+/, "")
    .trim()
    .slice(0, 100) || "Untitled";

export const downloadText = (name: string, text: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Some browsers start the download after this returns
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

/** Browsers name the PDF after the tab, so borrow the page's title. */
export const printPage = (title: string) => {
  const tabTitle = document.title;
  document.title = title;
  window.addEventListener("afterprint", () => (document.title = tabTitle), {
    once: true,
  });
  window.print();
};
