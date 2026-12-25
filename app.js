/* SK Turun! - tampilan dan alur aplikasi. */
(function () {
  'use strict';
  const L = window.Logika, A = window.ART, C = window.CONFIG;
  const SUB = ['TWK', 'TIU', 'TKP'];
  const app = document.getElementById('app');

  // ---------- penyimpanan ----------
  const simpan = (k, v) => { try { localStorage.setItem('skturun.' + k, JSON.stringify(v)); } catch (e) { /* penuh atau diblokir */ } };
  const muat = (k, d) => { try { const v = JSON.parse(localStorage.getItem('skturun.' + k)); return v === null ? d : v; } catch (e) { return d; } };

  let set = Object.assign({ jalur: 'dosen', jam: '19:00' }, muat('set', {}));
  let bank = window.BANK_CONTOH, contoh = true, peringatan = [], diambil = 0, statusBank = '';
  let state = L.emptyState();
  let sesi = null, hasil = null, detak = null;

  const kunciState = () => (contoh ? 'state.contoh' : 'state');
  function pakaiBank(soal, asli) {
    bank = soal; contoh = !asli;
    state = Object.assign(L.emptyState(), muat(kunciState(), {}));
  }

  async function ambilBank() {
    if (!C.API_URL) { statusBank = 'Masih memakai soal contoh. Alamat spreadsheet belum diisi.'; return; }
    try {
      const r = await fetch(C.API_URL, { redirect: 'follow' });
      const d = await r.json();
      if (!d.ok || !Array.isArray(d.soal)) throw new Error('jawaban tidak dikenal');
      peringatan = d.peringatan || [];
      if (!d.soal.length) { statusBank = 'Spreadsheet tersambung, tapi belum ada soal yang bisa dibaca.'; return; }
      diambil = Date.now();
      simpan('bank', { soal: d.soal, peringatan, diambil });
      statusBank = '';
      pakaiBank(d.soal, true);
    } catch (e) {
      statusBank = contoh ? 'Spreadsheet belum bisa dibaca. Sementara memakai soal contoh.' : 'Tidak ada koneksi. Memakai soal yang tersimpan.';
    }
  }

  // ---------- bantuan tampilan ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const punya = () => SUB.filter((s) => bank.some((q) => q.sub === s));
  const semuaStat = () => Object.fromEntries(SUB.map((s) => [s, L.subStats(state, s)]));
  const fokus = () => L.focus(semuaStat(), C.TARGET_STEMPEL, punya());

  const STAMPICON = {
    TWK: (c) => `<path d="M37 34V18" stroke="${c}" stroke-width="2.5"/><path d="M38 18h24v7H38Z" fill="${c}"/><path d="M38 25h24v7H38Z" fill="none" stroke="${c}" stroke-width="1.5"/>`,
    TIU: (c) => `<path d="M50 15a10 10 0 0 0-5 18v3h10v-3a10 10 0 0 0-5-18ZM46 39h8" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`,
    TKP: (c) => `<path d="M50 37c-18-11-10-27 0-16 10-11 18 5 0 16Z" fill="${c}"/>`,
  };
  function stempel(sub, rot) {
    const st = L.subStats(state, sub), pekat = L.isSolid(st, C.TARGET_STEMPEL);
    const c = pekat ? '#0F6B45' : '#B81F2A', dash = pekat ? '' : 'stroke-dasharray="5 4"';
    const isi = st.n ? st.pct + '%' : 'belum';
    return `<button type="button" class="stempel" data-act="mulai" data-sub="${sub}" aria-label="Stempel ${sub}, ${isi}${pekat ? ', sudah pekat' : ''}. Latihan ${sub}">
<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${rot} 50 50)"><circle cx="50" cy="50" r="45" fill="${pekat ? c : 'none'}" fill-opacity=".09" stroke="${c}" stroke-width="3.5" ${dash}/><circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="1.5" ${dash}/>${STAMPICON[sub](c)}
<text x="50" y="61" text-anchor="middle" font-size="20" font-weight="900" fill="${c}" font-family="Archivo">${sub}</text><text x="50" y="77" text-anchor="middle" font-size="13" font-weight="700" fill="${c}" font-family="Courier Prime">${isi}</text></g></svg></button>`;
  }
  const tigaStempel = () => `<div class="baris-stempel">${stempel('TWK', -9)}${stempel('TIU', 7)}${stempel('TKP', -4)}</div>`;

  const tabJalur = () => `<div class="tabs">${[['dosen', 'DOSEN'], ['wi', 'WIDYAISWARA']].map(([v, l]) =>
    `<button type="button" data-act="jalur" data-v="${v}" aria-pressed="${set.jalur === v}">${l}</button>`).join('')}</div>`;
  const kepala = (judul, sub, gambar) => `<header class="kepala"><div><h1 class="cap">${judul}</h1><p>${sub}</p></div>${gambar || ''}</header>`;

  // ---------- halaman ----------
  const SURAT = [
    'Hai. SK-ku sudah turun. Makasih ya, waktu itu kamu tetap buka satu soal walau capek.',
    'Aku nulis ini dari meja kerjaku sendiri. Yang kamu cicil pelan-pelan itu kepakai semua.',
    'Kalau hari ini cuma sanggup lima soal, nggak apa-apa. Aku sampai ke sini juga dicicil.',
    'Soal yang sering kamu salah itu? Sekarang aku bisa jelasin ke orang lain. Terusin, ya.',
    'Jangan bandingin sama orang lain dulu. Bandingin sama kamu yang kemarin.',
  ];

  function beranda() {
    const now = new Date(), hari = L.streak(state.days, now), ini = L.todayCount(state.days, now);
    const kurang = SUB.filter((s) => !L.isSolid(L.subStats(state, s), C.TARGET_STEMPEL));
    const d = set.jalur === 'dosen', T = C.TARGET_HARIAN;
    const lembar = Array.from({ length: T }, (_, i) => `<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M3 2h13l5 5v21H3Z" fill="${i < ini ? '#0F6B45' : 'none'}" stroke="${i < ini ? '#0F6B45' : '#B5AE9C'}" stroke-width="2"/>${i < ini ? '<path d="M7 17l4 4 7-8" fill="none" stroke="#fff" stroke-width="3"/>' : ''}</svg>`).join('');
    const f = fokus();
    return `<header class="atas">${A.logo}<div class="catatan">${A.flame}<div><b>${hari} hari</b><span>${hari ? 'rajin terus' : 'ayo mulai'}</span></div></div></header>
<p class="slogan">Turun tangan dulu, SK menyusul.</p>
${tabJalur()}
<section class="map"><div class="bingkai">${A.desk[set.jalur][kurang.length ? 0 : 1]}</div>
<div class="kertas"><h2>Ini mejamu nanti, ${d ? 'Bu Dosen' : 'Bu Widyaiswara'}.</h2>
<p class="mono">${kurang.length ? `Kumpulkan stempel ${kurang.join(', ')} untuk membuka bingkai SK.` : 'Ketiga stempel pekat. Bingkai SK-mu terbuka!'}</p>
${tigaStempel()}<p class="kecil">Pekat kalau nilai ${C.TARGET_STEMPEL}% ke atas dari minimal 10 soal.</p></div></section>
<button type="button" class="tombol" data-act="mulai" data-sub="${f}">Kejar stempel ${f} · ${C.MENIT_PER_SESI} menit</button>
<section class="disposisi"><div class="judul"><b>DISPOSISI HARI INI</b><strong>${Math.min(ini, T)}/${T}</strong></div><div class="lembar">${lembar}</div>
<p class="mono">${ini >= T ? `Beres! Hari ini ${ini} soal. Boleh rebahan.` : `${T - ini} berkas lagi, lalu boleh rebahan.`}</p></section>
<section class="amplop">${A.envelope}<div class="surat mono"><b>Surat dari kamu di masa depan:</b><br>"${SURAT[Math.floor(Date.now() / 864e5) % SURAT.length]}"</div></section>`;
  }

  function jalur() {
    const d = set.jalur === 'dosen';
    const langkah = [['exam', 'SKD', 'TWK, TIU, TKP'], ['mic', 'SKB', d ? 'Ilmu & microteaching' : 'Kompetensi bidang'], ['id', 'NIP terbit', 'Resmi jadi CPNS'], ['shield', 'Latsar, lalu PNS', 'Masa percobaan'],
      ['desk', d ? 'Asisten Ahli' : 'Ahli Pertama', 'Mejamu sendiri'], ['star', d ? 'Lektor' : 'Ahli Muda', 'Naik jenjang'], ['medal', d ? 'Lektor Kepala' : 'Ahli Madya', 'Makin berpengaruh'], ['crown', d ? 'Profesor' : 'Ahli Utama', 'Puncak jenjang']];
    return `${kepala('JALUR PENGANGKATAN', 'Delapan anak tangga, satu-satu saja.')}${tabJalur()}
<section class="map"><div class="bingkai">${A.stairs[set.jalur]}</div></section>
<ol class="tangga">${langkah.map(([ic, j, k], i) => `<li class="${i ? '' : 'aktif'}"><span class="ikon">${A.step[ic]}</span><div class="kartu"><div><b>${j}</b><span class="mono">${k}</span></div><em>${i ? 'ANTRE' : 'DIPROSES'}</em></div></li>`).join('')}</ol>
<p class="kecil terang">Ringkasan umum. Cek aturan resmi di pengumuman instansimu.</p>`;
  }

  function pilihMap() {
    const st = semuaStat();
    const item = [['campur', 'Campuran', 'TWK, TIU, TKP jadi satu']].concat(punya().map((s) => [s, s,
      { TWK: 'Wawasan kebangsaan', TIU: 'Intelegensia umum', TKP: 'Karakteristik pribadi' }[s]]));
    return `${kepala('LEMBAR UJIAN', 'Pilih map yang mau dikerjakan.', A.girl.wave)}
<div class="daftar">${item.map(([v, j, k]) => {
      const n = v === 'campur' ? bank.length : bank.filter((q) => q.sub === v).length;
      return `<button type="button" class="folder" data-act="mulai" data-sub="${v}"><span><b>${j}</b><span class="mono">${k}</span></span><span class="angka">${n} soal${v !== 'campur' && st[v].n ? `<br><strong>${st[v].pct}%</strong>` : ''}</span></button>`;
    }).join('')}</div>`;
  }

  const menit = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const sisa = () => Math.max(0, Math.ceil((sesi.batas - Date.now()) / 1000));

  function lembar() {
    const q = sesi.soal[sesi.i], p = sesi.pilih, sudah = p !== null;
    const g = sudah ? L.grade(q, p) : null;
    const map = sesi.soal.map((_, i) => `<svg viewBox="0 0 28 22" aria-hidden="true"><path d="M1 3h10l3 4h13v14H1Z" fill="${i < sesi.i + (sudah ? 1 : 0) ? '#F2C66D' : 'none'}" stroke="${i <= sesi.i ? '#F2C66D' : '#6FA394'}" stroke-width="2"/></svg>`).join('');
    const opsi = q.opsi.map((o, i) => {
      let k = '', tanda = '';
      if (sudah && i === q.kunci) { k = 'benar'; tanda = '✓'; }
      else if (sudah && i === p) { k = g.benar ? 'benar' : 'salah'; tanda = g.benar ? '✓' : '✕'; }
      if (sudah && q.poin) tanda = q.poin[i] + ' poin';
      return `<button type="button" class="opsi ${k}" data-act="jawab" data-i="${i}" ${sudah ? 'aria-disabled="true"' : ''}><span class="huruf">${'ABCDE'[i]}</span><span class="teks">${esc(o)}</span><b>${tanda}</b></button>`;
    }).join('');
    let pose = 'think', judul = 'Hmm, pelan-pelan.', isi = 'Cari kata kuncinya dulu. Kamu pasti bisa.', warna = 'kuning';
    if (sudah) {
      const bahas = esc(q.pembahasan || (g.benar ? 'Lanjut ke berkas berikutnya.' : 'Jawaban terbaik: ' + 'ABCDE'[q.kunci] + '.'));
      if (g.poin === 5) { pose = 'cheer'; judul = q.poin ? 'Yeay, 5 poin!' : 'Yeay, BENAR!'; isi = bahas; warna = 'hijau'; }
      else if (g.benar) { pose = 'wave'; judul = 'Hampir sempurna, ' + g.poin + ' poin.'; isi = bahas; warna = 'hijau'; }
      else { pose = 'wave'; judul = 'Nggak apa-apa, direvisi.'; isi = (q.poin ? 'Poin tertinggi ada di ' : 'Jawabannya ') + 'ABCDE'[q.kunci] + '. ' + (q.pembahasan ? bahas : ''); warna = 'merah'; }
    }
    return `<div class="bar mono"><span>LEMBAR UJIAN ${q.sub} · ${sesi.i + 1}/${sesi.soal.length}</span><span>${sesi.batas ? `<b class="jam" id="jam">${menit(sisa())}</b>` : '<b class="jam">revisi</b>'}<button type="button" class="akhiri" data-act="akhiri">Akhiri</button></span></div>
<div class="map-kecil">${map}</div>
<section class="soal">${q.gambar ? `<img src="${esc(q.gambar)}" alt="Gambar soal">` : ''}<p>${esc(q.soal)}</p>${opsi}</section>
${sudah && g.benar ? `<div class="konfeti">${A.confetti}</div>` : ''}
<div class="obrolan">${A.girl[pose]}<div class="balon ${warna}" aria-live="polite"><b>${judul}</b><br>${isi}</div></div>
${sudah ? `<div class="lanjut">${q.sumber ? `<a class="mono" href="${esc(q.sumber)}" target="_blank" rel="noopener">Lihat sumber soal</a>` : '<span></span>'}<button type="button" data-act="lanjut">${sesi.i + 1 < sesi.soal.length ? 'Lanjut' : 'Lihat hasil'}</button></div>` : ''}`;
  }

  function layarHasil() {
    const h = hasil, rasio = h.maks ? Math.round((h.poin / h.maks) * 100) : 0;
    const art = A.party.replace('__JUDUL__', 'HASIL ' + (h.sub === 'campur' ? 'CAMPURAN' : h.sub))
      .replace('__POIN__', h.poin).replace('__MAKS__', h.maks).replace('__CAP__', rasio >= C.TARGET_STEMPEL ? 'MANTAP' : 'GAS LAGI').replace('__BENAR__', h.benar);
    const mini = (v, l, k) => `<div class="mini ${k}"><b>${v}</b><span class="mono">${l}</span></div>`;
    return `<div class="rayakan"><h1>BERKASMU DITERIMA!</h1><p class="mono">${h.pesan}</p></div>
${art}
<div class="tiga">${mini(h.benar, 'benar', 'hijau')}${mini(h.revisi, 'revisi', 'merah')}${mini(menit(h.detik), 'waktu', 'manila')}</div>
${h.revisi ? `<button type="button" class="tombol" data-act="revisi-hasil">Revisi ${h.revisi} jawaban</button>` : `<button type="button" class="tombol" data-act="lagi">Satu map lagi</button>`}
<a class="tombol polos" href="#berkas">Kembali ke meja impian</a>`;
  }

  const WARNA = { TWK: '#A81E3B', TIU: '#C25A14', TKP: '#6B4BA8' };
  const SUBICON = {
    TWK: '<path d="M13 32V9M14 10h18v7H14Z" stroke="#fff" stroke-width="3" fill="#fff"/><path d="M14 18h18v6H14Z" fill="none" stroke="#fff" stroke-width="1.5"/>',
    TIU: '<path d="M20 7a10 10 0 0 0-5 18v4h10v-4a10 10 0 0 0-5-18ZM16 33h8" fill="#fff" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
    TKP: '<path d="M20 32C3 21 10 6 20 16c10-10 17 5 0 16Z" fill="#fff"/>',
  };
  function ulangi() {
    const w = L.wrongList(state, bank);
    if (!w.length) {
      return `${kepala('BERKAS DIREVISI', 'Meja revisi bersih.', A.girl.cheer)}<div class="daftar"><p class="kosong">Belum ada jawaban yang perlu diulang. Yang salah saat latihan otomatis masuk ke sini.</p><a class="tombol" href="#latihan">Buka lembar ujian</a></div>`;
    }
    return `${kepala('BERKAS DIREVISI', `${w.length} jawaban. Santai,<br>masih bisa diperbaiki.`, A.pen)}
<div class="daftar"><button type="button" class="tombol" data-act="revisi-semua">Revisi semua berkas</button>
${w.map((q) => `<button type="button" class="revisi" data-act="revisi-satu" data-id="${esc(q.id)}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${WARNA[q.sub]}"/><g transform="translate(3 3) scale(.85)">${SUBICON[q.sub]}</g></svg><span><span class="meta"><b class="mono">${q.sub}${q.topik ? ' · ' + esc(q.topik) : ''}</b><em>REVISI</em></span><span class="teks">${esc(q.soal || 'Soal bergambar')}</span></span></button>`).join('')}</div>`;
  }

  function lencana(label, ket, warna, buka) {
    const c = buka ? warna : '#A9A393';
    const titik = Array.from({ length: 24 }, (_, i) => { const r = i % 2 ? 27 : 32; return (40 + r * Math.cos(i * Math.PI / 12)).toFixed(1) + ',' + (36 + r * Math.sin(i * Math.PI / 12)).toFixed(1); }).join(' ');
    return `<div class="lencana ${buka ? '' : 'kunci'}"><svg viewBox="0 0 80 92" role="img" aria-label="${ket}${buka ? ', sudah diraih' : ', belum terbuka'}"><path d="M26 56l-9 32 12-6 9 9 4-30ZM54 56l9 32-12-6-9 9-4-30Z" fill="${c}" opacity=".75"/><polygon points="${titik}" fill="${c}"/><circle cx="40" cy="36" r="20" fill="none" stroke="#fff" stroke-width="2"/><text x="40" y="43" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" font-family="Archivo">${label}</text></svg><span class="mono">${ket}</span></div>`;
  }

  function tautanPengingat() {
    const [j, m] = set.jam.split(':');
    const t = L.dayKey(new Date()).replace(/-/g, '') + 'T' + j + m + '00';
    const akhir = new Date(); akhir.setHours(Number(j), Number(m) + 10, 0, 0);
    const u = L.dayKey(akhir).replace(/-/g, '') + 'T' + String(akhir.getHours()).padStart(2, '0') + String(akhir.getMinutes()).padStart(2, '0') + '00';
    const app_ = !window.TANPA_SW && location.protocol.startsWith('http') ? location.href.split('#')[0] : '';
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Latihan SK Turun! (10 soal)') +
      '&details=' + encodeURIComponent('Turun tangan dulu, SK menyusul. ' + app_) + '&dates=' + t + '/' + u + '&recur=' + encodeURIComponent('RRULE:FREQ=DAILY');
  }

  function progres() {
    const now = new Date(), b = L.badges(state, C.TARGET_STEMPEL, now);
    const tumpuk = L.lastSeven(state.days, now).map((h, i) => {
      const n = Math.min(8, Math.ceil(h.n / 5));
      const s = n ? Array.from({ length: n }, (_, k) => `<rect x="${3 + (k % 2) * 3}" y="${82 - k * 11}" width="34" height="9" rx="1.5" fill="${i === 6 ? '#F4B728' : '#fff'}" stroke="#1D1B22" stroke-width="1.5"/>`).join('')
        : '<rect x="4" y="82" width="34" height="9" rx="1.5" fill="none" stroke="#A9A393" stroke-width="1.5" stroke-dasharray="3 3"/>';
      return `<div class="mono"><b>${h.n}</b><svg viewBox="0 0 42 92" aria-hidden="true">${s}</svg><span>${h.label}</span></div>`;
    }).join('');
    const sumber = contoh ? statusBank : `Tersambung ke spreadsheet · ${bank.length} soal · diambil ${new Date(diambil).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. ${statusBank}`;
    return `${kepala('LEMARI PRESTASI', b.seratus || state.total ? 'Lihat, sudah sejauh ini!' : 'Rak masih kosong. Isi yuk!', A.girl.cheer)}
<section class="map"><div class="kertas rak">${lencana('5', 'hari beruntun', '#C25A14', b.beruntun)}${lencana('100', 'soal pertama', '#B81F2A', b.seratus)}${lencana('TWK', 'TWK kuat', '#0F6B45', b.TWK)}${lencana('TIU', 'TIU kuat', '#0F6B45', b.TIU)}${lencana('TKP', 'TKP kuat', '#0F6B45', b.TKP)}${lencana('SK', 'SK turun', '#B81F2A', b.sk)}</div></section>
<section class="kotak"><b>TUMPUKAN BERKAS · soal per hari</b><div class="tumpuk">${tumpuk}</div></section>
<section class="kotak">${tigaStempel()}<p class="kecil">Pekat kalau nilai ${C.TARGET_STEMPEL}% ke atas dari minimal 10 soal.</p></section>
<section class="kotak"><b>PENGINGAT HARIAN</b><div class="ingat"><input type="time" id="jam-ingat" value="${esc(set.jam)}" aria-label="Jam pengingat"><a id="tautan-ingat" href="${esc(tautanPengingat())}" target="_blank" rel="noopener">Pasang di Google Calendar</a></div><p class="kecil">Sekali simpan, Calendar mengingatkan tiap hari.</p></section>
<section class="kotak"><b>BANK SOAL</b><p class="mono">${esc(sumber)}</p>${contoh ? `<p class="kecil">${bank.length} soal contoh. Progres soal contoh disimpan terpisah.</p>` : ''}
${peringatan.length ? `<details><summary>${peringatan.length} baris dilewati</summary><ul>${peringatan.slice(0, 50).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></details>` : ''}
${C.API_URL ? '<button type="button" class="tombol polos garis" data-act="segarkan">Ambil ulang soal</button>' : ''}</section>`;
  }

  // ---------- sesi ----------
  function mulai(soal, sub, pakaiJam) {
    if (!soal.length) return;
    sesi = { soal, sub, i: 0, pilih: null, mulai: Date.now(), batas: pakaiJam ? Date.now() + C.MENIT_PER_SESI * 60000 : 0, jawaban: [], awal: semuaStat() };
    hasil = null;
    clearInterval(detak);
    if (pakaiJam) detak = setInterval(tik, 500);
    ke('latihan');
  }
  function tik() {
    if (!sesi) return clearInterval(detak);
    const el = document.getElementById('jam');
    if (el) el.textContent = menit(sisa());
    if (sisa() <= 0) selesai();
  }
  function selesai() {
    clearInterval(detak);
    const s = sesi; sesi = null;
    if (!s || !s.jawaban.length) return ke('latihan');
    const nilai = s.jawaban.map((x) => L.grade(x.q, x.p));
    const salah = s.jawaban.filter((x) => !L.grade(x.q, x.p).benar).map((x) => x.q);
    const naik = SUB.find((x) => L.subStats(state, x).pct > s.awal[x].pct);
    hasil = {
      sub: s.sub, salah, benar: nilai.length - salah.length, revisi: salah.length,
      poin: nilai.reduce((a, x) => a + x.poin, 0), maks: nilai.length * 5,
      detik: Math.round((Math.min(Date.now(), s.batas || Date.now()) - s.mulai) / 1000),
      pesan: naik ? `Stempel ${naik} makin pekat.` : 'Satu berkas lagi masuk lemari.',
    };
    ke('hasil');
  }

  // ---------- rute & aksi ----------
  const NAV = [['berkas', 'Berkas', '<path d="M3 7h7l2 2h9v10H3Z"/>'], ['jalur', 'Jalur', '<path d="M4 20h4v-5h4v-5h4V5h4"/>'], ['latihan', 'Latihan', '<path d="M5 19l1-4L16 5l3 3L9 18Z"/>'], ['ulangi', 'Ulangi', '<path d="M4 10a8 8 0 1 1 1 7M4 5v5h5"/>'], ['progres', 'Progres', '<path d="M8 4h8v5a4 4 0 0 1-8 0Zm4 9v4m-4 3h8"/>']];
  const HAL = { berkas: beranda, jalur, latihan: () => (sesi ? lembar() : pilihMap()), hasil: () => (hasil ? layarHasil() : pilihMap()), ulangi, progres };
  const rute = () => (HAL[location.hash.slice(1)] ? location.hash.slice(1) : 'berkas');
  const nav = document.getElementById('nav');

  function gambar(tetap) {
    const r = rute(), y = window.scrollY;
    app.innerHTML = HAL[r]();
    nav.hidden = r === 'hasil' && !!hasil;
    nav.innerHTML = NAV.map(([h, l, p]) => `<a href="#${h}" ${h === r ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${l}</a>`).join('');
    window.scrollTo(0, tetap ? y : 0);
  }
  function ke(r) { if (location.hash === '#' + r) gambar(); else location.hash = r; }

  const AKSI = {
    jalur: (el) => { set.jalur = el.dataset.v; simpan('set', set); gambar(true); },
    mulai: (el) => mulai(L.pickSession(bank, state, el.dataset.sub, C.SOAL_PER_SESI, Math.random), el.dataset.sub, true),
    lagi: () => mulai(L.pickSession(bank, state, hasil.sub, C.SOAL_PER_SESI, Math.random), hasil.sub, true),
    'revisi-hasil': () => mulai(hasil.salah.slice(), hasil.sub, false),
    'revisi-semua': () => mulai(L.wrongList(state, bank), 'campur', false),
    'revisi-satu': (el) => mulai(bank.filter((q) => q.id === el.dataset.id), 'campur', false),
    jawab: (el) => {
      if (!sesi || sesi.pilih !== null) return;
      const q = sesi.soal[sesi.i];
      sesi.pilih = Number(el.dataset.i);
      sesi.jawaban.push({ q, p: sesi.pilih });
      state = L.record(state, q, sesi.pilih, new Date());
      simpan(kunciState(), state);
      gambar(true);
      const t = app.querySelector('.lanjut');
      if (t) t.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    lanjut: () => {
      if (!sesi) return;
      if (sesi.i + 1 >= sesi.soal.length) return selesai();
      sesi.i++; sesi.pilih = null; gambar();
    },
    akhiri: () => selesai(),
    segarkan: async (el) => { el.disabled = true; el.textContent = 'Mengambil...'; sesi = null; await ambilBank(); gambar(true); },
  };
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && AKSI[el.dataset.act]) AKSI[el.dataset.act](el);
  });
  document.addEventListener('change', (e) => {
    if (e.target.id !== 'jam-ingat' || !e.target.value) return;
    set.jam = e.target.value; simpan('set', set);
    document.getElementById('tautan-ingat').href = tautanPengingat();
  });
  window.addEventListener('hashchange', () => gambar());

  // ---------- mulai ----------
  const simpanan = C.API_URL ? muat('bank', null) : null;
  if (simpanan) { peringatan = simpanan.peringatan || []; diambil = simpanan.diambil; pakaiBank(simpanan.soal, true); }
  else pakaiBank(window.BANK_CONTOH, false);
  if (location.hash === '#hasil') location.hash = 'berkas';
  gambar();
  ambilBank().then(() => { if (!sesi) gambar(true); });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.TANPA_SW) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
