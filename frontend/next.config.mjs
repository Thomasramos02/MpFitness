/** @type {import('next').NextConfig} */
import { fileURLToPath } from "url";

const cloudinaryCloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const turbopackRoot = fileURLToPath(new URL(".", import.meta.url));

const nextConfig = {
  turbopack: {
    root: turbopackRoot,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "randomuser.me",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: cloudinaryCloudName ? `/${cloudinaryCloudName}/**` : "/**",
        search: "",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
    ],
  },
};

export default nextConfig;
