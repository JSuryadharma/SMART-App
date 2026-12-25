import type { NextConfig } from "next";

// Static export: the whole app is served as plain files from Firebase Hosting,
// which keeps it on the free Spark plan. There is no server at request time.
const nextConfig: NextConfig = {
  output: "export",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
