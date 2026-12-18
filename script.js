/* ===== GANTI DATA DI SINI ===== */
const SUPABASE_URL = "https://ivczsovhvyxsddvdhwyn.supabase.co";
const SUPABASE_KEY = "sb_publishable_3UwSY0lVXSM-4H96ASgSEg_zlGAeRkW";
const TABLE_NAME = "ucapan";

const DATA = {
  pasangan:"Aisyah & Rizky",
  wanita:"Laura Aisyah", ortuWanita:"Putri dari Bapak Ahmad & Ibu Siti",
  pria:"Rizky Pratama", ortuPria:"Putra dari Bapak Hasan & Ibu Aminah",
  tanggal:"Minggu, 14 Februari 2027",
  jamAkad:"08.00 – 10.00 WIB", tempatAkad:"Resto Bakor",
  jamResepsi:"11.00 – 14.00 WIB", tempatResepsi:"Resto Bakor",
  rekening:"Bank BCA 1234567890 a.n. Laura Aisyah"
};
const WAKTU_ACARA = "2027-02-14T08:00:00+07:00";

const db = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
$$('[data-k]').forEach(e => e.textContent = DATA[e.dataset.k]);
$$('[data-map]').forEach(a => a.href = 'https://maps.app.goo.gl/mcNgZ5GH5N3HjJ8q8?g_st=ic');
const to = new URLSearchParams(location.search).get('to');
if (to) { $('#guest').textContent = to; $('#nama').value = to; }

// musik
const audio = $('#audio'), mb = $('#music');
const ikon = () => { mb.textContent = audio.paused ? '▶' : '❚❚'; mb.setAttribute('aria-label', audio.paused ? 'Putar musik' : 'Jeda musik'); };
audio.onplay = audio.onpause = ikon;
mb.onclick = () => audio.paused ? audio.play().catch(ikon) : audio.pause();

// animasi slide
const io = new IntersectionObserver(list => list.forEach(x => x.target.classList.toggle('in', x.isIntersecting)), {threshold:.15});
$$('section').forEach(s => s.querySelectorAll('.r').forEach((e,i) => e.style.transitionDelay = i * .15 + 's'));

$('#open').onclick = () => {
  $('#open').disabled = true;
  audio.play().catch(ikon); mb.hidden = false;
  scrollTo(0,0);
  $('#cover').classList.add('open');
  setTimeout(() => { $('#cover').hidden = true; document.body.classList.remove('lock'); }, 2400);
  setTimeout(() => $$('.r').forEach(e => io.observe(e)), 900);
};

// countdown
function tick(){
  let t = Math.max(0, Math.floor((new Date(WAKTU_ACARA) - Date.now()) / 1000));
  $('#d').textContent = Math.floor(t/86400);
  $('#h').textContent = Math.floor(t/3600)%24;
  $('#m').textContent = Math.floor(t/60)%60;
  $('#s').textContent = t%60;
}
tick(); setInterval(tick, 1000);

$('#copy').onclick = async e => {
  try { await navigator.clipboard.writeText(DATA.rekening.match(/\d{6,}/)[0]); e.target.textContent = 'Nomor tersalin'; }
  catch { e.target.textContent = 'Salin manual dari teks di atas'; }
};

// ucapan (Supabase)
let ucapan = [];
function render(){
  const hadirCount = ucapan.filter(u => u.hadir === 'Hadir').length;
  $('#total').textContent = `${ucapan.length} ucapan • ${hadirCount} konfirmasi hadir`;
  $('#list').replaceChildren(...ucapan.filter(u => u.pesan && u.pesan.trim() !== '').map(u => {
    const li = document.createElement('li'), b = document.createElement('strong'), k = document.createElement('small'), p = document.createElement('p');
    b.textContent = u.nama; k.textContent = u.hadir; p.textContent = u.pesan;
    li.append(b, k, p); return li;
  }));
}

async function loadUcapan() {
  if (!db) { $('#total').textContent = 'Library Supabase belum terpasang di index.html'; return; }
  const { data, error } = await db
    .from(TABLE_NAME)
    .select('id, nama, hadir, jumlah, pesan, created_at')
    .order('created_at', { ascending: false });
  if (error) {
    $('#total').textContent = `Gagal memuat: ${error.message}`;
    console.error(error);
    return;
  }
  ucapan = data || [];
  render();
}
loadUcapan();

if (db) {
  db.channel(`public:${TABLE_NAME}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: TABLE_NAME }, () => { loadUcapan(); })
    .subscribe();
}

$('#rsvp').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, st = $('#status'), btn = $('#send');
  const nama = $('#nama').value.trim();
  const hadir = $('#hadir').value;
  const jumlah = Number($('#jumlah').value || 1);
  const pesan = $('#pesan').value.trim() || null;

  if (!nama) { st.textContent = 'Isi nama terlebih dahulu.'; return; }
  if (!db) { st.textContent = 'Koneksi Supabase belum siap.'; return; }

  btn.disabled = true; st.textContent = 'Mengirim…';
  const { error } = await db.from(TABLE_NAME).insert([{ nama, hadir, jumlah, pesan }]);
  btn.disabled = false;

  if (error) {
    st.textContent = `Gagal: ${error.message} (code: ${error.code || '-'})`;
    console.error(error);
    return;
  }
  st.textContent = 'Terima kasih! RSVP & ucapan kamu sudah terkirim.';
  f.reset();
  await loadUcapan();
};

// kelopak bunga berjatuhan pelan
for (let i = 0; i < 9; i++) {
  const k = document.createElement('i');
  k.style.cssText = `left:${i*11+3}%;animation-duration:${14+i%4*3}s;animation-delay:-${i*2.7}s`;
  $('#kelopak').append(k);
}
