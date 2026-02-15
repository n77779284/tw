/** @type {import('next').NextConfig} */
const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
let backendParsed;
try {
  backendParsed = new URL(backendUrl);
} catch {
  backendParsed = { protocol: "http:", hostname: "localhost", port: "3001" };
}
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
    remotePatterns: [
      { protocol: "https", hostname: "utfs.io", pathname: "/**" },
      { protocol: "http", hostname: "localhost", pathname: "/**", port: "3001" },
      {
        protocol: backendParsed.protocol.replace(":", ""),
        hostname: backendParsed.hostname,
        pathname: "/**",
        ...(backendParsed.port && backendParsed.port !== "80" && backendParsed.port !== "443" ? { port: backendParsed.port } : {}),
      },
    ],
  },
};

module.exports = nextConfig;
