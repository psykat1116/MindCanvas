import { createEdgeStoreNextHandler } from "@edgestore/server/adapters/next/app";

import { edgeStoreRouter } from "@/lib/edgestoreRouter";

// EdgeStore v1 renamed its env variables; keep supporting the old names.
process.env.EDGESTORE_ACCESS_KEY ??= process.env.EDGE_STORE_ACCESS_KEY;
process.env.EDGESTORE_SECRET_KEY ??= process.env.EDGE_STORE_SECRET_KEY;

const handler = createEdgeStoreNextHandler({ router: edgeStoreRouter });

export { handler as GET, handler as POST };
