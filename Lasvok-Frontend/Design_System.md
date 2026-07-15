# AI Agent Build Guide — SIMO × TailAdmin Next.js

> **Audience: AI coding agent (Claude Code / Cursor / Copilot), bukan manusia.**
> Dokumen ini adalah instruksi eksekusi, bukan referensi umum. Ikuti mapping di bawah secara literal.
> Source template asal: `github.com/TailAdmin/free-nextjs-admin-dashboard` (MIT), Tailwind v4, Next.js 14/15, React 18/19, TypeScript.

## PATH LOKAL PROYEK — WAJIB DIPAKAI, JANGAN CLONE ULANG DARI GITHUB

Workspace root: `laskar-vokasi/`

```
laskar-vokasi/
├── free-nextjs-admin-dashboard-main/   ← SOURCE. Referensi template TailAdmin, read-only.
│                                          Jangan diedit langsung, jangan dijalankan sebagai app aktif.
├── Lasvok-Backend/
└── Lasvok-Frontend/                    ← TARGET. Proyek SIMO aktual, di sinilah semua kode final ditulis.
    └── src/
        ├── animations/
        ├── app/
        ├── components/
        ├── context/
        ├── hooks/
        ├── icons/
        ├── lib/
        └── store/
```

**Aturan copy:**
- Setiap kali §2 menyebut "sumber komponen template", file aslinya ada di `laskar-vokasi/free-nextjs-admin-dashboard-main/src/...` — copy ke path yang sepadan di `laskar-vokasi/Lasvok-Frontend/src/...`, lalu modifikasi sesuai kolom "Modifikasi yang Diperlukan" di tabel §2.
- Setelah file dicopy ke `Lasvok-Frontend`, **cek ulang semua import path** — alias `@/` di `Lasvok-Frontend` harus resolve ke `Lasvok-Frontend/src`, bukan menunjuk balik ke folder `free-nextjs-admin-dashboard-main`.
- Jangan pernah menjalankan `import` lintas folder root (mis. `from "../../free-nextjs-admin-dashboard-main/..."`). Kalau ada dependency (icon, util, context) yang belum ada di `Lasvok-Frontend`, copy juga file dependency-nya, jangan reference silang.
- Field `store/` dan `hooks/` di `Lasvok-Frontend` adalah tambahan di luar struktur asli TailAdmin (state management/custom hooks proyek SIMO) — biarkan seperti itu, tidak perlu disamakan dengan template.

---

## 0. ATURAN WAJIB SEBELUM MENULIS KODE

1. **JANGAN generate komponen UI dari nol** kalau ada padanan di §2 tabel mapping. Copy file sumber dari `free-nextjs-admin-dashboard`, lalu modifikasi field/data — jangan reinvent struktur/className.
2. **JANGAN pakai warna Tailwind default** (`blue-500`, `slate-100`, `red-600`, dst). Semua warna WAJIB dari token di `src/app/globals.css` (`brand-*`, `gray-*`, `success-*`, `error-*`, `warning-*`, `blue-light-*`). Lihat §5.
3. **JANGAN pakai `shadow-md`/`shadow-lg` bawaan.** Pakai `shadow-theme-xs/sm/md/lg/xl`.
4. **Import komponen UI dari path yang sudah ada**, bukan bikin ulang: `@/components/ui/button/Button`, `@/components/ui/badge/Badge`, `@/components/ui/table`, dst. Lihat §3.
5. Struktur route Next.js WAJIB ikut App Router pattern template: route group `(admin)` untuk semua halaman ber-sidebar, `(full-width-pages)` untuk halaman auth/error tanpa sidebar. Lihat §4.
6. Setiap generate halaman baru untuk SIMO, **state awal harus pakai layout AdminLayout yang sudah ada** (`AppSidebar` + `AppHeader` + `Backdrop`) — jangan bikin sidebar/header baru.
7. Kalau field/skema data SIMO (mis. NIM, status tugas Pending/Approved/Rejected/Revisi) tidak match persis dengan dummy data template (mis. "Delivered/Pending/Canceled"), **ganti value/interface-nya, tapi struktur komponen & className tetap dipertahankan**.
8. **Untuk semua kebutuhan integrasi API (endpoint, nama field, alur auth, alur upload), rujuk §9 KONTRAK API BACKEND — JANGAN menebak nama field atau bentuk response.** Field WhatsApp misalnya adalah `whats_app`, bukan `whatsapp`. Kalau field belum terdokumentasi, tandai dengan komentar `// TODO: confirm field name with BE`, jangan mengarang.

---

## 1. Struktur Proyek Referensi (dari `free-nextjs-admin-dashboard-main/src/`)

```
src/
├── app/
│   ├── (admin)/                      ← semua halaman ber-sidebar (role Admin/Siber/PK/Mhs)
│   │   ├── (others-pages)/
│   │   │   ├── (tables)/             ← pola untuk List Tugas, Kelola Pengguna, dsb
│   │   │   ├── (forms)/              ← pola untuk form Buat Tugas, Lengkapi Profil
│   │   │   ├── (chart)/
│   │   │   ├── calendar/
│   │   │   └── profile/              ← pola untuk Setting/Profile Screen
│   │   └── (ui-elements)/
│   ├── (full-width-pages)/
│   │   ├── (auth)/signin/            ← pola untuk Login Screen
│   │   ├── (auth)/signup/
│   │   └── (error-pages)/error-404/
│   └── layout.tsx
├── components/
│   ├── ecommerce/    ← REUSE untuk Dashboard Admin (stat cards, recent activity)
│   ├── tables/        ← REUSE untuk semua list/table screen
│   ├── form/           ← REUSE untuk semua form screen (incl. upload tugas)
│   ├── ui/              ← primitives: button, badge, avatar, alert, modal, dropdown, table, images, video
│   ├── auth/            ← REUSE untuk Login Screen
│   ├── header/
│   └── common/
├── layout/
│   ├── AppSidebar.tsx   ← reuse, ganti menu items sesuai role
│   └── AppHeader.tsx    ← reuse
└── context/
    └── SidebarContext.tsx
```

---

## 2. MAPPING WAJIB: Layar SIMO (PRD §4) → Sumber Template

Format kolom "Source (copy dari)" dan "Target (paste ke)" di bawah ini sudah dipotong prefix folder root. Path lengkapnya:
- Source penuh = `laskar-vokasi/free-nextjs-admin-dashboard-main/src/` + path di kolom Source
- Target penuh = `laskar-vokasi/Lasvok-Frontend/src/` + path di kolom Target

| # | Screen SIMO | Aktor | Source (copy dari) | Target (paste ke) | Modifikasi yang Diperlukan |
|---|---|---|---|---|---|
| 1 | Landing Page | Publik | Tidak ada padanan langsung — TailAdmin tidak punya landing marketing page. Custom-build dengan GSAP/Three.js sesuai PRD, tapi tetap pakai token warna & tipografi §5. | `app/(public)/page.tsx` (buat baru) | Full custom, referensi token saja |
| 2 | Login Screen | Semua | `app/(full-width-pages)/(auth)/signin/page.tsx` + `components/auth/SignInForm.tsx` | `app/(full-width-pages)/(auth)/signin/page.tsx` + `components/auth/SignInForm.tsx` | Ganti field email→NIM, hilangkan "Sign up" link (SIMO tidak ada self-registration) |
| 3 | Ubah Password Wajib | Mhs | `components/form/form-elements/DefaultInputs.tsx` (pola) + `components/form/input/InputField.tsx` | `app/(admin)/(auth)/change-password/page.tsx` (buat baru) + `components/form/input/InputField.tsx` (copy as-is) | Buat page baru pola form 2 field (password baru + konfirmasi), pakai `Button` primary |
| 4 | Lengkapi Profil (Onboarding) | Mhs | `app/(admin)/(others-pages)/profile/page.tsx` + `components/user-profile/*` | `app/(admin)/(others-pages)/profile/page.tsx` + `components/user-profile/*` | Sebagian field read-only (disabled input), field WhatsApp/foto pakai `form/input/FileInput.tsx` |
| 5 | Dashboard Mahasiswa (Timeline & Pengumuman) | Mhs | `components/ecommerce/EcommerceMetrics.tsx` + `components/ecommerce/RecentOrders.tsx` | `components/dashboard/StudentMetrics.tsx` + `components/dashboard/AnnouncementList.tsx` (rename saat copy) | Ganti isi card metric jadi "Tugas Aktif / Tugas Selesai", ganti tabel jadi list pengumuman |
| 6 | List Tugas Screen | Mhs | `components/tables/BasicTableOne.tsx` | `components/tables/TaskListTable.tsx` (rename saat copy) | Kolom: Judul Tugas, Deadline, Status (`Badge` warna sesuai §6), Aksi |
| 7 | Detail Tugas & Upload Form | Mhs | `components/form/form-elements/DropZone.tsx` | `components/form/TaskUploadDropzone.tsx` (rename saat copy) | **Single file only** (`submissions.file_url` satu kolom). Sambungkan `onDrop` ke pre-signed URL upload S3 (BR-002, flow lengkap §9.5.5), validasi ekstensi/ukuran sesuai Rules #7 di PRD §12. Re-upload = update file lama, bukan tambah file baru |
| 8 | Dashboard Admin (Statistik & Overview) | Admin | `components/ecommerce/EcommerceMetrics.tsx` + `MonthlyTarget.tsx` + `StatisticsChart.tsx` | `components/dashboard/AdminMetrics.tsx` + `components/dashboard/SubmissionTarget.tsx` + `components/dashboard/SubmissionChart.tsx` (rename saat copy) | Ganti "Customers/Orders" → "Total Mahasiswa/Tugas Aktif/Sudah-Belum Mengumpulkan" (FR-011) |
| 9 | Kelola Pengguna (incl. Bulk Import) | Admin | `components/tables/BasicTableOne.tsx` + `components/form/form-elements/FileInputExample.tsx` | `components/tables/UserManagementTable.tsx` + `components/form/BulkImportInput.tsx` (rename saat copy) | Tambah tombol "Import Excel", tabel CRUD user dengan filter role |
| 10 | Kelola Tugas Screen | Admin | `components/tables/BasicTableOne.tsx` + `components/form/Form.tsx` + `components/ui/modal/*` | `components/tables/TaskManagementTable.tsx` + `components/form/TaskForm.tsx` + `components/ui/modal/*` (copy as-is) | Form: Judul, Deskripsi (`TextArea.tsx`), Deadline (`date-picker.tsx`). **Multi-attachment DropZone di SINI valid** (tabel `attachments` one-to-many ke `tasks`, cascade delete otomatis) — beda dengan upload jawaban Mhs yang single-file |
| 11 | Penilaian & Validasi Screen | Siber | `components/tables/BasicTableOne.tsx` + `components/ui/badge/Badge.tsx` | `components/tables/ValidationTable.tsx` (rename) + `components/ui/badge/Badge.tsx` (copy as-is) | Tambah kolom aksi Approve/Reject (`Button` variant primary/outline) + input teks feedback + **input numerik nilai (`grade numeric(5,2)`)** |
| 12 | Pemantauan Progres Kelompok | PK | `components/ecommerce/DemographicCard.tsx` + `components/tables/BasicTableOne.tsx` | `components/dashboard/GroupProgressCard.tsx` (rename) + `components/tables/GroupProgressTable.tsx` (rename) | Ganti "by country" → "by kelompok", progress bar % pengumpulan per kelompok |
| 13 | Setting/Profile Screen | Semua | `app/(admin)/(others-pages)/profile/page.tsx` | `app/(admin)/(others-pages)/profile/page.tsx` | Reuse langsung, sesuaikan field per role |

**Komponen primitif** (`ui/*`, `layout/AppSidebar.tsx`, `layout/AppHeader.tsx`, `context/SidebarContext.tsx`) dicopy **as-is**, nama file tidak diubah — lihat §3 dan §4.

---

## 3. Komponen UI Primitif — WAJIB reuse, jangan bikin ulang

| Kebutuhan | Import path | Props kunci |
|---|---|---|
| Tombol aksi | `@/components/ui/button/Button` | `size: "sm"\|"md"`, `variant: "primary"\|"outline"`, `startIcon`, `endIcon`, `disabled` |
| Status/label (Pending/Selesai/Revisi) | `@/components/ui/badge/Badge` | `variant: "light"\|"solid"`, `color: "primary"\|"success"\|"error"\|"warning"\|"info"\|"light"\|"dark"`, `size: "sm"\|"md"` |
| Tabel data | `@/components/ui/table` → `Table, TableHeader, TableBody, TableRow, TableCell` | lihat pola di `components/tables/BasicTableOne.tsx` |
| Avatar (foto profil mhs/panitia) | `@/components/ui/avatar` | — |
| Modal (form create/edit tugas, konfirmasi) | `@/components/ui/modal` | — |
| Dropdown (menu aksi per baris tabel) | `@/components/ui/dropdown` | — |
| Alert (notifikasi sukses/gagal submit) | `@/components/ui/alert` | — |
| Input teks | `@/components/form/input/InputField` | — |
| Textarea (deskripsi tugas) | `@/components/form/input/TextArea` | — |
| Upload file (foto profil, jawaban tugas) | `@/components/form/form-elements/DropZone` (drag-drop) atau `@/components/form/input/FileInput` (native) | pakai `react-dropzone`, sudah terpasang di deps |
| Select/dropdown pilihan (role, kelompok) | `@/components/form/Select` | — |
| Date picker (deadline tugas) | `@/components/form/date-picker` | — |
| Checkbox/Radio | `@/components/form/input/Checkbox.tsx`, `Radio.tsx` | — |

---

## 4. Layout & Routing — WAJIB ikuti pola ini

- Semua halaman yang butuh sidebar (Dashboard, List Tugas, Kelola Tugas, dll — screen #4–13 di PRD) **HARUS** ditempatkan di dalam route group `app/(admin)/...` agar otomatis dapat `AppSidebar` + `AppHeader` dari `app/(admin)/layout.tsx`.
- Login, Ubah Password Wajib (kalau dianggap pre-auth), dan error page masuk `app/(full-width-pages)/...` — TANPA sidebar.
- **Menu sidebar per-role**: modifikasi array menu di `src/layout/AppSidebar.tsx`, filter item berdasarkan role user (jangan hardcode kondisi di banyak file — sejalan dengan Rules PRD §12 poin 1: RBAC terpusat).
- Struktur folder route Next.js pakai **route groups** `(namaGroup)` seperti contoh di atas — ini konvensi asli template, pertahankan agar konsisten dengan pattern `layout.tsx` bertingkat.

---

## 5. Design Tokens (WAJIB, sumber: `src/app/globals.css`)

```css
/* Font */
--font-outfit: Outfit, sans-serif;

/* Breakpoint kustom */
2xsm:375px  xsm:425px  sm:640px  md:768px  lg:1024px  xl:1280px  2xl:1536px  3xl:2000px

/* Warna brand/primary */
brand-500: #465fff   (primary utama, ganti sesuai palette resmi fakultas kalau tersedia — lihat §7)
brand-600: #3641f5   (hover state)
brand-50/100/... s.d. 950 tersedia untuk shade lain

/* Warna netral */
gray-25 → gray-950 (skala 12 tingkat), gray-dark: #1a2231 (bg dark mode)
white: #ffffff   black: #101828  ← BUKAN #000000

/* Warna semantic (status) */
success-500: #12b76a   error-500: #f04438   warning-500: #f79009
success-50/error-50/warning-50 untuk background light-variant Badge

/* Tipografi kustom */
text-title-2xl/xl/lg/md/sm  → untuk heading besar (landing page, empty state)
text-theme-xl/sm/xs          → untuk teks UI dashboard/tabel

/* Shadow kustom */
shadow-theme-xs/sm/md/lg/xl
shadow-focus-ring: 0px 0px 0px 4px rgba(70,95,255,.12)  ← dipakai utk :focus input

/* Z-index skala tetap */
z-1, z-9, z-99, z-999, z-9999, z-99999, z-999999
```

---

## 6. Mapping Status Tugas SIMO → Badge Color (WAJIB konsisten di semua screen)

> **UPDATE dari Dokumentasi API Backend (§1 BE — Get Tasks endpoint):** enum status submission yang dikembalikan backend persis 4 nilai berikut, case-sensitive. JANGAN pakai istilah lain ("Selesai", "Diterima", dsb) sebagai value — istilah lain hanya boleh jadi *label tampilan*, value yang dikirim/diterima ke API tetap string ini.

| Value dari API (`status`) | Label tampilan (UI) | `Badge color=` | `Badge variant=` |
|---|---|---|---|
| `Approved` | "Disetujui" / "Selesai" | `success` | `light` |
| `Pending` | "Menunggu Penilaian" | `warning` | `light` |
| `Rejected` | "Ditolak" | `error` | `light` |
| `Revisi` | "Perlu Revisi" | `error` | `light` (boleh dibedakan ke `warning` kalau tim UX mau bedakan dari Rejected — putuskan satu konvensi, jangan campur) |

Contoh:
```tsx
const STATUS_BADGE: Record<string, { color: BadgeColor; label: string }> = {
  Approved: { color: "success", label: "Disetujui" },
  Pending:  { color: "warning", label: "Menunggu Penilaian" },
  Rejected: { color: "error",   label: "Ditolak" },
  Revisi:   { color: "error",   label: "Perlu Revisi" },
};

<Badge color={STATUS_BADGE[submission.status].color} variant="light">
  {STATUS_BADGE[submission.status].label}
</Badge>
```
Taruh mapping ini di satu file util (mis. `lib/statusBadge.ts`), **jangan hardcode if/else status di tiap komponen** — dipakai berulang di screen #6, #7, #10, #11, #12.

---

## 7. Catatan Kustomisasi Brand (menunggu asset dari Pihak Kedua, PRD §9 Prasyarat)

PRD mensyaratkan color palette & tipografi resmi diserahkan Pihak Kedua paling lambat 2 Juli 2026. Jika belum tersedia saat development:
- Pakai `brand-*` token TailAdmin apa adanya sebagai placeholder.
- Begitu palette resmi tersedia: **replace nilai HEX di `--color-brand-*` dalam `globals.css` saja** (satu tempat), jangan cari-ganti className di seluruh komponen — karena semua komponen sudah reference via CSS variable, bukan hardcoded hex.

---

## 8. Dependency yang sudah tersedia di template (jangan install ulang/duplikat)

Cek `package.json` template sebelum menambah library baru untuk fitur upload/date-picker/dsb — kemungkinan besar sudah ada:
- `react-dropzone` → drag-drop upload file tugas
- form handling primitives sudah custom-built (bukan pakai react-hook-form di template asli — **catatan: PRD SIMO §11 menetapkan `react-hook-form`**, jadi saat integrasi, bungkus komponen `InputField`/`Select`/dst template dengan `Controller` dari `react-hook-form`, jangan ganti komponennya)
- date-picker custom di `components/form/date-picker.tsx`

---

## 9. KONTRAK API BACKEND (WAJIB — sumber: `Dokumentasi_API_Backend_SIMO.pdf`)

> Section ini mengunci fakta dari dokumentasi resmi tim BE (Go/Gin + GORM + Redis) **dan** schema dump PostgreSQL (`db_lasvok.sql`). Kalau ada bentrok antara asumsi di §2–§8 dengan bagian ini, **bagian ini yang menang**. Kalau dua sumber ini sendiri bentrok satu sama lain, tandai `// TODO: confirm with BE` — jangan pilih salah satu secara sepihak.

> **Catatan gap data:** `db_lasvok.sql` adalah schema-only dump (semua tabel kosong, termasuk `roles`). Nama role persis (`Admin`/`Siber`/`PK`/`Mahasiswa` dsb, termasuk kapitalisasi) **belum terkonfirmasi dari database maupun dokumentasi API** — masih berdasar istilah di PRD. Jangan hardcode string role-check di frontend sebelum ini dikonfirmasi ke BE (idealnya role di-fetch dan dibandingkan by `role_id` atau slug yang jelas, bukan string bebas).

### 9.5.1 Base config
```
Base URL: process.env.NEXT_PUBLIC_API_URL (default http://localhost:8080/api/v1)
Auth: Bearer JWT di header Authorization, lewat Axios request interceptor
Token disimpan: localStorage key "token" (sesuai contoh resmi BE — pertahankan key ini agar konsisten)
```
Wajib buat wrapper Axios terpusat di `Lasvok-Frontend/src/lib/apiClient.ts` (atau `lib/axios.ts`), **jangan** panggil `fetch`/`axios` langsung di tiap komponen — semua request lewat client ini agar interceptor token konsisten.

### 9.5.2 Field naming — WAJIB diikuti persis (snake_case dari GORM, dikonfirmasi dari `db_lasvok.sql` schema dump PostgreSQL)
Backend GORM auto-convert CamelCase struct field Go → snake_case kolom DB, **kecuali** kasus berikut yang tidak lurus:
- Nomor WhatsApp = `whats_app` (BUKAN `whatsapp`). Berlaku di response API & payload request field profil (§2 item #4 Lengkapi Profil). **Dikonfirmasi ada di tabel `users`, nullable, varchar(20).**
- Selain itu, ikuti pola snake_case standar (`is_first_login`, `is_profile_complete`, `object_key`, `upload_url`, dst — lihat daftar endpoint di 9.5.3).

Saat membuat TypeScript interface/type untuk response API, **JANGAN menebak nama field** — kalau field belum ada di dokumen ini dan agent perlu asumsi, tandai dengan komentar `// TODO: confirm field name with BE` alih-alih menebak camelCase.

### 9.5.2b Skema Database Ground-Truth (sumber: `db_lasvok.sql`, PostgreSQL 17, schema-only dump)

> Tabel ini WAJIB jadi acuan untuk semua TypeScript interface/type frontend. Response API kemungkinan tidak expose 1:1 semua kolom (mis. `password`, `deleted_at`), tapi bentuk data & relasi berikut sudah pasti.

**`users`** — satu tabel untuk SEMUA role (Admin/Siber/PK/Mahasiswa dibedakan lewat `role_id`, bukan tabel terpisah):
```
id, nim (unique), name, password (hashed, JANGAN pernah expose ke FE),
role_id → FK roles.id, group_id → FK groups.id (nullable, cuma relevan utk Mhs),
whats_app (nullable), photo_url (nullable),
is_first_login (default true), is_profile_complete (default false),
created_at, updated_at, deleted_at (soft delete)
```
- **Tidak ada kolom email** — konfirmasi login SIMO murni NIM + password, tidak ada field lain.
- `role_id`/`group_id` di response API kemungkinan sudah di-preload jadi object relasi (`role: {id, name}`, `group: {id, name}`) — konfirmasi bentuk actual ke BE, jangan asumsikan cuma dapat ID mentah.

**`roles`**: `id, name (unique), created_at, updated_at` — TIDAK ada `deleted_at` (no soft-delete). Value `name` yang dipakai (Admin/Siber/PK/Mahasiswa) tidak tercantum di dump ini (tabel kosong, schema-only) — **konfirmasi nama role persis ke BE sebelum hardcode string role-check di frontend**, jangan asumsikan dari PRD.

**`groups`**: `id, name (unique), pk_id (nullable, FK ke users.id — SATU PK per grup), created_at, updated_at` — TIDAK ada `deleted_at`.

**`tasks`**: `id, title, description (nullable), deadline, created_at, updated_at, deleted_at`.

**`attachments`** — **PENTING, koreksi asumsi sebelumnya:** tabel ini menempel ke **TASKS**, bukan ke submissions:
```
id, task_id → FK tasks.id (ON DELETE CASCADE), file_name, file_url,
created_at, updated_at, deleted_at
```
Artinya `attachments` = lampiran/referensi soal yang diupload **Admin** saat membuat tugas (§2 item #10 Kelola Tugas), relasi one-to-many (satu tugas boleh banyak lampiran). **Ini BUKAN tempat jawaban mahasiswa disimpan.**

**`submissions`** — jawaban/pengumpulan mahasiswa, terpisah dari attachments:
```
id, task_id → FK tasks.id, user_id → FK users.id,
file_url (varchar 512, SATU file saja, bukan array),
status (varchar 20, default 'Pending', enum di-enforce di app-level BUKAN di DB — tidak ada CHECK constraint),
grade (numeric 5,2, nullable),
feedback (text, nullable),
graded_by_id → FK users.id (nullable, siapa yang menilai),
created_at, updated_at, deleted_at
```
**UNIQUE constraint `(task_id, user_id)`** — satu mahasiswa hanya boleh punya SATU baris submission per tugas. Konsekuensi penting untuk implementasi:
- Submit pertama kali = create row baru.
- "Upload Ulang" setelah status `Revisi`/`Rejected` = **UPDATE row yang sama** (ganti `file_url`, reset `status` ke `Pending`), BUKAN insert baris baru. Backend kemungkinan expose ini sebagai endpoint yang sama (`POST /mhs/submissions` idempotent by task_id+user_id) atau method PUT terpisah — **konfirmasi ke BE mana yang benar sebelum implementasi**, tandai TODO kalau belum jelas.
- Upload file untuk submission (§9.5.5) tetap **single-file**, jangan build UI multi-file upload untuk jawaban mahasiswa (beda dengan attachment tugas di Admin yang boleh banyak file).

**`announcements`**: `id, title, content, author_id → FK users.id, created_at, updated_at, deleted_at`.

### 9.5.2c Dampak ke Mapping Screen §2 — REVISI

| Screen | Sebelumnya (salah/kurang tepat) | Seharusnya |
|---|---|---|
| #7 Detail Tugas & Upload Form (Mhs) | Diasumsikan `DropZone` boleh multi-file | **Single file only** — `submissions.file_url` cuma 1 kolom. Kalau UI perlu tampilkan "ganti file", itu replace value lama, bukan tambah item baru |
| #10 Kelola Tugas Screen (Admin) | `DropZone` "multi-attachment" disebut sekilas tanpa detail relasi | Ini yang benar-benar pakai relasi one-to-many (`attachments` tabel terpisah, `task_id` FK, cascade delete). Multi-file upload valid DI SINI, bukan di form Mahasiswa |
| #11 Penilaian & Validasi Screen (Siber) | Belum menyebut field nilai numerik | Wajib tambah input numerik untuk `grade` (`numeric(5,2)` → gunakan `<input type="number" step="0.01">` atau sejenis), dikirim bareng `status` & `feedback` saat approve/reject |

### 9.5.3 Daftar Endpoint & Screen Terkait

| Endpoint | Method | Dipakai di Screen (§2 #) | Catatan |
|---|---|---|---|
| `/auth/login` | POST | #2 Login | Response berisi `is_first_login`, `is_profile_complete` — lihat 9.5.4 route guard |
| `/auth/logout` | POST | Header/logout button (semua screen ber-auth) | Token di-blacklist di Redis, tidak perlu frontend handle selain hapus token lokal |
| `/mhs/force-reset-password` | POST | #3 Ubah Password Wajib | Sukses → backend kirim JWT baru, WAJIB replace token lama di localStorage |
| `/mhs/complete-profile` | POST | #4 Lengkapi Profil | Field wajib: nomor WhatsApp (`whats_app`) + pas foto. Sukses → JWT baru juga, replace token |
| `/admin/users` | GET/POST/PUT/DELETE | #9 Kelola Pengguna | CRUD standar |
| `/admin/users/bulk-import` | POST | #9 Kelola Pengguna (Bulk Import) | Terima file `.xlsx`, proses async lewat Asynq queue — response kemungkinan berupa `job_id`, bukan hasil langsung. Tampilkan status "sedang diproses" di UI, jangan asumsikan sinkron |
| `/admin/users/export-credentials` | GET | #9 Kelola Pengguna | Unduh `.csv`, data ini di-cache Redis TTL 2 jam — tampilkan warning di UI kalau link kedaluwarsa |
| `/admin/tasks` | GET/POST/PUT/DELETE | #10 Kelola Tugas | Attachment tugas pakai cascade delete otomatis di BE, frontend tidak perlu handle cleanup manual |
| `/mhs/tasks` | GET | #6 List Tugas Screen, #5 Dashboard Mhs | Response sudah preload status submission terakhir (relasi GORM) — jangan fetch submission terpisah untuk list ini |
| `/mhs/submissions/upload-url` | POST | #7 Detail Tugas & Upload Form | Lihat flow lengkap di 9.5.5 (pre-signed URL) |
| `/mhs/submissions` | POST | #7 Detail Tugas & Upload Form | Dipanggil SETELAH upload PUT ke S3 sukses, bukan sebelum |
| `/admin/stats` | GET | #8 Dashboard Admin | Di-cache BE 60 detik — jangan polling lebih sering dari itu, sia-sia |
| `/announcements` | GET/POST/PUT/DELETE | #5 Dashboard Mhs (list), Admin (CRUD) | List di-cache BE TTL 1 jam dengan auto-invalidation saat CRUD — frontend tidak perlu manual refetch trick |

### 9.5.4 Route Guard Onboarding — WAJIB diimplementasi di layout/middleware, bukan per-page

Setelah login sukses, cek urutan berikut (dari respons `/auth/login`):
```
1. is_first_login === true  → force redirect ke /force-reset-password
2. is_profile_complete === false → force redirect ke /complete-profile
3. keduanya sudah (false, true) → boleh akses /dashboard dan seterusnya
```
Implementasi: taruh logic ini di satu tempat terpusat — Next.js middleware (`Lasvok-Frontend/src/middleware.ts`) atau layout guard di `app/(admin)/layout.tsx` — **jangan duplikasi pengecekan ini di tiap page**, sejalan dengan Rules PRD §12 soal RBAC terpusat.

**Kritis:** setiap kali `/mhs/force-reset-password` atau `/mhs/complete-profile` sukses dipanggil, backend mengembalikan JWT baru dengan flag ter-update. Frontend WAJIB replace token lama di localStorage dengan yang baru sebelum redirect — kalau tidak, guard akan infinite-redirect loop karena token lama masih bawa flag `is_first_login: true`.

### 9.5.5 Flow Upload File Tugas — Direct-to-S3 (WAJIB, berlaku untuk screen #7)

**JANGAN** kirim file besar (PDF/ZIP) langsung ke backend server. Urutan yang benar:
```
1. Frontend → POST /mhs/submissions/upload-url  (kirim nama file)
2. Backend  → response { upload_url, object_key }
3. Frontend → PUT langsung ke upload_url (browser → S3, BUKAN lewat backend)
   header: Content-Type sesuai tipe file asli, body: file biner
   upload_url ini punya TTL 15 menit — kalau expired, ulangi dari langkah 1
4. Setelah PUT sukses (HTTP 200) → Frontend → POST /mhs/submissions dengan object_key
   (baru di titik ini metadata submission tercatat resmi di DB)
```
Komponen `DropZone` (§2 #7, §3) yang di-copy dari template harus dimodifikasi `onDrop` handler-nya untuk implement 4 langkah ini — bukan langsung `onDrop` → upload ke backend seperti behavior default template.

Verifikasi file di S3 dilakukan async oleh worker BE (`s3.HeadObject`) — kalau invalid, status otomatis jadi `Rejected`. **Frontend tidak perlu polling terus-menerus**; cukup refetch status submission saat user kembali ke halaman tugas, atau sediakan tombol manual "Refresh Status".

### 9.5.6 Feedback Revisi/Rejected (untuk §2 #7 dan #11)

Saat Siber mengubah status ke `Revisi`/`Rejected`, response submission menyertakan field `feedback` (text) dan `grade` (numeric, nullable) — tampilkan keduanya di dashboard Mahasiswa dekat status Badge.

**Penting (lihat 9.5.2b):** karena `submissions` punya UNIQUE `(task_id, user_id)`, tombol "Upload Ulang" tidak membuat submission baru — ini meng-update row yang sama. Pastikan state management frontend (mis. React Query cache key) pakai kombinasi `task_id + user_id` sebagai identitas submission, bukan `submission_id` yang dianggap statis, supaya UI konsisten refresh setelah re-upload.

---

## 10. Cara verifikasi ulang token/komponen (kalau file ini basi)

**Prioritas 1 — pakai source lokal yang sudah ada di workspace, jangan clone ulang:**
```bash
cat laskar-vokasi/free-nextjs-admin-dashboard-main/src/app/globals.css        # token warna/font/shadow
ls laskar-vokasi/free-nextjs-admin-dashboard-main/src/components/ui           # primitive komponen
ls laskar-vokasi/free-nextjs-admin-dashboard-main/src/components/ecommerce    # dashboard cards
ls laskar-vokasi/free-nextjs-admin-dashboard-main/src/components/tables       # pola tabel
ls "laskar-vokasi/free-nextjs-admin-dashboard-main/src/app/(admin)"           # struktur routing
```

**Prioritas 2 — HANYA kalau folder `free-nextjs-admin-dashboard-main` sudah dihapus** (lihat §10), baru clone ulang dari GitHub:
```bash
git clone --depth 1 https://github.com/TailAdmin/free-nextjs-admin-dashboard.git
```

---

## 11. Kapan boleh hapus folder `free-nextjs-admin-dashboard-main`

Folder ini adalah source reference, bukan bagian dari aplikasi production Lasvok-Frontend. Boleh dihapus dari workspace **setelah semua kondisi berikut terpenuhi**:

1. Semua item di tabel §2 sudah selesai di-copy & dimodifikasi di `Lasvok-Frontend/src/`.
2. Tidak ada import path di `Lasvok-Frontend` yang menunjuk ke `../free-nextjs-admin-dashboard-main/...` (cek manual: `grep -r "free-nextjs-admin-dashboard" Lasvok-Frontend/src`).
3. Semua dependency npm yang dipakai komponen ter-copy (mis. `react-dropzone`) sudah tercantum di `Lasvok-Frontend/package.json`, bukan cuma ada di `package.json` folder reference.
4. `npm run build` di `Lasvok-Frontend` sukses tanpa error missing-module.
5. Sebelum hapus permanen, sebaiknya `git commit` dulu state terakhir project (bukan folder reference-nya) supaya ada checkpoint kalau ternyata masih butuh rujuk balik — folder reference sendiri tidak perlu di-commit ke repo `Lasvok-Frontend`/`Lasvok-Backend`.

Kalau kelima kondisi ini belum terpenuhi, folder tetap dipertahankan sebagai source of truth untuk komponen yang belum di-build.