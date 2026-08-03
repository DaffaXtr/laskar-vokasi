import Navbar from "@/components/layout/Navbar";
import AudioFloatingToggle from "@/components/layout/AudioFloatingToggle";
import HeroSection from "@/components/sections/HeroSection";
import GateVideoSection from "@/components/sections/GateVideoSection";
import AboutSection from "@/components/sections/AboutSection";
import TimelineSection from "@/components/sections/TimelineSection";
import VolunteerMarqueeSection from "@/components/sections/VolunteerMarqueeSection";
import GalleryCoverflowSection from "@/components/sections/GalleryCoverflowSection";
import FaqSection from "@/components/sections/FaqSection";
import SponsorSection from "@/components/sections/SponsorSection";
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

      {/* Section 7-10: Tumpukan sticky. */}
      <div className="relative z-30 isolate w-full">
        {/* Lapisan dasar */}
        <div className="lg:sticky lg:top-0 lg:h-svh lg:z-10">
          <GalleryCoverflowSection />
        </div>

        <div className="lg:sticky lg:top-0 lg:min-h-svh lg:h-auto lg:z-20 lg:overflow-hidden lg:rounded-t-4xl lg:shadow-[0_-30px_60px_-15px_rgba(0,0,0,0.7)]">
          <FaqSection />
        </div>

        <div className="lg:sticky lg:top-0 lg:h-svh lg:z-25 lg:overflow-hidden lg:rounded-t-4xl lg:shadow-[0_-30px_60px_-15px_rgba(0,0,0,0.7)]">
          <SponsorSection />
        </div>

        <div className="lg:sticky lg:top-0 lg:h-svh lg:z-30 lg:overflow-hidden lg:rounded-t-4xl lg:shadow-[0_-30px_60px_-15px_rgba(0,0,0,0.7)]">
          <FooterSection />
        </div>
      </div>

      {/* Floating Audio Toggle Button */}
      <AudioFloatingToggle />
    </main>
  );
}
