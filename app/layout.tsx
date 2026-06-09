import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rendering & Caching POC",
  description:
    "SSG vs SSR vs ISR (time + on-demand, path + tag) and edge vs in-app redirects on Vercel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
