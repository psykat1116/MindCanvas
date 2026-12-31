import { Suspense } from "react";
import { ThemeProvider } from "next-themes";
import { ConvexProvider } from "convex/react";
import { page as screen, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

import Toaster from "@/components/Toaster";
import Home from "@/app/(main)/documents/page";
import TrashModal from "@/components/modal/TrashModal";
import SearchCommand from "@/components/SearchCommand";
import Navigation from "@/components/main/Navigation";
import MovePageModal from "@/components/modal/MovePageModal";
import DocumentPage from "@/app/(main)/documents/[documentId]/page";
import PreviewPage from "@/app/(public)/preview/[documentId]/page";
import { useLocation } from "../stubs/navigation";
import { Backend } from "./backend";

// The same promise each time, as Next does, or React would suspend forever
const params = new Map<string, Promise<{ documentId: string }>>();
const getParams = (documentId: string) => {
  if (!params.has(documentId)) {
    params.set(documentId, Promise.resolve({ documentId }));
  }
  return params.get(documentId)!;
};

const App = () => {
  const path = useLocation((state) => state.path);
  const [, section, documentId] = path.split("/");

  if (section === "preview") {
    return <PreviewPage key={path} params={getParams(documentId)} />;
  }
  return (
    <div className="flex h-dvh">
      <Navigation />
      <main className="h-full flex-1 overflow-y-auto">
        <SearchCommand />
        <MovePageModal />
        <TrashModal />
        {documentId ? (
          <DocumentPage key={path} params={getParams(documentId)} />
        ) : (
          <Home />
        )}
      </main>
    </div>
  );
};

/** Opens the app at an address, on top of a test backend. */
export const openApp = (backend: Backend, path = "/documents") => {
  useLocation.setState({ path });
  return render(
    <ConvexProvider client={backend.client}>
      <ThemeProvider attribute="class" defaultTheme="light">
        <Toaster />
        <Suspense>
          <App />
        </Suspense>
      </ThemeProvider>
    </ConvexProvider>
  );
};

export const goTo = (path: string) => useLocation.setState({ path });
export const getPath = () => useLocation.getState().path;

export const editor = () => document.querySelector<HTMLElement>(".bn-editor")!;

/** Puts the cursor after some text in the note. */
export const clickAfter = async (text: string) => {
  await userEvent.click(screen.getByText(text));
  // The editor picks the click up a moment later
  await wait(150);
  await userEvent.keyboard("{End}");
};

export const wait = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));
