import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Kartik Kumar — K, in Parts",
    description: "Full stack developer. Open the K to follow a click through the interface, server and data layers."
};

export const viewport: Viewport = {
    width: "device-width", initialScale: 1, viewportFit: "cover"
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <link rel="preload" as="image" href="/stills/mobile/cover.webp"
                    media="(max-width: 768px), (pointer: coarse)" fetchPriority="high" />
                {["bodoni", "bodoni-italic", "plex"].map(font =>
                    <link key={font} rel="preload" href={"/fonts/" + font + ".woff2"} as="font" type="font/woff2" crossOrigin="anonymous" />
                )}
            </head>
            <body>{children}</body>
        </html>
    );
}
