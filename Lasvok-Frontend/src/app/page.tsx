import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/sections/HeroSection";
import GateVideoSection from "@/components/sections/GateVideoSection";
import AboutSection from "@/components/sections/AboutSection";
import TimelineSection from "@/components/sections/TimelineSection";
import VolunteerMarqueeSection from "@/components/sections/VolunteerMarqueeSection";
import GalleryCoverflowSection from "@/components/sections/GalleryCoverflowSection";
import FaqSection from "@/components/sections/FaqSection";
import FooterSection from "@/components/sections/FooterSection";

export default function Home() {
  return (
    <main className="relative w-full bg-[#180905] overflow-x-clip min-h-screen flex flex-col items-center">
      {/* Floating Pill Header Navigation */}
      <Navbar />

      {/* Section 1: Hero Section */}
      <HeroSection />

      {/* Section 2: Gate Video Section */}
      <GateVideoSection />

      {/* Section 3: About Section */}
      <AboutSection />

      {/* Section 5: Timeline Section */}
      <TimelineSection />

      {/* Section 6: Volunteer Marquee Section */}
      <VolunteerMarqueeSection />

      {/* Section 7-9: Tumpukan sticky.
          Di lg+ ketiga section dipaku ke atas viewport dengan z-index menaik,
          sehingga tiap section berikutnya naik menimpa yang sebelumnya seperti
          tumpukan kartu. Di bawah lg semua pembungkus ini static, jadi section
          mengalir berurutan persis seperti sebelumnya.

          `isolate` penting: tanpa itu, z-10/20/30 milik lapisan akan beradu
          dengan z-index section di atasnya (Timeline z-30, Volunteer z-20) dan
          hiasan galeri yang meluber ke atas akan tenggelam di belakangnya. */}
      <div className="relative z-30 isolate w-full">
        {/* Lapisan dasar. Sengaja TANPA overflow-hidden supaya dua hiasan.png
            yang memang dirancang meluber keluar section tetap tampil. */}
        <div className="lg:sticky lg:top-0 lg:h-svh lg:z-10">
          <GalleryCoverflowSection />
        </div>

        <div className="lg:sticky lg:top-0 lg:h-svh lg:z-20 lg:overflow-hidden lg:rounded-t-4xl lg:shadow-[0_-30px_60px_-15px_rgba(0,0,0,0.7)]">
          <FaqSection />
        </div>

        <div className="lg:sticky lg:top-0 lg:h-svh lg:z-30 lg:overflow-hidden lg:rounded-t-4xl lg:shadow-[0_-30px_60px_-15px_rgba(0,0,0,0.7)]">
          <FooterSection />
        </div>
      </div>
    </main>
  );
}
