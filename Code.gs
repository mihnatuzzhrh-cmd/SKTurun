/**
 * SK Turun! - API bank soal.
 * Tempel di Extensions > Apps Script pada spreadsheet bank soal, lalu Deploy sebagai Web app
 * (Execute as: Me, Who has access: Anyone). Script ini HANYA MEMBACA soal.
 * Tambah atau ubah soal cukup di spreadsheet; tidak perlu deploy ulang.
 */
var SUBTES = ['TWK', 'TIU', 'TKP'];
var HURUF = ['A', 'B', 'C', 'D', 'E'];

function doGet() {
  var sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets().map(function (s) {
    return { name: s.getName(), rows: s.getDataRange().getDisplayValues() };
  });
  var hasil = bacaSemua(sheets);
  hasil.ok = true;
  return ContentService.createTextOutput(JSON.stringify(hasil)).setMimeType(ContentService.MimeType.JSON);
}

/** Jalankan sekali kalau belum punya tab TWK/TIU/TKP. Tab yang sudah ada tidak disentuh. */
function siapkanSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  SUBTES.forEach(function (sub) {
    if (ss.getSheetByName(sub)) return;
    var kepala = ['Soal', 'A', 'B', 'C', 'D', 'E'];
    kepala = kepala.concat(sub === 'TKP' ? ['Poin A', 'Poin B', 'Poin C', 'Poin D', 'Poin E'] : ['Kunci']);
    kepala = kepala.concat(['Pembahasan', 'Topik', 'Sumber', 'Gambar']);
    var s = ss.insertSheet(sub);
    s.getRange(1, 1, 1, kepala.length).setValues([kepala]).setFontWeight('bold');
    s.setFrozenRows(1);
  });
}

function rapikan(v) { return String(v === null || v === undefined ? '' : v).trim(); }

function cariKolom(kepala, nama) {
  for (var i = 0; i < nama.length; i++) {
    var k = kepala.indexOf(nama[i]);
    if (k !== -1) return k;
  }
  return -1;
}

function subtesDari(teks) {
  var t = rapikan(teks).toUpperCase();
  for (var i = 0; i < SUBTES.length; i++) if (t.indexOf(SUBTES[i]) !== -1) return SUBTES[i];
  return '';
}

function tautanAman(v) { var t = rapikan(v); return /^https?:\/\//i.test(t) ? t : ''; }

function sidik(teks) {
  var h = 2166136261;
  for (var i = 0; i < teks.length; i++) {
    h ^= teks.charCodeAt(i);
    h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0;
  }
  return h.toString(36);
}

function bacaSemua(sheets) {
  var soal = [];
  var peringatan = [];
  var dipakai = {};
  sheets.forEach(function (sheet) {
    if (!sheet.rows.length) return;
    var kepala = sheet.rows[0].map(function (h) { return rapikan(h).toLowerCase().replace(/\s+/g, ' '); });
    var kSoal = cariKolom(kepala, ['soal', 'pertanyaan', 'question']);
    if (kSoal === -1) return;
    var kOpsi = HURUF.map(function (h) {
      var l = h.toLowerCase();
      return cariKolom(kepala, [l, 'opsi ' + l, 'pilihan ' + l, 'jawaban ' + l]);
    });
    var kPoin = HURUF.map(function (h) {
      var l = h.toLowerCase();
      return cariKolom(kepala, ['poin ' + l, 'skor ' + l, 'nilai ' + l]);
    });
    var kKunci = cariKolom(kepala, ['kunci', 'kunci jawaban', 'jawaban benar', 'jawaban']);
    var kBahas = cariKolom(kepala, ['pembahasan', 'penjelasan']);
    var kTopik = cariKolom(kepala, ['topik', 'materi']);
    var kSumber = cariKolom(kepala, ['sumber', 'link', 'sumber soal']);
    var kGambar = cariKolom(kepala, ['gambar', 'link gambar']);
    var kSub = cariKolom(kepala, ['subtes', 'kategori', 'jenis']);
    var subTab = subtesDari(sheet.name);

    sheet.rows.slice(1).forEach(function (baris, n) {
      var ambil = function (k) { return k === -1 ? '' : rapikan(baris[k]); };
      var teks = ambil(kSoal);
      var gambar = tautanAman(ambil(kGambar));
      if (!teks && !gambar) return;
      var sub = subTab || subtesDari(ambil(kSub));
      var di = (sub || sheet.name) + ' baris ' + (n + 2) + ': ';
      if (!sub) return peringatan.push(di + 'subtes tidak dikenal (isi TWK, TIU, atau TKP).');

      var opsi = [];
      var poin = [];
      kOpsi.forEach(function (k, i) {
        if (ambil(k) === '') return;
        opsi.push(ambil(k));
        poin.push(ambil(kPoin[i]) === '' ? null : Number(ambil(kPoin[i])));
      });
      if (opsi.length < 2) return peringatan.push(di + 'pilihan jawaban kurang dari dua.');

      var kunci = -1;
      var adaPoin = poin.every(function (p) { return p !== null && !isNaN(p); });
      if (sub === 'TKP') {
        if (!adaPoin) return peringatan.push(di + 'isi kolom Poin A sampai Poin E.');
        kunci = poin.indexOf(Math.max.apply(null, poin));
      } else {
        var k = ambil(kKunci);
        var huruf = k.toUpperCase().replace(/[.)\s]/g, '');
        var letak = HURUF.indexOf(huruf);
        // huruf kunci merujuk ke kolom A-E, meskipun ada kolom yang kosong
        if (letak !== -1 && ambil(kOpsi[letak]) !== '') {
          kunci = kOpsi.slice(0, letak).filter(function (c) { return ambil(c) !== ''; }).length;
        } else {
          kunci = opsi.map(function (o) { return o.toLowerCase(); }).indexOf(k.toLowerCase());
        }
        if (kunci === -1) return peringatan.push(di + 'kunci jawaban tidak cocok dengan pilihan.');
      }

      var id = sub + '-' + sidik(teks + '|' + gambar + '|' + opsi.join('|'));
      if (dipakai[id]) return peringatan.push(di + 'soal ganda, dilewati.');
      dipakai[id] = true;
      var q = {
        id: id, sub: sub, soal: teks, opsi: opsi, kunci: kunci,
        pembahasan: ambil(kBahas), topik: ambil(kTopik), sumber: tautanAman(ambil(kSumber)), gambar: gambar
      };
      if (sub === 'TKP') q.poin = poin;
      soal.push(q);
    });
  });
  return { soal: soal, peringatan: peringatan };
}
