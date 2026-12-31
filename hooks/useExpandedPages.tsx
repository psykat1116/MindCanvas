import { useLocalStorage } from "usehooks-ts";

/** Which pages are open in the sidebar, remembered between visits. */
export const useExpandedPages = () => {
  const [expanded, setExpanded] = useLocalStorage<Record<string, boolean>>(
    "mindcanvas-expanded",
    {}
  );

  return {
    expanded,
    setPageExpanded: (id: string, value: boolean) =>
      setExpanded((prev) => ({ ...prev, [id]: value })),
  };
};
