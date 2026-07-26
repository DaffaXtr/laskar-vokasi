# NFR Deep Analysis Playbook — ISO/IEC 25010

## Tujuan
File ini adalah instruksi kerja untuk AI agent (atau reviewer manusia) dalam melakukan **deep analysis** terhadap kualitas sebuah aplikasi web, mengikuti 8 karakteristik kualitas **ISO/IEC 25010**. Analisis dilakukan **berurutan per karakteristik**, tidak paralel, agar setiap tahap punya konteks yang sudah matang dari tahap sebelumnya dan kualitas temuan tetap terjaga.

## Urutan Analisis
1. Functional Suitability (baseline konteks)
2. Security
3. Reliability
4. Performance Efficiency
5. Usability
6. Compatibility
7. Portability
8. Maintainability

> Alasan urutan: Functional Suitability dulu supaya agent paham apa yang seharusnya dilakukan sistem sebelum menilai aspek non-fungsional. Security & Reliability diprioritaskan karena risiko kegagalannya paling tinggi (data bocor, sistem down). Performance & Usability berdampak langsung ke pengguna. Compatibility, Portability, Maintainability lebih ke aspek teknis-arsitektural jangka panjang.

---

## Aturan Umum untuk Agent

1. **Satu karakteristik per sesi/step.** Jangan lompat ke step berikutnya sebelum step sekarang selesai dan outputnya disimpan.
2. **Selalu cari bukti nyata**, bukan asumsi. Bukti bisa dari: source code, file konfigurasi, dokumentasi arsitektur, hasil test, log, atau observasi langsung pada aplikasi berjalan.
3. **Gunakan rubrik skor 1–5** di setiap sub-karakteristik (lihat bagian Rubrik Skor).
4. **Catat gap dan rekomendasi**, bukan cuma status. Setiap temuan "kurang" wajib punya rekomendasi perbaikan yang actionable.
5. **Output setiap step harus mengikuti template laporan** di bagian bawah, supaya bisa digabung jadi satu laporan akhir yang konsisten.
6. **Jangan mengarang metrik.** Kalau data tidak tersedia (misal tidak ada monitoring), tulis "tidak dapat diverifikasi — rekomendasikan instrumentasi" alih-alih menebak angka.

### Rubrik Skor (dipakai di semua step)
| Skor | Arti |
|---|---|
| 1 | Tidak ada implementasi / tidak diperhatikan sama sekali |
| 2 | Ada niat/percobaan tapi tidak konsisten atau banyak celah |
| 3 | Implementasi dasar ada, memenuhi minimum, belum best practice |
| 4 | Baik, mengikuti best practice, ada sedikit ruang peningkatan |
| 5 | Sangat baik, sesuai standar industri, terukur dan terdokumentasi |

---

## Step 0 — Context Gathering (wajib sebelum Step 1)

Sebelum masuk ke karakteristik apapun, kumpulkan konteks berikut:
- Jenis aplikasi web (SPA, MPA, e-commerce, dashboard, dll)
- Tech stack (frontend, backend, database, hosting/infra)
- Target pengguna dan skala (jumlah user, region, device)
- Dokumen requirement yang tersedia (jika ada)
- Arsitektur sistem (monolith/microservices, ada API gateway, dll)

Simpan ini sebagai referensi bersama untuk semua step berikutnya.

---

## Step 1 — Functional Suitability (Kesesuaian Fungsional)

**Definisi ISO:** Kemampuan sistem menyediakan fungsi yang sesuai dengan kebutuhan pengguna yang dinyatakan maupun tersirat.

**Sub-karakteristik:**
- Functional Completeness — apakah semua fungsi yang dibutuhkan sudah ada
- Functional Correctness — apakah fungsi menghasilkan output yang benar
- Functional Appropriateness — apakah fungsi memudahkan tugas pengguna (bukan malah rumit)

**Checklist pertanyaan:**
- Apakah ada daftar requirement/user story yang bisa dicocokkan dengan fitur yang ada?
- Apakah ada fitur yang requirement-nya tidak terpenuhi atau setengah jalan?
- Apakah ada test case (unit/integration/UAT) yang membuktikan fungsi berjalan benar?
- Apakah ada fitur yang ada tapi tidak dibutuhkan pengguna (over-engineering)?

**Bukti yang dicek:** dokumen requirement, backlog/ticket, test report, hasil demo/UAT, code untuk fitur inti.

**Output:** daftar fitur vs status (Lengkap/Sebagian/Tidak Ada), skor per sub-karakteristik, gap list.

---

## Step 2 — Security (Keamanan)

**Definisi ISO:** Kemampuan sistem melindungi data dan membatasi akses hanya untuk pengguna yang berhak.

**Sub-karakteristik:**
- Confidentiality — data hanya bisa diakses pihak berwenang
- Integrity — data tidak bisa diubah tanpa otorisasi
- Non-repudiation — aksi pengguna bisa dibuktikan dan tidak bisa disangkal
- Accountability — aktivitas bisa dilacak ke penggunanya
- Authenticity — identitas pengguna/sistem bisa diverifikasi

**Checklist pertanyaan:**
- Bagaimana mekanisme autentikasi? (password hashing, MFA, session/token management)
- Bagaimana mekanisme otorisasi? (role-based access, endpoint yang tidak dilindungi)
- Apakah data sensitif dienkripsi saat disimpan (at rest) dan saat dikirim (in transit, HTTPS/TLS)?
- Apakah ada proteksi terhadap OWASP Top 10 (SQL Injection, XSS, CSRF, dll)?
- Apakah ada rate limiting / proteksi brute force pada login?
- Apakah ada audit log untuk aktivitas penting (login, perubahan data, akses admin)?
- Bagaimana pengelolaan secret/credential (API key, DB password) — hardcoded atau pakai vault/env?
- Apakah ada validasi input di sisi server (bukan cuma client)?
- Apakah dependency/library ada yang punya known vulnerability (cek versi, CVE)?

**Bukti yang dicek:** kode autentikasi/otorisasi, konfigurasi server (headers, CORS, TLS), file `.env`/secret management, hasil dependency scan, log konfigurasi.

**Output:** temuan per sub-karakteristik, level risiko (Low/Medium/High/Critical) per temuan, skor, rekomendasi mitigasi prioritas.

---

## Step 3 — Reliability (Keandalan)

**Definisi ISO:** Kemampuan sistem menjalankan fungsi tertentu di bawah kondisi yang ditentukan dalam periode waktu tertentu.

**Sub-karakteristik:**
- Maturity — seberapa jarang sistem gagal dalam kondisi normal
- Availability — sistem bisa diakses saat dibutuhkan (uptime)
- Fault Tolerance — sistem tetap berjalan meski ada gangguan/error
- Recoverability — kemampuan pulih setelah gagal/crash

**Checklist pertanyaan:**
- Apakah ada monitoring uptime/downtime dan datanya tersedia?
- Apa yang terjadi jika satu service/dependency (misal database) mati — apakah ada fallback/retry?
- Apakah ada strategi backup dan disaster recovery, dan sudah pernah diuji?
- Apakah error di satu bagian sistem bisa membuat seluruh sistem down (single point of failure)?
- Apakah ada mekanisme graceful degradation (misal fitur non-kritis dimatikan dulu saat overload)?

**Bukti yang dicek:** arsitektur infra (load balancer, redundancy), konfigurasi backup, incident log/history, hasil load/chaos testing jika ada.

**Output:** skor per sub-karakteristik, daftar single point of failure, rekomendasi.

---

## Step 4 — Performance Efficiency (Efisiensi Kinerja)

**Definisi ISO:** Kinerja relatif terhadap jumlah resource yang digunakan dalam kondisi tertentu.

**Sub-karakteristik:**
- Time Behaviour — response time, throughput
- Resource Utilization — pemakaian CPU, memory, bandwidth, storage
- Capacity — batas maksimum yang bisa ditangani sistem

**Checklist pertanyaan:**
- Berapa response time rata-rata untuk halaman/API utama? Ada baseline/SLA?
- Apakah ada load testing/stress testing dan hasilnya?
- Apakah ada bottleneck yang diketahui (query lambat, N+1 query, asset besar tanpa compression)?
- Apakah ada caching (browser cache, CDN, server-side cache, query cache)?
- Bagaimana strategi scaling (vertical/horizontal) jika traffic naik?

**Bukti yang dicek:** hasil profiling/load test, Lighthouse/PageSpeed report, query performance log, konfigurasi caching/CDN.

**Output:** metrik terukur vs target, skor, rekomendasi optimasi.

---

## Step 5 — Usability (Kegunaan)

**Definisi ISO:** Kemudahan sistem dipahami, dipelajari, dioperasikan, dan menarik bagi pengguna.

**Sub-karakteristik:**
- Appropriateness Recognizability — pengguna cepat paham apakah sistem cocok untuk kebutuhannya
- Learnability — mudah dipelajari
- Operability — mudah dioperasikan
- User Error Protection — mencegah/menangani kesalahan input pengguna
- User Interface Aesthetics — tampilan menarik dan konsisten
- Accessibility — bisa digunakan oleh pengguna dengan keterbatasan (disabilitas)

**Checklist pertanyaan:**
- Apakah navigasi konsisten dan intuitif di seluruh halaman?
- Apakah ada validasi form yang jelas dan pesan error yang membantu (bukan generic)?
- Apakah sudah memenuhi standar accessibility dasar (WCAG — alt text, contrast, keyboard navigation)?
- Apakah desain responsive di berbagai ukuran layar?
- Apakah pernah ada usability testing dengan pengguna nyata?

**Bukti yang dicek:** UI/UX langsung, hasil accessibility audit (axe, Lighthouse), feedback pengguna/support ticket terkait kebingungan UI.

**Output:** skor per sub-karakteristik, daftar UX/accessibility issue, rekomendasi.

---

## Step 6 — Compatibility (Kompatibilitas)

**Definisi ISO:** Kemampuan perangkat lunak berjalan berdampingan atau berbagi informasi dengan perangkat/sistem lain.

**Sub-karakteristik:**
- Co-existence — bisa berjalan bersama sistem lain tanpa konflik resource
- Interoperability — bisa bertukar data dengan sistem lain (API, format data standar)

**Checklist pertanyaan:**
- Apakah aplikasi menyediakan API yang terdokumentasi untuk integrasi pihak ketiga?
- Apakah format data pertukaran mengikuti standar umum (JSON, REST/GraphQL, dll)?
- Apakah sudah diuji berjalan berdampingan dengan sistem lain di infra yang sama (tidak rebutan port/resource)?
- Bagaimana penanganan versi API saat ada breaking change?

**Bukti yang dicek:** dokumentasi API, kontrak integrasi, hasil integration test dengan pihak ketiga.

**Output:** skor, daftar titik integrasi dan statusnya, rekomendasi.

---

## Step 7 — Portability (Portabilitas)

**Definisi ISO:** Kemudahan aplikasi dipindahkan atau diakses di berbagai perangkat dan lingkungan berbeda.

**Sub-karakteristik:**
- Adaptability — mudah disesuaikan ke lingkungan berbeda tanpa banyak perubahan
- Installability — mudah dipasang/deploy di lingkungan baru
- Replaceability — komponen mudah diganti dengan komponen lain yang sejenis

**Checklist pertanyaan:**
- Apakah proses deployment terdokumentasi dan bisa direplikasi (misal via Docker/IaC)?
- Apakah aplikasi punya dependency yang mengunci ke satu environment/vendor tertentu (vendor lock-in)?
- Apakah environment (dev/staging/prod) mudah disamakan konfigurasinya?
- Seberapa mudah mengganti satu komponen (misal database engine, storage provider) tanpa merombak sistem?

**Bukti yang dicek:** Dockerfile/IaC script, dokumentasi deployment, konfigurasi environment variable, tingkat coupling ke layanan spesifik vendor.

**Output:** skor, daftar dependency yang berisiko lock-in, rekomendasi.

---

## Step 8 — Maintainability (Pemeliharaan)

**Definisi ISO:** Kemudahan sistem untuk diperbaiki, diubah, atau dikembangkan di masa depan.

**Sub-karakteristik:**
- Modularity — kode terpisah jadi komponen yang jelas tanggung jawabnya
- Reusability — komponen bisa dipakai ulang
- Analysability — mudah dianalisis untuk menemukan penyebab bug
- Modifiability — mudah dimodifikasi tanpa efek samping ke bagian lain
- Testability — mudah dibuat test case-nya

**Checklist pertanyaan:**
- Apakah struktur kode mengikuti pola arsitektur yang jelas (layering, separation of concerns)?
- Berapa test coverage saat ini, dan apakah CI menjalankan test otomatis?
- Apakah ada dokumentasi teknis (README, API doc, diagram arsitektur) yang up to date?
- Apakah ada code smell besar (duplikasi tinggi, fungsi terlalu panjang, coupling tinggi antar modul)?
- Apakah ada standar coding convention dan proses code review yang konsisten?

**Bukti yang dicek:** struktur repo, hasil static analysis (linter, complexity checker), test coverage report, dokumentasi teknis, riwayat pull request/review.

**Output:** skor per sub-karakteristik, daftar technical debt, rekomendasi.

---

## Template Laporan per Step

Gunakan format ini untuk setiap step supaya konsisten:

```markdown
## [Nomor]. [Nama Karakteristik]

### Ringkasan
[1-2 kalimat kondisi umum]

### Skor per Sub-karakteristik
| Sub-karakteristik | Skor (1-5) | Catatan |
|---|---|---|
| ... | ... | ... |

### Temuan Detail
1. [Temuan] — Bukti: [sumber] — Risiko/Dampak: [Low/Medium/High]
2. ...

### Rekomendasi
1. [Rekomendasi actionable, prioritas: Tinggi/Sedang/Rendah]
2. ...
```

---

## Output Akhir (setelah semua step selesai)

Gabungkan seluruh laporan per step menjadi satu dokumen akhir dengan struktur:

1. Executive Summary (skor rata-rata tiap 8 karakteristik + radar/tabel ringkas)
2. Detail per karakteristik (pakai template di atas, urut sesuai Step 1–8)
3. Daftar rekomendasi prioritas tinggi (gabungan dari semua step, diurutkan berdasarkan risiko/dampak)
4. Lampiran (bukti mentah, screenshot, hasil scan/test jika ada)