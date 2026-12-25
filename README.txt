SK Turun! - latihan SKD CPNS
============================

A. PASANG APLIKASINYA (GitHub Pages)
1. Buat repository baru yang Public di GitHub, misalnya "skturun".
2. Ekstrak ZIP. Di GitHub: Add file > Upload files > choose your files,
   pilih SEMUA file sekaligus (tidak ada folder), lalu Commit changes.
3. Settings > Pages > Source: Deploy from a branch > main / (root) > Save.
4. Tunggu beberapa menit, buka https://NAMA-AKUN.github.io/skturun/ di Chrome HP.
5. Menu titik tiga > "Tambahkan ke layar utama" / "Instal aplikasi".
   Sampai di sini aplikasi sudah jalan dengan 18 soal contoh.

B. SAMBUNGKAN BANK SOAL (Google Sheets)
1. Buka spreadsheet bank soalmu > Extensions > Apps Script.
2. Hapus isi Code.gs di sana, tempel isi file Code.gs dari ZIP ini, Save.
3. Belum punya tab TWK/TIU/TKP? Pilih fungsi "siapkanSheet" > Run (sekali saja).
4. Deploy > New deployment > Web app.
   Execute as: Me.  Who has access: Anyone.  Deploy, lalu salin URL (/exec).
5. Di GitHub, buka config.js > ikon pensil, tempel URL di antara tanda kutip
   API_URL: '...'  lalu Commit changes.
6. Buka aplikasi > Progres > Bank soal. Harus tertulis "Tersambung ke spreadsheet".

C. FORMAT SOAL (baris 1 = judul kolom)
TWK dan TIU : Soal | A | B | C | D | E | Kunci | Pembahasan | Topik | Sumber | Gambar
TKP         : Soal | A | B | C | D | E | Poin A | Poin B | Poin C | Poin D | Poin E |
              Pembahasan | Topik | Sumber | Gambar
- Kunci diisi huruf (A-E) atau teks jawabannya persis.
- Pembahasan, Topik, Sumber, Gambar boleh kosong. Gambar = link https ke gambar.
- Satu tab campuran juga bisa: tambahkan kolom "Kategori" berisi TWK/TIU/TKP.
- Baris yang dilewati tercantum di Progres > Bank soal, lengkap dengan nomor barisnya.
- Menambah atau mengubah soal cukup di spreadsheet; tidak perlu deploy ulang.

D. PERLU DIKETAHUI
- Progres tersimpan di HP itu saja. Menghapus data Chrome ikut menghapus progres.
- Siapa pun yang tahu URL Web app bisa membaca soalnya. Jangan taruh data pribadi.
- TKP: jawaban di bawah 4 poin masuk menu Ulangi.
- Target stempel, jumlah soal per sesi, dan durasi bisa diubah di config.js.
