// ===== 1. Pengaturan dasar =====
// Awalan "eventra_" mencegah bentrok dengan project lain
// yang berjalan di alamat localhost yang sama.
const PREFIX = "eventra_";

// ===== 2. Fungsi dasar baca/tulis =====
// LocalStorage hanya bisa menyimpan teks, jadi data diubah
// ke teks (JSON.stringify) saat disimpan dan dikembalikan
// ke array/objek (JSON.parse) saat dibaca.
function getData(key) {
  const raw = localStorage.getItem(PREFIX + key);
  if (!raw) return [];

  try {
    const hasil = JSON.parse(raw);
    // Data yang valid sebagai JSON tapi bukan daftar (mis. angka) juga ditolak
    return Array.isArray(hasil) ? hasil : [];
  } catch (error) {
    // Teks rusak (mis. diubah manual): abaikan, jangan hentikan halaman
    console.warn(`Data "${key}" rusak dan diabaikan.`, error);
    return [];
  }
}

function saveData(key, data) {
  localStorage.setItem(PREFIX + key, JSON.stringify(data));
}

// ===== 3. Fungsi CRUD umum =====
// Dipakai untuk semua tabel (events, categories, dst).

// ID baru = ID terbesar yang ada + 1
function getNextId(list) {
  return list.length ? Math.max(...list.map((item) => item.id)) + 1 : 1;
}

function getItemById(key, id) {
  return getData(key).find((item) => item.id === Number(id));
}

function addItem(key, item) {
  const list = getData(key);
  item.id = getNextId(list);
  list.push(item);
  saveData(key, list);
  return item;
}

function updateItem(key, id, changes) {
  const list = getData(key).map((item) =>
    item.id === Number(id) ? { ...item, ...changes } : item
  );
  saveData(key, list);
}

function deleteItem(key, id) {
  const list = getData(key).filter((item) => item.id !== Number(id));
  saveData(key, list);
}

// ===== 4. Data awal (seed) =====
// Dijalankan sekali saja, saat LocalStorage masih kosong.
function initSeedData() {
  if (localStorage.getItem(PREFIX + "seeded")) return;

  saveData("users", [
    { id: 1, nama: "Admin EVENTRA", username: "admin", email: "admin@eventra.com", password: "admin123", role: "admin" },
    { id: 2, nama: "Budi Santoso", username: "budi", email: "budi@mail.com", password: "budi123", role: "user" },
  ]);

  saveData("categories", [
    { id: 1, nama: "Teknologi" },
    { id: 2, nama: "Bisnis" },
    { id: 3, nama: "Pendidikan" },
  ]);

  saveData("events", [
    { id: 1, nama: "Seminar AI untuk Pemula", deskripsi: "Pengenalan kecerdasan buatan dan penerapannya sehari-hari.", tanggal: "2027-01-15", lokasi: "Jakarta", harga: 0, category_id: 1, gambar: "assets/img/seminar-ai.jpg", status: "Aktif" },
    { id: 2, nama: "Workshop Web Development", deskripsi: "Belajar membuat website dari nol bersama praktisi.", tanggal: "2027-01-22", lokasi: "Bandung", harga: 75000, category_id: 1, gambar: "assets/img/workshop-web.jpg", status: "Aktif" },
    { id: 3, nama: "Startup Pitch Day", deskripsi: "Presentasi ide startup di depan investor.", tanggal: "2027-02-05", lokasi: "Surabaya", harga: 100000, category_id: 2, gambar: "assets/img/pitch-day.jpg", status: "Aktif" },
    { id: 4, nama: "Seminar Digital Marketing", deskripsi: "Strategi pemasaran digital untuk bisnis kecil.", tanggal: "2027-02-12", lokasi: "Bekasi", harga: 50000, category_id: 2, gambar: "assets/img/digital-marketing.jpg", status: "Aktif" },
    { id: 5, nama: "Pelatihan Public Speaking", deskripsi: "Teknik berbicara percaya diri di depan umum.", tanggal: "2027-02-20", lokasi: "Online", harga: 0, category_id: 3, gambar: "assets/img/public-speaking.jpg", status: "Aktif" },
    { id: 6, nama: "Webinar Beasiswa Luar Negeri", deskripsi: "Tips dan strategi mendapatkan beasiswa.", tanggal: "2026-11-30", lokasi: "Online", harga: 0, category_id: 3, gambar: "assets/img/beasiswa.jpg", status: "Selesai" },
  ]);

  saveData("promotions", [
    { id: 1, judul: "Belajar AI Gratis!", banner: "assets/img/banner-ai.jpg", deskripsi: "Daftar sekarang, kuota terbatas.", event_id: 1, aktif: true },
    { id: 2, judul: "Workshop Web Development", banner: "assets/img/banner-web.jpg", deskripsi: "Bangun website pertamamu.", event_id: 2, aktif: true },
    { id: 3, judul: "Startup Pitch Day", banner: "assets/img/banner-pitch.jpg", deskripsi: "Tampilkan idemu ke investor.", event_id: 3, aktif: true },
  ]);

  // Peserta & pendaftaran dibuat kosong; terisi saat ada yang mendaftar.
  saveData("participants", []);
  saveData("registrations", []);

  localStorage.setItem(PREFIX + "seeded", "true");
}

// Jalankan otomatis setiap file ini dimuat
initSeedData();