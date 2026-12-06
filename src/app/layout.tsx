import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Artylott — a library of everything that was ever drawn",
    template: "%s · Artylott",
  },
  description:
    "One search across open museum, library and archive collections, with rights shown on every plate, Chicago citations, and downloads that keep their provenance.",
  applicationName: "Artylott",
  openGraph: {
    title: "Artylott",
    description:
      "Open collections, one shelf. Search museums, libraries and archives, filter by rights, save what you need.",
    type: "website",
  },
};

/** Applies the saved theme before first paint, so there is no flash. */
const THEME_BOOT = `(function(){try{var t=localStorage.getItem("artylott.theme")||"paper";document.documentElement.setAttribute("data-theme",t);document.documentElement.classList.toggle("dark",t==="ink"||t==="nocturne");}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="paper" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
