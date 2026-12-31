import { create } from "zustand";

/** Where the app thinks it is. Following a link or router.push changes it. */
export const useLocation = create<{ path: string }>(() => ({
  path: "/documents",
}));

const push = (path: string) => useLocation.setState({ path });
const router = { push, replace: push, refresh: () => {}, back: () => {} };

export const useRouter = () => router;
export const usePathname = () => useLocation((state) => state.path);
export const useParams = () => {
  const documentId = usePathname().match(/^\/(?:documents|preview)\/(.+)/)?.[1];
  return documentId ? { documentId } : {};
};
export const redirect = push;
