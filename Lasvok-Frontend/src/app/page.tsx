import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-neutral-950 text-white font-sans">
      {/* Header / Navbar */}
      <header className="border-b border-brand-sand/10 bg-black/20">
        <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold tracking-tight text-brand-gold">SIMO Laskar Vokasi</span>
          <Link
            href="/signin"
            className="py-2 px-5 bg-brand-gold hover:bg-brand-yellow-light text-black text-xs font-bold rounded-full transition"
          >
            Masuk
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center items-center py-20 px-6 max-w-4xl mx-auto text-center space-y-8">
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight bg-linear-to-r from-brand-gold via-brand-orange to-brand-red bg-clip-text text-transparent">
          Sistem Manajemen Ospek Fakultas
        </h1>
        <p className="text-brand-sand/80 text-base sm:text-lg max-w-2xl leading-relaxed">
          Selamat datang mahasiswa baru di platform SIMO Laskar Vokasi. Platform ini digunakan untuk penyebaran informasi, pembagian tugas kelompok, pengumpulan tugas, dan pemantauan aktivitas ospek.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/signin"
            className="py-3 px-8 bg-brand-orange hover:bg-brand-orange/80 text-black font-bold rounded-lg transition text-sm"
          >
            Masuk ke Aplikasi
          </Link>
          <a
            href="#features"
            className="py-3 px-8 border border-brand-sand/20 hover:bg-white/5 text-brand-sand font-semibold rounded-lg transition text-sm"
          >
            Pelajari Fitur
          </a>
        </div>
      </main>

      {/* Features Section */}
      <section id="features" className="py-20 border-t border-brand-sand/10 bg-black/10">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-2xl font-bold text-center text-brand-gold mb-12">Fitur Utama Sistem</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 border border-brand-sand/10 bg-black/20 rounded-xl space-y-2">
              <h3 className="text-lg font-semibold text-brand-orange">Onboarding Berantai</h3>
              <p className="text-xs text-brand-sand/60">Proses login pertama wajib reset password dan melengkapi profil (no. WhatsApp & pas foto) sebelum mengakses dashboard.</p>
            </div>
            <div className="p-6 border border-brand-sand/10 bg-black/20 rounded-xl space-y-2">
              <h3 className="text-lg font-semibold text-brand-orange">Direct S3 Upload</h3>
              <p className="text-xs text-brand-sand/60">Pengumpulan tugas dilakukan langsung dari browser ke penyimpanan S3-compatible melalui pre-signed URL yang aman.</p>
            </div>
            <div className="p-6 border border-brand-sand/10 bg-black/20 rounded-xl space-y-2">
              <h3 className="text-lg font-semibold text-brand-orange">Siber & PK Panel</h3>
              <p className="text-xs text-brand-sand/60">Kemudahan bagi Siber untuk melakukan validasi & penilaian, serta PK untuk memantau progres tugas kelompok bimbingan.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-brand-sand/10 bg-black/40 py-6 text-center text-xs text-brand-sand/40">
        &copy; {new Date().getFullYear()} Laskar Vokasi. All Rights Reserved.
      </footer>
    </div>
  );
}
