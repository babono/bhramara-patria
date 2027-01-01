# Bhramara Patria · PK-236

Situs angkatan PK-236 LPDP "Bhramara Patria" — Next.js (App Router) dengan Notion sebagai CMS.

Halaman: **Beranda** (`/`), **Tentang** (`/tentang`), **Awardee** (`/awardee`, direktori dengan pencarian & filter), **Blog** (`/blog` + `/blog/[slug]`), **Tools** (`/tools`), **Kontak** (`/kontak`).

## Menjalankan

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Tanpa konfigurasi apa pun, situs berjalan dengan **data contoh bawaan** (dari desain asli). Setelah Notion dikonfigurasi, konten diambil dari Notion dan di-cache 5 menit (ISR).

## Setup Notion

### 1. Buat integration

1. Buka [notion.so/my-integrations](https://www.notion.so/my-integrations) → **New integration** (Internal).
2. Salin **Internal Integration Secret** → ini `NOTION_TOKEN`.

### 2. Buat 3 database

Buat database (full-page) dengan properti berikut. Nama properti fleksibel terhadap kapitalisasi; alternatif bahasa Indonesia di kolom kanan juga dikenali.

**Awardees** (`NOTION_AWARDEES_DB_ID`)

| Properti     | Tipe      | Nilai / alternatif                              |
| ------------ | --------- | ----------------------------------------------- |
| `Name`       | Title     | Nama lengkap                                    |
| `Nickname`   | Rich text | alt: `Panggilan`, `Nama Panggilan`                                |
| `University` | Rich text | alt: `Universitas`, `Kampus`, `Universitas Tujuan Studi`                    |
| `Program`    | Rich text | alt: `Program Studi`, `Prodi`                   |
| `Jenjang`    | Select    | `S2` / `S3` (alt: `Degree`)                     |
| `Lokasi`     | Select    | `Dalam Negeri` / `Luar Negeri` (alt: `Location`) |
| `Kelompok`   | Select    | mis. `Cendana`, `Arum Dalu` (alt: `Group`, `Nama Kelompok`) |
| `Email`      | Email     | Menentukan siapa yang boleh masuk. Tidak pernah ditampilkan |
| `Peran Situs` | Select   | `Reviewer` untuk yang boleh meninjau dan menerbitkan |

**Blog** (`NOTION_BLOG_DB_ID`) — isi artikel ditulis langsung di body halaman Notion (paragraf, heading, list, quote, gambar, kode — semuanya dirender).

| Properti           | Tipe      | Keterangan                                                        |
| ------------------ | --------- | ----------------------------------------------------------------- |
| `Judul`            | Title     | Judul artikel                                                     |
| `Status`           | Select    | `Menunggu` / `Perlu revisi` / `Terbit`. **Hanya `Terbit` yang tampil** |
| `Kategori`         | Select    | `Refleksi`, `Tips Beasiswa`, `Pengabdian`, `Studi`, `Komunitas`, `Budaya` |
| `Penulis`          | Rich text | Nama penulis                                                      |
| `Kampus`           | Rich text | Kampus penulis                                                    |
| `Ringkasan`        | Rich text | Ringkasan singkat                                                 |
| `Catatan Reviewer` | Rich text | Terlihat oleh penulis di halaman Cerita saya                      |
| `Tanggal`          | Date      | Tanggal terbit, diisi otomatis saat diterbitkan dari situs        |
| `Menit`            | Number    | Menit baca                                                        |
| `Unggulan`         | Checkbox  | Tampil sebagai "Cerita utama"                                     |
| `Slug`             | Rich text | Alamat artikel; dibuat dari judul jika kosong                     |
| `Ditinjau Oleh`    | Rich text | Diisi otomatis                                                    |
| `Awardee`          | Relation  | Ke database Awardees; menandai pemilik cerita                     |

**Tools** (`NOTION_TOOLS_DB_ID`)

| Properti   | Tipe      | Keterangan                                                                              |
| ---------- | --------- | ---------------------------------------------------------------------------------------- |
| `Name`     | Title     | Judul tautan                                                                              |
| `Section`  | Select    | `Panduan LPDP` / `Template Dokumen` / `Tautan Penting` / `Komunitas Angkatan`             |
| `URL`      | URL       | Tautan tujuan (path internal seperti `/awardee` juga bisa)                                |
| `LinkType` | Select    | `download` (↓) / `internal` (→) / `external` (↗)                                          |
| `Order`    | Number    | Urutan tampil dalam seksi                                                                 |

### 3. Hubungkan database ke integration

Di setiap database: menu `···` → **Connections** → pilih integration kamu. (Tanpa langkah ini API akan menjawab 404.) Integration perlu izin **Read**, **Insert**, dan **Update content**.

### 4. Isi environment variables

```bash
cp .env.example .env.local
```

```env
NOTION_TOKEN=secret_xxx
NOTION_AWARDEES_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_BLOG_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NOTION_TOOLS_DB_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

Database ID = 32 karakter hex pada URL database (`notion.so/workspace/<ID>?v=...`). Saat deploy (mis. Vercel), set variabel yang sama di dashboard environment variables.

## Login dan cerita awardee

Awardee masuk dengan Google, menulis di `/tulis`, dan memantau statusnya di `/cerita-saya`. Reviewer membaca dan menerbitkan di `/tinjau`. Yang boleh masuk hanya email yang ada di kolom `Email` database Awardees; reviewer ditentukan oleh kolom `Peran Situs`. Mengubah keduanya di Notion langsung berlaku.

1. Buka [Google Cloud Console](https://console.cloud.google.com/) → buat project → **APIs & Services**.
2. Atur **OAuth consent screen**: tipe **External**, lalu **Publish app**. Situs hanya meminta alamat email, jadi tidak perlu verifikasi Google.
3. **Credentials** → **Create credentials** → **OAuth client ID** → **Web application**. Isi **Authorized redirect URIs**:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<domain-situs>/api/auth/callback/google`
4. Isi `.env.local` (dan environment variables saat deploy):

```env
AUTH_SECRET=      # openssl rand -base64 33
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
```

Di luar Vercel, tambahkan juga `AUTH_TRUST_HOST=true`.

Siapa pun yang bisa mengedit database Awardees di Notion bisa memberi akses reviewer, jadi batasi izin editnya.

## Catatan

- Konten Notion di-cache 5 menit (`REVALIDATE_SECONDS` di `lib/notion.ts`).
- Bagian yang belum dikonfigurasi memakai data contoh (lihat `FALLBACK_*` di `lib/notion.ts`). Setelah `NOTION_BLOG_DB_ID` diisi, Blog hanya menampilkan cerita asli.
- Aset desain (maskot Ara, batik, dsb.) ada di `public/assets/`; sumber desain asli di folder `Yearbook Website Conversion/`.
