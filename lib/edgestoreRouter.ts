import "server-only";
import { initEdgeStore } from "@edgestore/server";

import { canDeleteFile, getUserId } from "@/lib/fileAccess";

const es = initEdgeStore.create();

/** Who may upload, replace and delete files. */
export const edgeStoreRouter = es.router({
  publicFiles: es
    .fileBucket()
    .metadata(async () => ({ owner: await getUserId() }))
    .beforeUpload(async () => !!(await getUserId()))
    // Also runs when an upload replaces a file
    .beforeDelete(({ fileInfo }) =>
      canDeleteFile(fileInfo.url, fileInfo.metadata.owner)
    ),
});

/** Gives the client its types. */
export type EdgeStoreRouter = typeof edgeStoreRouter;
