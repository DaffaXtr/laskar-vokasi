import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/sections/HeroSection";
import GateVideoSection from "@/components/sections/GateVideoSection";
import LogoPhilosophySection from "@/components/sections/LogoPhilosophySection";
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

      {/* Section 3: Logo Philosophy Section */}
      <LogoPhilosophySection />

      {/* Section 4: About Section */}
      <AboutSection />

      {/* Section 5: Timeline Section */}
      <TimelineSection />

      {/* Section 6: Volunteer Marquee Section */}
      <VolunteerMarqueeSection />

      {/* Section 7: Gallery Coverflow Section */}
      <GalleryCoverflowSection />

      {/* Section 8: FAQ Section */}
      <FaqSection />

      {/* Section 9: Footer Section */}
      <FooterSection />
    </main>
  );
}
