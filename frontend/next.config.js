/** @type {import('next').NextConfig} */
const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const nextConfig = {
  async rewrites() {
    return [
      { source: "/socket", destination: `${backendUrl}/socket` },
      { source: "/socket/:path*", destination: `${backendUrl}/socket/:path*` },
    ];
  },
  webpack: (config) => {
    config.externals.push({
      "utf-8-validate": "commonjs utf-8-validate",
      bufferutil: "commonjs bufferutil",
    });

    return config;
  },
  images: {
    domains: ["utfs.io"],
  },
};

module.exports = nextConfig;
