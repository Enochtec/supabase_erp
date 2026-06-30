import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tree-shake heavy icon/chart packages at import sites
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "recharts",
      "date-fns",
      "class-variance-authority",
    ],
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
  // Keep Node-native drivers out of the server bundle graph
  serverExternalPackages: ["postgres", "bcryptjs", "drizzle-orm"],
};

export default nextConfig;
