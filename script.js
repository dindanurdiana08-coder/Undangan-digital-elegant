
/* ===== KONFIGURASI DYSEBAR.IN ===== */
const SHEET_URL = "https://script.google.com/macros/s/AKfycbx07LeX6KEFaEgbOsR_lRBK3n04jR8hXvlNSAL4EawzJJCNEtavBHse33Fq6FOeRqsxVQ/exec";

const UNDANGAN_ID = "aisyah-fadlan";

const DATA = {
  pasangan: "Aisyah & Fadlan",
  wanita: "Aisyah Putri",
  ortuWanita: "Putri dari Bapak Ahmad & Ibu Siti",
  pria: "Fadlan Ramadhan",
  ortuPria: "Putra dari Bapak Hasan & Ibu Aminah",
  tanggal: "Minggu, 14 Februari 2027",
  jamAkad: "08.00 – 10.00 WIB",
  tempatAkad: "Masjid Agung Depok",
  jamResepsi: "11.00 – 14.00 WIB",
  tempatResepsi: "Nama Gedung, Depok",
  rekening: "Bank BCA 1234567890 a.n. Aisyah Putri"
};

const WAKTU_ACARA = "2027-02-14T08:00:00+07:00";

/* ===== DATA UNDANGAN ===== */
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

$$('[data-k]').forEach(e => {
  e.textContent = DATA[e.dataset.k];
});

$$('[data-map]').forEach(a => {
  a.href = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(DATA[a.dataset.map]);
});

const to = new URLSearchParams(location.search).get('to');

if (to) {
  $('#guest').textContent = to;
  $('#nama').value = to;
}

/* ===== MUSIK ===== */
const audio = $('#audio');
const mb = $('#music');

const ikon = () => {
  mb.textContent = audio.paused ? '▶' : '❚❚';
  mb.setAttribute(
    'aria-label',
    audio.paused ? 'Putar musik' : 'Jeda musik'
  );
};

audio.onplay = audio.onpause = ikon;

mb.onclick = () => {
  audio.paused
    ? audio.play().catch(ikon)
    : audio.pause();
};

/* ===== ANIMASI SLIDE ===== */
const io = new IntersectionObserver(list => {
  list.forEach(x =>
    x.target.classList.toggle('in', x.isIntersecting)
  );
}, { threshold: .15 });

$$('section').forEach(s => {
  s.querySelectorAll('.r').forEach((e, i) => {
    e.style.transitionDelay = i * .15 + 's';
  });
});

$('#open').onclick = () => {
  $('#open').disabled = true;

  audio.play().catch(ikon);
  mb.hidden = false;
  scrollTo(0, 0);

  $('#cover').classList.add('open');

  setTimeout(() => {
    $('#cover').hidden = true;
    document.body.classList.remove('lock');
  }, 2400);

  setTimeout(() => {
    $$('.r').forEach(e => io.observe(e));
  }, 900);
};

/* ===== COUNTDOWN ===== */
function tick() {
  let t = Math.max(
    0,
    Math.floor((new Date(WAKTU_ACARA) - Date.now()) / 1000)
  );

  $('#d').textContent = Math.floor(t / 86400);
  $('#h').textContent = Math.floor(t / 3600) % 24;
  $('#m').textContent = Math.floor(t / 60) % 60;
  $('#s').textContent = t % 60;
}

tick();
setInterval(tick, 1000);

/* ===== SALIN REKENING ===== */
$('#copy').onclick = async e => {
  try {
    await navigator.clipboard.writeText(
      DATA.rekening.match(/\d{6,}/)[0]
    );
    e.target.textContent = 'Nomor tersalin';
  } catch {
    e.target.textContent = 'Salin manual dari teks di atas';
  }
};

/* ===== LIVE WEDDING WISHES ===== */
let ucapan = [];

function render() {
  $('#total').textContent = ucapan.length + ' ucapan';

  $('#list').replaceChildren(
    ...ucapan.map(u => {
      const li = document.createElement('li');
      const b = document.createElement('strong');
      const k = document.createElement('small');
      const p = document.createElement('p');

      b.textContent = u.nama || 'Tamu';
      k.textContent = u.hadir || '';
      p.textContent = u.pesan || '';

      li.append(b, k, p);
      return li;
    })
  );
}

/* Ambil ucapan dari Google Sheets */
async function ambilUcapan() {
  try {
    const url = SHEET_URL +
      '?undangan_id=' + encodeURIComponent(UNDANGAN_ID) +
      '&_=' + Date.now();

    const response = await fetch(url);
    if (!response.ok) throw new Error('Gagal membaca data');

    const hasil = await response.json();

    if (Array.isArray(hasil)) {
      ucapan = hasil.reverse();
      render();
    }
  } catch (error) {
    console.error('Gagal mengambil ucapan:', error);
  }
}

/* Ambil ucapan saat website dibuka */
ambilUcapan();

/* Periksa ucapan baru setiap 5 detik */
setInterval(ambilUcapan, 5000);

/* Kirim RSVP dan ucapan */
$('#rsvp').onsubmit = async e => {
  e.preventDefault();

  const f = e.target;
  const st = $('#status');
  const btn = $('#send');

  const data = {
    ...Object.fromEntries(new FormData(f)),
    undangan_id: UNDANGAN_ID,
    waktu: new Date().toISOString()
  };

  data.nama = String(data.nama || '').trim();
  data.pesan = String(data.pesan || '').trim();

  if (!data.nama) {
    st.textContent = 'Isi nama terlebih dahulu.';
    return;
  }

  if (!data.pesan) {
    st.textContent = 'Isi ucapan terlebih dahulu.';
    return;
  }

  if (data.nama.length > 80 || data.pesan.length > 1000) {
    st.textContent = 'Nama atau pesan terlalu panjang.';
    return;
  }

  btn.disabled = true;
  st.textContent = 'Mengirim ucapan...';

  try {
    await fetch(SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(data)
    });

    st.textContent =
      'Ucapan sedang dikirim. Mohon tunggu sinkronisasi.';

    f.reset();

    /* Isi ulang daftar dari server setelah pengiriman */
    setTimeout(ambilUcapan, 2500);

  } catch (error) {
    console.error(error);
    st.textContent = 'Gagal mengirim. Periksa koneksi internet.';
  } finally {
    btn.disabled = false;
  }
};

/* ===== KELOPAK BUNGA ===== */
for (let i = 0; i < 9; i++) {
  const k = document.createElement('i');

  k.style.cssText =
    `left:${i * 11 + 3}%;` +
    `animation-duration:${14 + i % 4 * 3}s;` +
    `animation-delay:-${i * 2.7}s`;

  $('#kelopak').append(k);
}
