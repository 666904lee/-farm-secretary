import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "팜비서 | Farm Secretary", description: "농사와 한우 관리를 한곳에서", applicationName: "팜비서", manifest: "/manifest.json" };
export const viewport: Viewport = { themeColor: "#245b3b", width: "device-width", initialScale: 1, maximumScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}