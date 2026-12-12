/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  // The assistant reads src/data with fs at run time; ship those files with its serverless functions.
  outputFileTracingIncludes: { "/api/assistant/**/*": ["./src/data/**/*"], "/api/qbank": ["./content/**/*"] },
  partialPrefetching: true,
  reactCompiler: true,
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
