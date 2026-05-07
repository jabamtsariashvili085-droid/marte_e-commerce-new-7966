import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwind from "@tailwindcss/vite"
import path from "path";
import runableAnalyticsPlugin from "./vite/plugins/runable-analytics-plugin";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
	plugins: [
		react(),
		runableAnalyticsPlugin(),
		cloudflare(),
		tailwind(),
		VitePWA({
			registerType: "autoUpdate",
			includeAssets: ["favicon.ico", "apple-touch-icon.png", "pwa-icon.svg"],
			manifest: {
				name: "MARTE Electronics",
				short_name: "MARTE",
				description: "პრემიუმ ელექტრონიკის მაღაზია",
				theme_color: "#6366f1",
				background_color: "#050508",
				display: "standalone",
				orientation: "portrait",
				scope: "/",
				start_url: "/",
				lang: "ka",
				icons: [
					{ src: "/pwa-192.png", sizes: "192x192", type: "image/png" },
					{ src: "/pwa-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
				],
				shortcuts: [
					{
						name: "მაღაზია",
						short_name: "Shop",
						url: "/products",
						icons: [{ src: "/pwa-192.png", sizes: "192x192" }],
					},
					{
						name: "Admin",
						short_name: "Admin",
						url: "/admin",
						icons: [{ src: "/pwa-192.png", sizes: "192x192" }],
					},
					{
						name: "POS",
						short_name: "POS",
						url: "/pos",
						icons: [{ src: "/pwa-192.png", sizes: "192x192" }],
					},
				],
				screenshots: [
					{
						src: "/og-image.png",
						sizes: "1200x630",
						type: "image/png",
						form_factor: "wide",
						label: "MARTE Electronics Homepage",
					},
				],
			},
			workbox: {
				globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
				runtimeCaching: [
					{
						urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
						handler: "CacheFirst",
						options: {
							cacheName: "unsplash-images",
							expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
							cacheableResponse: { statuses: [0, 200] },
						},
					},
					{
						urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
						handler: "StaleWhileRevalidate",
						options: { cacheName: "google-fonts-stylesheets" },
					},
					{
						urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
						handler: "CacheFirst",
						options: {
							cacheName: "google-fonts-webfonts",
							expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
							cacheableResponse: { statuses: [0, 200] },
						},
					},
				],
			},
			devOptions: { enabled: false },
		}),
	],
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src/web"),
		},
	},
	server: {
		allowedHosts: true,
		hmr: { overlay: false, }
	}
});
