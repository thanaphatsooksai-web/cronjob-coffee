import type { Metadata, Viewport } from "next";
import { Nunito, Sometype_Mono, VT323, Noto_Sans_Thai_Looped } from "next/font/google";
import { site } from "@/data/site";
import "./globals.css";

/* Brand — headlines, product names, body */
const nunito = Nunito({
  variable: "--font-brand",
  subsets: ["latin"],
  weight: ["400", "700", "800", "900"],
});

/* Technical — cron, code, labels. Its asterisk has six arms. */
const mono = Sometype_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

/* Retro — web fallback for Fixedsys Excelsior (blue-screen promo only) */
const retro = VT323({
  variable: "--font-retro",
  subsets: ["latin"],
  weight: "400",
});

/* Thai — stand-in for FC Mee Sakul until the commercial licence is in */
const thai = Noto_Sans_Thai_Looped({
  variable: "--font-thai",
  subsets: ["thai"],
  weight: ["700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `cronjob coffee — ${site.slogan}`,
    template: "%s · cronjob coffee",
  },
  description: site.description,
  openGraph: {
    title: "cronjob coffee",
    description: site.slogan,
    images: ["/photos/splash.jpg"],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0053CC",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${nunito.variable} ${mono.variable} ${retro.variable} ${thai.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
