/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // PWA headers — service worker is served as a static file
    async headers() {
        return [
            {
                source: "/sw.js",
                headers: [
                    { key: "Cache-Control", value: "no-store, max-age=0" },
                    { key: "Service-Worker-Allowed", value: "/" },
                ],
            },
        ];
    },
};

module.exports = nextConfig;
