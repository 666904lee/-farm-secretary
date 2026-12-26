import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./farm.css";
export const metadata: Metadata = { title: "팜비서 | Farm Secretary", description: "농사와 한우 관리를 한곳에서", applicationName: "팜비서", manifest: "/manifest.json" };
export const viewport: Viewport = { themeColor: "#245b3b", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}<footer style={{padding:24,textAlign:"center",fontSize:13}}><a href="/legal">이용약관 · 개인정보처리방침 · 회원탈퇴 문의</a></footer></body></html>;
}