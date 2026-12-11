import type { Metadata } from "next";
import { cookies } from "next/headers";
import { IBM_Plex_Mono, Syne } from "next/font/google";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./globals.css";
import { productPromise } from "../content/product";

const syne = Syne({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-editorial",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-tech",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "B2B Events · DJ, sonido e iluminación para bodas",
    template: "%s · B2B Events",
  },
  description: productPromise,
};

const initializeTheme = `try{var t=document.documentElement.dataset.theme;if(!t){t=localStorage.getItem('quilla-theme');if(t!=='light'&&t!=='dark')t='light';document.documentElement.dataset.theme=t;}document.documentElement.style.colorScheme=t;}catch{document.documentElement.dataset.theme='light';}`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const saved = (await cookies()).get("quilla-theme")?.value;
  const theme = saved === "dark" || saved === "light" ? saved : undefined;
  return (
    <html
      lang="es"
      data-theme={theme}
      className={`${syne.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
