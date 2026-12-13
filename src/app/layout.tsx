import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "inventarislab.unpas | Manajemen Aset Laboratorium",
  description:
    "Sistem informasi inventaris perangkat laboratorium Teknik Informatika Universitas Pasundan",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body
        className={`${inter.className} bg-[#12181B] text-[#F1F5F9] antialiased selection:bg-[#3DD598]/30 selection:text-[#3DD598]`}
      >
        {children}
      </body>
    </html>
  );
}
