/** @type {import('next').NextConfig} */
const nextConfig = {
  redirects: async () => [
    {
      source: "/shop",
      destination: "/shop/overview",
      permanent: false,
    },
  ],
};

export default nextConfig;
