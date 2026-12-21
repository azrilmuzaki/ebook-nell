# E-Book Flipbook Interaktif: Sabar dalam Menghadapi Musibah dan Ujian

E-book digital berbentuk flipbook interaktif yang secara **eksklusif** membahas **Bab 1: Sabar dalam Menghadapi Musibah dan Ujian** (hal. 1–38) dari buku *Pendidikan Agama Islam dan Budi Pekerti untuk SMA/SMK/MA Kelas XII* (Kemendikbudristek RI, 2022; Penulis: Rohmat Chozin & Untoro; ISBN `978-602-244-677-4`).

## Identitas Pembuat
- **Nama:** Naylil Ulya Mahdia
- **NIM:** 250101119
- **Kelas:** 3 H

## Struktur File
- `index.html` — Kerangka utama aplikasi flipbook, topbar, navigasi bawah, drawer daftar isi, dan modal kuis.
- `panduan.html` - Buku panduan penggunaan e-book interaktif; dapat dicetak atau disimpan sebagai PDF dari browser.
- `css/styles.css` — Desain sistem modern islami (hijau emerald, ivory, putih, emas lembut), responsif untuk HP, tablet, dan laptop.
- `js/data.js` — Seluruh data materi Bab 1 (ayat, tajwid, mufradat, terjemahan, manfaat, karakter, sikap, kuis, uraian, portofolio, pengayaan).
- `js/pages.js` — Renderer 36 halaman flipbook interaktif.
- `js/app.js` — Kontrol `StPageFlip`, zoom, fullscreen, daftar isi, penyimpanan lokal refleksi & checklist sikap, serta sistem skor otomatis kuis.
- `js/vendor/page-flip.browser.js` — Library `StPageFlip` (`page-flip@2.0.7`) lokal.
- `assets/` — Ilustrasi editorial sampul depan, kisah inspiratif, dan lentera penutup.
- `vercel.json` & `netlify.toml` — Konfigurasi siap deploy ke Vercel atau Netlify.

## Menjalankan di Lokal
```bash
python -m http.server 8080
```
Lalu buka `http://localhost:8080` di browser. Buku panduan tersedia di `http://localhost:8080/panduan.html`.

## Cara Publikasi (Mendapatkan URL Publik)

### Opsi 1 — Netlify Drop (Tercepat, Tanpa CLI)
1. Buka https://app.netlify.com/drop
2. Seret & lepas (drag & drop) seluruh folder proyek ini (`ebook nelly`) ke area upload.
3. Netlify akan langsung menerbitkan URL publik (bisa diganti nama subdomainnya di *Site configuration*).

### Opsi 2 — Vercel CLI
```bash
npx vercel --prod
```
Ikuti langkah login di browser, lalu Vercel akan memberikan URL publik `https://...vercel.app`.

### Opsi 3 — Netlify CLI
```bash
npx netlify-cli deploy --prod --dir=.
```
