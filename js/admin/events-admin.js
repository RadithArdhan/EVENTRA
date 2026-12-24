// Memerlukan: storage.js, utils.js, tables.js, dan bootstrap.bundle.js.

const tbody = document.getElementById("tabel-event");
const form = document.getElementById("form-event");
const modalForm = new bootstrap.Modal(document.getElementById("modal-form"));
const modalHapus = new bootstrap.Modal(document.getElementById("modal-hapus"));

const inputId = document.getElementById("event-id");
const inputNama = document.getElementById("event-nama");
const inputDeskripsi = document.getElementById("event-deskripsi");
const inputTanggal = document.getElementById("event-tanggal");
const inputLokasi = document.getElementById("event-lokasi");
const inputHarga = document.getElementById("event-harga");
const selectKategori = document.getElementById("event-kategori");
const selectStatus = document.getElementById("event-status");
const inputGambar = document.getElementById("event-gambar");
const preview = document.getElementById("gambar-preview");
const perbaruiPratinjau = pasangPratinjauGambar("event-gambar", "gambar-preview");

// Semua kolom yang punya pesan error
const idKolom = [
  "event-nama", "event-deskripsi", "event-tanggal", "event-lokasi",
  "event-harga", "event-kategori", "event-status", "event-gambar",
];

let idHapus = null;

// ===== READ: menampilkan tabel =====
function renderTabel() {
  const data = getData("events");

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-secondary py-3">Belum ada event</td></tr>`;
    return;
  }

  tbody.innerHTML = data
    .map((e) => {
      // Nama kategori diambil lewat category_id
      const kategori = getItemById("categories", e.category_id);
      const warnaStatus = e.status === "Aktif" ? "text-bg-success" : "text-bg-secondary";
      return `
        <tr data-cari="${escapeHtml(e.nama.toLowerCase())}">
          <td>${e.id}</td>
          <td>${escapeHtml(e.nama)}</td>
          <td>${formatTanggal(e.tanggal)}</td>
          <td>${escapeHtml(e.lokasi)}</td>
          <td>${kategori ? escapeHtml(kategori.nama) : "-"}</td>
          <td><span class="badge ${warnaStatus}">${escapeHtml(e.status)}</span></td>
          <td>
            <button type="button" class="btn btn-sm btn-warning me-1" data-aksi="edit" data-id="${e.id}">
              <i class="bi bi-pencil"></i> Edit
            </button>
            <button type="button" class="btn btn-sm btn-danger" data-aksi="hapus" data-id="${e.id}">
              <i class="bi bi-trash"></i> Hapus
            </button>
          </td>
        </tr>`;
    })
    .join("");

  applySearch("cari", "tabel-event");
}

// ===== Bantuan untuk form =====

// Isi pilihan kategori dari tabel categories (dibaca ulang setiap form dibuka,
// jadi kategori yang baru ditambah langsung muncul)
function isiPilihanKategori(dipilih) {
  const kategori = getData("categories");
  if (kategori.length === 0) {
    selectKategori.innerHTML = `<option value="">(belum ada kategori)</option>`;
    return;
  }
  selectKategori.innerHTML =
    `<option value="">Pilih kategori</option>` +
    kategori
      .map((k) => `<option value="${k.id}" ${k.id === dipilih ? "selected" : ""}>${escapeHtml(k.nama)}</option>`)
      .join("");
}

// Jalur gambar di data relatif terhadap folder utama ("assets/img/a.jpg"),
// sedangkan halaman ini ada di folder admin/, jadi perlu "../" di depannya.
// URL lengkap (http..., data:...) dan jalur berawalan "/" dibiarkan.
function resetForm() {
  form.reset();
  inputId.value = "";
  clearInvalid();
  preview.classList.add("d-none");
}

function clearInvalid() {
  idKolom.forEach((id) => setInvalid(id, ""));
}

// ===== Membuka form =====
function bukaFormTambah() {
  resetForm();
  isiPilihanKategori(0);
  document.getElementById("modal-judul").textContent = "Tambah Event";
  modalForm.show();
}

function bukaFormEdit(id) {
  const e = getItemById("events", id);
  if (!e) return;
  resetForm();
  isiPilihanKategori(e.category_id);
  inputId.value = e.id;
  inputNama.value = e.nama;
  inputDeskripsi.value = e.deskripsi;
  inputTanggal.value = e.tanggal;
  inputLokasi.value = e.lokasi;
  inputHarga.value = e.harga;
  selectStatus.value = e.status;
  inputGambar.value = e.gambar;
  perbaruiPratinjau();
  document.getElementById("modal-judul").textContent = "Edit Event";
  modalForm.show();
}

document.getElementById("modal-form").addEventListener("shown.bs.modal", () => {
  inputNama.focus();
});

// ===== CREATE & UPDATE: menyimpan =====
form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearInvalid();

  const id = Number(inputId.value); // 0 = data baru
  const nama = inputNama.value.trim();
  const deskripsi = inputDeskripsi.value.trim();
  const tanggal = inputTanggal.value;
  const lokasi = inputLokasi.value.trim();
  const hargaTeks = inputHarga.value.trim();
  const harga = Number(hargaTeks);
  const kategoriId = Number(selectKategori.value); // pilihan kosong → 0
  const status = selectStatus.value;
  const gambar = inputGambar.value.trim();

  // --- Validasi format ---
  let valid = true;
  if (!nama) { setInvalid("event-nama", "Nama event wajib diisi"); valid = false; }
  if (!deskripsi) { setInvalid("event-deskripsi", "Deskripsi wajib diisi"); valid = false; }
  if (!tanggal) { setInvalid("event-tanggal", "Tanggal wajib diisi"); valid = false; }
  if (!lokasi) { setInvalid("event-lokasi", "Lokasi wajib diisi"); valid = false; }
  if (hargaTeks === "" || !Number.isInteger(harga) || harga < 0) {
    setInvalid("event-harga", "Harga harus berupa bilangan bulat 0 atau lebih");
    valid = false;
  }
  if (!kategoriId) {
    const adaKategori = getData("categories").length > 0;
    setInvalid(
      "event-kategori",
      adaKategori ? "Pilih salah satu kategori" : "Belum ada kategori. Tambahkan kategori terlebih dahulu"
    );
    valid = false;
  }
  if (!valid) return;

  // category_id dan harga disimpan sebagai ANGKA (bukan teks),
  // supaya perbandingan ID di bagian lain program tetap cocok.
  const dataEvent = { nama, deskripsi, tanggal, lokasi, harga, category_id: kategoriId, gambar, status };

  if (id) {
    updateItem("events", id, dataEvent);
    showAlert("success", "Event berhasil diperbarui");
  } else {
    addItem("events", dataEvent);
    showAlert("success", "Event berhasil ditambahkan");
  }
  modalForm.hide();
  renderTabel();
});

// ===== DELETE =====
function mintaHapus(id) {
  const e = getItemById("events", id);
  if (!e) return;

  // Aturan 1: event yang sudah punya pendaftar tidak boleh dihapus
  const jumlahDaftar = getData("registrations").filter((r) => r.event_id === id).length;
  if (jumlahDaftar > 0) {
    showAlert(
      "warning",
      `Event "${e.nama}" tidak bisa dihapus karena sudah memiliki ${jumlahDaftar} pendaftar. Ubah statusnya menjadi "Selesai" jika event sudah berakhir.`
    );
    return;
  }

  // Aturan 2: promosi yang menunjuk event ini ikut terhapus (diberi tahu dulu)
  const jumlahPromosi = getData("promotions").filter((p) => p.event_id === id).length;
  document.getElementById("hapus-catatan").textContent =
    jumlahPromosi > 0 ? `${jumlahPromosi} promosi yang terkait dengan event ini juga akan dihapus.` : "";

  idHapus = id;
  document.getElementById("hapus-nama").textContent = e.nama;
  modalHapus.show();
}

document.getElementById("btn-konfirmasi-hapus").addEventListener("click", () => {
  // Hapus promosi terkait lebih dulu, baru event-nya
  getData("promotions")
    .filter((p) => p.event_id === idHapus)
    .forEach((p) => deleteItem("promotions", p.id));
  deleteItem("events", idHapus);

  idHapus = null;
  modalHapus.hide();
  showAlert("success", "Event berhasil dihapus");
  renderTabel();
});

// ===== Menghubungkan tombol =====
document.getElementById("btn-tambah").addEventListener("click", bukaFormTambah);

tbody.addEventListener("click", (event) => {
  const tombol = event.target.closest("button[data-aksi]");
  if (!tombol) return;
  const id = Number(tombol.dataset.id);
  if (tombol.dataset.aksi === "edit") bukaFormEdit(id);
  else mintaHapus(id);
});

setupSearch("cari", "tabel-event");
renderTabel();