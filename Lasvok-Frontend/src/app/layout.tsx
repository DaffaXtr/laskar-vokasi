import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIMO Laskar Vokasi - Sistem Manajemen Ospek Fakultas",
  description: "Platform resmi pengelolaan, penugasan, dan pengumuman untuk mahasiswa baru Laskar Vokasi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
