import GalleryCoverflowSection from "@/components/sections/GalleryCoverflowSection";
import VolunteerMarqueeSection from "@/components/sections/VolunteerMarqueeSection";
import FooterSection from "@/components/sections/FooterSection";

export default function Home() {
  return (
    <main className="relative w-full bg-[#180905] overflow-x-clip min-h-screen flex flex-col items-center">
      {/* Section 1: Hero Section (Background.png + Frame 1 (3).png) */}
      <section className="relative w-full overflow-visible z-10">
        {/* Background Layer (Sky, Sunset, Colosseum) */}
        <div className="relative w-full">
          <img
            src="/assets/Background.png"
            alt=""
            className="w-full h-auto object-cover block pointer-events-none"
          />
        </div>

        {/* Foreground Layer (Knight, Horse, Pillars, Stone Floor) */}
        <div className="absolute inset-0 w-full h-full pointer-events-none flex items-end translate-y-[12vw] z-10">
          <img
            src="/assets/Frame 1 (3).png"
            alt=""
            className="w-full h-auto object-contain block max-w-none pointer-events-none"
          />
        </div>
      </section>

      {/* Section 2: Gate Video Section */}
      <section className="relative w-full overflow-visible flex flex-col items-center mt-[-4vw] sm:mt-[-6vw] md:mt-[-8vw] z-20">
        {/* Gate Video Structure Container (250% width) */}
        <div className="relative w-[170%] max-w-none overflow-visible flex justify-center items-center">
          {/* Dalam Video.gif: Positioned behind Gate Video.png frame and centered */}
          <img
            src="/assets/Dalam Video.gif"
            alt=""
            className="absolute inset-0 z-0 w-[37%] h-auto m-auto object-contain pointer-events-none block"
          />

          {/* Gate Video.png: Ancient Stone Arch Gate Frame */}
          <img
            src="/assets/Gate Video.png"
            alt=""
            className="relative z-10 w-full h-auto object-contain pointer-events-none max-w-none block"
          />
        </div>

        {/* Kabut & image 11 Container (Positioned identically, image 11 z-index above Kabut) */}
        <div className="relative z-30 w-[150%] max-w-none overflow-visible flex justify-center mt-[-20vw] pointer-events-none">
          {/* Kabut.png (z-30) */}
          <img
            src="/assets/Kabut.png"
            alt=""
            className="relative z-30 w-full h-auto object-contain pointer-events-none max-w-none block"
          />

          {/* image 11.png: Positioned over Kabut with smaller size and higher z-index (z-40) */}
          <img
            src="/assets/image 11.png"
            alt=""
            className="absolute inset-0 z-40 w-[70%] h-auto m-auto object-contain pointer-events-none max-w-none block"
          />
        </div>
      </section>

      {/* Section 3: Logo Philosophy Section (Gradient Background, dynamic height) */}
      <section
        className="relative w-full z-10 mt-[-30vw] pt-[35vw] pb-24 px-6 md:px-12 lg:px-20 text-[#180905] overflow-hidden flex justify-center items-center"
        style={{
          background: 'linear-gradient(to bottom, hsla(24, 98%, 61%, 1), hsla(33, 98%, 63%, 1), hsla(44, 96%, 80%, 1))',
        }}
      >
        <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Big Title + Main Logo Placeholder */}
          <div className="lg:col-span-6 space-y-8">
            {/* Title Layout matching reference: Bold Sans + Script */}
            <div>
              <h2 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none uppercase text-[#180905]">
                4 ELEMEN
              </h2>
              <span className="block text-3xl sm:text-5xl lg:text-6xl font-serif italic text-[#8C2D09] -mt-1 sm:-mt-2">
                Filosofi Logo
              </span>
            </div>

            {/* Main Logo Showcase Placeholder (Large left object) */}
            <div className="relative w-full aspect-4/3 rounded-3xl bg-[#180905]/10 border-2 border-[#180905]/20 flex flex-col justify-center items-center p-8 text-center shadow-lg backdrop-blur-sm group hover:border-[#8C2D09]/40 transition-colors">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-[#180905]/20 border border-[#180905]/30 flex items-center justify-center mb-4 shadow-inner">
                <span className="text-4xl sm:text-5xl">🛡️</span>
              </div>
              <span className="text-sm sm:text-base font-bold uppercase tracking-widest text-[#8C2D09]">
                [ Placeholder Logo Utama ]
              </span>
              <span className="text-xs sm:text-sm text-[#180905]/70 mt-1">
                Visual Emblem &amp; Identitas Laskar Vokasi
              </span>
            </div>
          </div>

          {/* Right Column: Narrative + 2x2 Grid of Logo Layers */}
          <div className="lg:col-span-6 space-y-10">
            {/* Top Narrative Header */}
            <div className="space-y-4 border-b border-[#180905]/20 pb-8">
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#8C2D09]">
                KONSEPTUALISASI VISUAL
              </h3>
              <p className="text-base sm:text-lg lg:text-xl font-medium leading-snug uppercase text-[#180905]">
                SEBUAH SIMBOL TIDAK HANYA BENTUK ESTETIK. IA MENYATUKAN EMPAT ELEMEN UTAMA YANG SALING MENGUATKAN DALAM MEMBANGUN IDENTITAS VOKASI MODERN.
              </p>
            </div>

            {/* 2x2 Grid Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Item 1 */}
              <div className="space-y-3">
                <div className="w-full h-24 rounded-full bg-[#180905] p-1.5 flex items-center justify-center shadow-md">
                  <div className="w-full h-full rounded-full border border-white/20 bg-white/5 flex items-center justify-center text-white/60 text-xs font-mono">
                    [ Placeholder 01 ]
                  </div>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-[#180905]">
                    BENTUK &amp; SIMBOL
                  </h4>
                  <p className="text-xs sm:text-sm text-[#180905]/80 font-medium">
                    Keseimbangan, perisai kebanggaan, dan arah pergerakan vokasi.
                  </p>
                </div>
              </div>

              {/* Item 2 */}
              <div className="space-y-3">
                <div className="w-full h-24 rounded-full bg-[#180905] p-1.5 flex items-center justify-center shadow-md">
                  <div className="w-full h-full rounded-full border border-white/20 bg-white/5 flex items-center justify-center text-white/60 text-xs font-mono">
                    [ Placeholder 02 ]
                  </div>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-[#180905]">
                    WARNA &amp; ENERGI
                  </h4>
                  <p className="text-xs sm:text-sm text-[#180905]/80 font-medium">
                    Gradasi merah karsa &amp; emas kehormatan lokal.
                  </p>
                </div>
              </div>

              {/* Item 3 */}
              <div className="space-y-3">
                <div className="w-full h-24 rounded-full bg-[#180905] p-1.5 flex items-center justify-center shadow-md">
                  <div className="w-full h-full rounded-full border border-white/20 bg-white/5 flex items-center justify-center text-white/60 text-xs font-mono">
                    [ Placeholder 03 ]
                  </div>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-[#180905]">
                    STRUKTUR &amp; PRESISI
                  </h4>
                  <p className="text-xs sm:text-sm text-[#180905]/80 font-medium">
                    Fondasi ketahanan karya dan standar keahlian industri.
                  </p>
                </div>
              </div>

              {/* Item 4 */}
              <div className="space-y-3">
                <div className="w-full h-24 rounded-full bg-[#180905] p-1.5 flex items-center justify-center shadow-md">
                  <div className="w-full h-full rounded-full border border-white/20 bg-white/5 flex items-center justify-center text-white/60 text-xs font-mono">
                    [ Placeholder 04 ]
                  </div>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-[#180905]">
                    DAMPAK &amp; RESPONSIF
                  </h4>
                  <p className="text-xs sm:text-sm text-[#180905]/80 font-medium">
                    Konektivitas antargenerasi dan keberlanjutan vokasi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: About & Timeline Section */}
      <section className="relative w-full overflow-visible z-20 mt-[-40vw] flex flex-col items-center">
        {/* Background Image: About.png */}
        <img
          src="/assets/About.png"
          alt="About Background"
          className="w-full h-auto object-contain block pointer-events-none max-w-none"
        />

        {/* Content Container Overlay (Positioned over About.png) */}
        <div className="absolute inset-0 w-full h-full pt-[44vw] pb-36 px-4 sm:px-8 lg:px-16 flex flex-col items-center justify-between overflow-visible">
          {/* Header */}
          <div className="text-center max-w-3xl mb-16 sm:mb-24 space-y-4 z-10">
            <span className="inline-block text-[#8C2D09] text-xs sm:text-sm font-bold uppercase tracking-widest">
              Linimasa Kegiatan
            </span>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#180905] tracking-tight uppercase">
              Rangkaian Alur Vokasi
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-[#180905]/80 font-medium max-w-xl mx-auto">
              3 Tahapan utama perjalanan kolaborasi Laskar Vokasi dari inisiasi karya hingga selebrasi puncak.
            </p>
          </div>

          {/* Central Vertical Timeline Container */}
          <div className="relative max-w-5xl w-full my-auto">
            {/* Central Vertical Line */}
            <div className="absolute left-1/2 top-6 bottom-6 w-1.5 -translate-x-1/2 bg-linear-to-b from-[#8C2D09] via-[#E07A39] to-[#FE0000] rounded-full hidden md:block" />

            {/* Timeline Steps List (3 Phases with expanded spacing) */}
            <div className="space-y-24 md:space-y-36 lg:space-y-44">
              {/* Step 1: Left Text, Right Image */}
              <div className="relative flex flex-col md:flex-row items-center justify-between gap-8 md:gap-16">
                {/* Node Dot (Center) */}
                <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#E07A39] border-4 border-white shadow-xl hidden md:flex items-center justify-center z-10">
                  <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                </div>

                {/* Left Card: Content */}
                <div className="w-full md:w-[46%] bg-[#180905]/90 border border-white/20 rounded-3xl p-6 sm:p-10 text-white backdrop-blur-md shadow-2xl space-y-5">
                  <span className="inline-block text-xs sm:text-sm font-bold tracking-widest text-[#FBD068] uppercase">
                    FASE 01
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white">
                    Inisiasi &amp; Kurasi Karya
                  </h3>
                  <ul className="space-y-3 text-sm sm:text-base text-gray-300">
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#E07A39] font-bold">•</span>
                      <span>Diskusi konsep dan kurasi karya vokasi terbaik</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#E07A39] font-bold">•</span>
                      <span>Pendaftaran peserta &amp; rekrutmen tim relawan</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#E07A39] font-bold">•</span>
                      <span>Pemetaan kategori pameran &amp; instalasi</span>
                    </li>
                  </ul>
                </div>

                {/* Right Card: Image Placeholder */}
                <div className="w-full md:w-[46%] aspect-16/10 sm:aspect-4/3 rounded-3xl bg-[#180905]/20 border-2 border-[#180905]/30 flex flex-col justify-center items-center p-8 text-center shadow-lg backdrop-blur-sm group hover:border-[#8C2D09]/50 transition-colors">
                  <span className="text-4xl mb-3">📸</span>
                  <span className="text-sm font-bold uppercase tracking-wider text-[#8C2D09]">
                    [ Placeholder Foto Inisiasi ]
                  </span>
                  <span className="text-xs text-[#180905]/70 mt-1">Dokumentasi Persiapan &amp; Seleksi</span>
                </div>
              </div>

              {/* Step 2: Right Text, Left Image (Flipped on MD) */}
              <div className="relative flex flex-col md:flex-row-reverse items-center justify-between gap-8 md:gap-16">
                {/* Node Dot (Center) */}
                <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#D39B33] border-4 border-white shadow-xl hidden md:flex items-center justify-center z-10">
                  <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                </div>

                {/* Right Card: Content */}
                <div className="w-full md:w-[46%] bg-[#180905]/90 border border-white/20 rounded-3xl p-6 sm:p-10 text-white backdrop-blur-md shadow-2xl space-y-5">
                  <span className="inline-block text-xs sm:text-sm font-bold tracking-widest text-[#FBD068] uppercase">
                    FASE 02
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white">
                    Masterclass &amp; Mentoring
                  </h3>
                  <ul className="space-y-3 text-sm sm:text-base text-gray-300">
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#D39B33] font-bold">•</span>
                      <span>Pelatihan intensif bersama praktisi industri</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#D39B33] font-bold">•</span>
                      <span>Uji coba instalasi seni &amp; prototyping produk</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#D39B33] font-bold">•</span>
                      <span>Pemantapan narasi editorial &amp; desain merek</span>
                    </li>
                  </ul>
                </div>

                {/* Left Card: Image Placeholder */}
                <div className="w-full md:w-[46%] aspect-16/10 sm:aspect-4/3 rounded-3xl bg-[#180905]/20 border-2 border-[#180905]/30 flex flex-col justify-center items-center p-8 text-center shadow-lg backdrop-blur-sm group hover:border-[#8C2D09]/50 transition-colors">
                  <span className="text-4xl mb-3">🎨</span>
                  <span className="text-sm font-bold uppercase tracking-wider text-[#8C2D09]">
                    [ Placeholder Foto Lokakarya ]
                  </span>
                  <span className="text-xs text-[#180905]/70 mt-1">Sesi Workshop &amp; Eksperimen Karya</span>
                </div>
              </div>

              {/* Step 3: Left Text, Right Image */}
              <div className="relative flex flex-col md:flex-row items-center justify-between gap-8 md:gap-16">
                {/* Node Dot (Center) */}
                <div className="absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[#FE0000] border-4 border-white shadow-xl hidden md:flex items-center justify-center z-10">
                  <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                </div>

                {/* Left Card: Content */}
                <div className="w-full md:w-[46%] bg-[#180905]/90 border border-white/20 rounded-3xl p-6 sm:p-10 text-white backdrop-blur-md shadow-2xl space-y-5">
                  <span className="inline-block text-xs sm:text-sm font-bold tracking-widest text-[#FBD068] uppercase">
                    FASE 03
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white">
                    Pameran &amp; Malam Puncak
                  </h3>
                  <ul className="space-y-3 text-sm sm:text-base text-gray-300">
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#FE0000] font-bold">•</span>
                      <span>Pembukaan pameran karya visual &amp; instalasi</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#FE0000] font-bold">•</span>
                      <span>Peluncuran edisi terbatas Majalah Laskar Vokasi</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#FE0000] font-bold">•</span>
                      <span>Penyerahan apresiasi karya &amp; selebrasi puncak</span>
                    </li>
                  </ul>
                </div>

                {/* Right Card: Image Placeholder */}
                <div className="w-full md:w-[46%] aspect-16/10 sm:aspect-4/3 rounded-3xl bg-[#180905]/20 border-2 border-[#180905]/30 flex flex-col justify-center items-center p-8 text-center shadow-lg backdrop-blur-sm group hover:border-[#8C2D09]/50 transition-colors">
                  <span className="text-4xl mb-3">🎉</span>
                  <span className="text-sm font-bold uppercase tracking-wider text-[#8C2D09]">
                    [ Placeholder Foto Malam Puncak ]
                  </span>
                  <span className="text-xs text-[#180905]/70 mt-1">Apresiasi &amp; Selebrasi Komunitas</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Gallery / Event Showcase Coverflow Section */}
      <GalleryCoverflowSection />

      {/* Section 6: Volunteer & Team Showcase Infinite Marquee Section */}
      <VolunteerMarqueeSection />

      {/* Section 7: Footer Section */}
      <FooterSection />
    </main>
  );
}
