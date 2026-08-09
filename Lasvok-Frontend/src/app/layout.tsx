import { Outfit, League_Spartan, Cinzel } from "next/font/google";
import localFont from "next/font/local";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { SidebarProvider } from "@/context/SidebarContext";
import { AuthProvider } from "@/context/AuthContext";
import { AudioProvider } from "@/context/AudioContext";
import LoadingScreen from "@/components/common/LoadingScreen";
import ConsoleWatermark from "@/components/common/ConsoleWatermark";

const outfit = Outfit({
  subsets: ["latin"],
});

const leagueSpartan = League_Spartan({
  subsets: ["latin"],
  variable: "--font-league-spartan",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const tropikaIsland = localFont({
  src: "./fonts/Aiyari - Tropika Island Int.otf",
  variable: "--font-tropika",
  display: "swap",
});

const tropikaScript = localFont({
  src: "./fonts/Aiyari - Tropika Island Script Casual.otf",
  variable: "--font-tropika-script",
  display: "swap",
});

const tropikaExtras = localFont({
  src: "./fonts/Aiyari - Tropika Island Extras.otf",
  variable: "--font-tropika-extras",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://laskarvokasi.com"),
  title: {
    default: "Laskar Vokasi - Platform Resmi PKKMB Fakultas Vokasi UNAIR",
    template: "%s | Laskar Vokasi UNAIR",
  },
  description:
    "Platform resmi pengelolaan ospek, penugasan, pengumuman, dan sistem informasi mahasiswa baru Laskar Vokasi Fakultas Vokasi Universitas Airlangga.",
  keywords: [
    "Laskar Vokasi",
    "Laskar Vokasi UNAIR",
    "PKKMB Vokasi UNAIR",
    "Fakultas Vokasi UNAIR",
    "Lasvok",
    "Lasvok UNAIR",
    "laskarvokasi.com",
    "SIMO Lasvok",
    "Universitas Airlangga",
    "Ospek Vokasi UNAIR",
  ],
  authors: [
    { name: "Stevano Neovan", url: "https://www.linkedin.com/in/stevano-neovan-694472316" },
    { name: "Daffa Eka Sujianto", url: "https://www.linkedin.com/in/daffa-eka-sujianto-ba488b323" },
    { name: "Tim Pengembang Laskar Vokasi" },
    { name: "Laskar Vokasi UNAIR" },
  ],
  creator: "Stevano Neovan & Daffa Eka Sujianto",
  publisher: "Fakultas Vokasi Universitas Airlangga",
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/images/logo-emblem.png", sizes: "512x512", type: "image/png" },
      { url: "/icon.png", type: "image/png" },
    ],
    shortcut: "/images/logo-emblem.png",
    apple: [
      { url: "/images/logo-emblem.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Laskar Vokasi - Platform Resmi PKKMB Fakultas Vokasi UNAIR",
    description:
      "Platform resmi pengelolaan ospek, penugasan, pengumuman, dan sistem informasi mahasiswa baru Laskar Vokasi Fakultas Vokasi Universitas Airlangga.",
    url: "https://laskarvokasi.com",
    siteName: "Laskar Vokasi UNAIR",
    images: [
      {
        url: "/images/logo-emblem.png",
        width: 800,
        height: 800,
        alt: "Logo Emblem Laskar Vokasi UNAIR",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Laskar Vokasi - Platform Resmi PKKMB Fakultas Vokasi UNAIR",
    description:
      "Platform resmi pengelolaan ospek, penugasan, dan pengumuman Laskar Vokasi Universitas Airlangga.",
    images: ["/images/logo-emblem.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${outfit.className} ${leagueSpartan.variable} ${cinzel.variable} ${tropikaIsland.variable} ${tropikaScript.variable} ${tropikaExtras.variable} dark:bg-gray-900`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <ConsoleWatermark />
          <LoadingScreen />
          <SidebarProvider>
            <AuthProvider>
              <AudioProvider>{children}</AudioProvider>
            </AuthProvider>
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
