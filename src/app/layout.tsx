import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Inter } from "next/font/google";
import "./globals.css";
import "./pages.css";
import Providers from "@/components/Providers";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import KoiLayer from "@/components/gl/KoiLayer";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://shizuka.example"),
  title: {
    default: "SHIZUKA · Koi breeders and water gardens, Niigata",
    template: "%s · SHIZUKA",
  },
  description:
    "Hand-raised nishikigoi from the mud ponds of Ojiya, Niigata, and the water gardens that keep them. Private viewings by appointment.",
  openGraph: {
    title: "SHIZUKA · Koi breeders and water gardens",
    description: "Hand-raised koi from Niigata, and the gardens that keep them.",
    images: ["/projects/kyoto.webp"],
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#3370d1",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bodoni.variable} ${inter.variable} first-load`}>
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <div className="loader" aria-hidden="true">
          <div className="loader-mark">
            <span className="loader-drop" />
            <span className="loader-ring" />
            <span className="loader-ring r2" />
            <span className="loader-word">SHIZUKA</span>
          </div>
        </div>
        <Providers>
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <KoiLayer />
          <Cursor />
        </Providers>
      </body>
    </html>
  );
}
