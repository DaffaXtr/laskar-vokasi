import { Outfit, League_Spartan, Cinzel } from "next/font/google";
import localFont from "next/font/local";
import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { SidebarProvider } from "@/context/SidebarContext";
import { AuthProvider } from "@/context/AuthContext";
import { AudioProvider } from "@/context/AudioContext";
import LoadingScreen from "@/components/common/LoadingScreen";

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

export const metadata: Metadata = {
  title: "Laskar Vokasi - Sistem Manajemen PKKMB Fakultas Vokasi",
  description:
    "Platform resmi pengelolaan, penugasan, dan pengumuman untuk mahasiswa baru Laskar Vokasi.",
  icons: {
    icon: "/images/logo-emblem.png",
    shortcut: "/images/logo-emblem.png",
    apple: "/images/logo-emblem.png",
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
