import type { Metadata } from "next";
// @ts-ignore Next.js provides a type and build-time loader for global CSS imports.
import "./globals.css";

export const metadata: Metadata = {
  title: "Avenox OrderFlow — Seller Dispatch & Courier Operations",
  description: "Bangladeshi F-commerce order ledger, courier dispatch, and thermal label printing by Avenox Studio.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("avenox_theme")==="light")document.documentElement.classList.add("light");}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}