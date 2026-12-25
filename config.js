// Ganti isi API_URL dengan alamat Web app Apps Script (berakhiran /exec).
// Kalau masih kosong, aplikasi memakai soal contoh.
window.CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycby7Rlj7AYaaNGRZS2IDUdh6_OqnXvZWKzYLWljr5g9LfelCutoAAOcbujyH28Of3sDA/exec',
  TARGET_STEMPEL: 65,      // persen; stempel pekat kalau nilai >= ini dari minimal 10 soal
  SOAL_PER_SESI: 10,
  MENIT_PER_SESI: 10,
  TARGET_HARIAN: 10
};
