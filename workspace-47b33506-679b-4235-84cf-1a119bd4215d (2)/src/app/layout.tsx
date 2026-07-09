import type { Metadata } from "next";
import { Tajawal, Amiri } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700", "800", "900"],
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "رحلة الباليرينا | لعبة الشفاء من الفايبروميالجيا",
  description:
    "لعبة عملتها ليكِ يا ملك عشانك. رحلة كلها أمل ومرح عشان تتعاملي مع الفايبروميالجيا وترجعي ترقصي خطوة خطوة.",
  keywords: [
    "الفايبروميالجيا",
    "العلاج بالميّة",
    "الباليه",
    "نقص الفيتامينات",
    "الشفاء",
    "العلاج الطبيعي",
  ],
  authors: [{ name: "صاحبك البيهتم" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${tajawal.variable} ${amiri.variable} font-arabic antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        <SonnerToaster position="top-center" dir="rtl" />
      </body>
    </html>
  );
}
