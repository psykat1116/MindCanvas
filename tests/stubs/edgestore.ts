export const useEdgeStore = () => ({
  edgestore: {
    publicFiles: {
      upload: async () => ({ url: "https://files.test/image.png" }),
      delete: async () => ({ success: true }),
    },
  },
});
