import { useAuth } from "@clerk/react";

import { useEdgeStore } from "@/lib/edgestore";

/** Uploads and deletes files as the signed-in person. */
export const useFiles = () => {
  const { getToken } = useAuth();
  const { edgestore } = useEdgeStore();

  return {
    /** Resolves to the file's address. */
    upload: async (file: File, replaceTargetUrl?: string) => {
      // Renews the session cookie the server checks, which lasts a minute
      await getToken();
      const { url } = await edgestore.publicFiles.upload({
        file,
        options: { replaceTargetUrl },
      });
      return url;
    },
    remove: async (url: string) => {
      await getToken();
      await edgestore.publicFiles.delete({ url });
    },
  };
};
