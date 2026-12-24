// Memerlukan: storage.js, utils.js, tables.js, dan bootstrap.bundle.js.

const tbody = document.getElementById("tabel-promosi");
const form = document.getElementById("form-promosi");
const modalForm = new bootstrap.Modal(document.getElementById("modal-form"));
const modalHapus = new bootstrap.Modal(document.getElementById("modal-hapus"));

const inputId = document.getElementById("promosi-id");
const inputJudul = document.getElementById("promosi-judul");
const inputDeskripsi = document.getElementById("promosi-deskripsi");
const selectEvent = document.getElementById("promosi-event");
const inputBanner = document.getElementById("promosi-banner");
const cekAktif = document.getElementById("promosi-aktif");
const preview = document.getElementById("banner-preview");

const idKolom = ["promosi-judul", "promosi-deskripsi", "promosi-event", "promosi-banner"];

// Pratinjau banner (fungsi dari tables.js)
const perbaruiPratinjau = pasangPratinjauGambar("promosi-banner", "banner-preview");

let idHapus = null;

// ===== READ: menampilkan tabel =====
function renderTabel() {
  const data = getData("promotions");

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-secondary py-3">Belum ada promosi</td></tr>`;
    return;
  }

  tbody.innerHTML = data
    .map((p) => {
      // Nama event diambil lewat event_id
      const ev = getItemById("events", p.event_id);
      const badge = p.aktif
        ? `<span class="badge text-bg-success">Aktif</span>`
        : `<span class="badge text-bg-secondary">Nonaktif</span>`;
      return `
        <tr data-cari="${escapeHtml(p.judul.toLowerCase())}">
          <td>${p.id}</td>
          <td>${escapeHtml(p.judul)}</td>
          <td>${ev ? escapeHtml(ev.nama) : "-"}</td>
          <td>${badge}</td>
          <td>
            <button type="button" class="btn btn-sm btn-warning me-1" data-aksi="edit" data-id="${p.id}">
              <i class="bi bi-pencil"></i> Edit
            </button>
            <button type="button" class="btn btn-sm btn-danger" data-aksi="hapus" data-id="${p.id}">
              <i class="bi bi-trash"></i> Hapus
            </button>
          </td>
        </tr>`;
    })
    .join("");

  applySearch("cari", "tabel-promosi");
}

// ===== Bantuan untuk form =====

// Pilihan event dibaca ulang setiap form dibuka. Event yang sudah selesai
// tetap bisa dipilih, tetapi diberi tanda agar admin tidak keliru.
function isiPilihanEvent(dipilih) {
  const events = getData("events");
  if (events.length === 0) {
    selectEvent.innerHTML = `<option value="">(belum ada event)</option>`;
    return;
  }
  selectEvent.innerHTML =
    `<option value="">Pilih event</option>` +
    events
      .map((e) => {
        const tanda = e.status === "Selesai" ? " (Selesai)" : "";
        return `<option value="${e.id}" ${e.id === dipilih ? "selected" : ""}>${escapeHtml(e.nama + tanda)}</option>`;
      })
      .join("");
}

function clearInvalid() {
  idKolom.forEach((id) => setInvalid(id, ""));
}

function resetForm() {
  form.reset(); // kembali ke nilai awal, termasuk sakelar Aktif menyala
  inputId.value = "";
  clearInvalid();
  preview.classList.add("d-none");
}

// ===== Membuka form =====
function bukaFormTambah() {
  resetForm();
  isiPilihanEvent(0);
  document.getElementById("modal-judul").textContent = "Tambah Promosi";
  modalForm.show();
}

function bukaFormEdit(id) {
  const p = getItemById("promotions", id);
  if (!p) return;
  resetForm();
  isiPilihanEvent(p.event_id);
  inputId.value = p.id;
  inputJudul.value = p.judul;
  inputDeskripsi.value = p.deskripsi;
  inputBanner.value = p.banner;
  cekAktif.checked = Boolean(p.aktif);
  perbaruiPratinjau();
  document.getElementById("modal-judul").textContent = "Edit Promosi";
  modalForm.show();
}

document.getElementById("modal-form").addEventListener("shown.bs.modal", () => {
  inputJudul.focus();
});

// ===== CREATE & UPDATE: menyimpan =====
form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearInvalid();

  const id = Number(inputId.value); // 0 = data baru
  const judul = inputJudul.value.trim();
  const deskripsi = inputDeskripsi.value.trim();
  const eventId = Number(selectEvent.value); // pilihan kosong → 0
  const banner = inputBanner.value.trim();

  // --- Validasi format ---
  let valid = true;
  if (!judul) { setInvalid("promosi-judul", "Judul promosi wajib diisi"); valid = false; }
  if (!deskripsi) { setInvalid("promosi-deskripsi", "Deskripsi wajib diisi"); valid = false; }
  if (!eventId) {
    const adaEvent = getData("events").length > 0;
    setInvalid(
      "promosi-event",
      adaEvent ? "Pilih event yang dipromosikan" : "Belum ada event. Tambahkan event terlebih dahulu"
    );
    valid = false;
  }
  if (!valid) return;

  // --- Validasi data: event yang dipilih harus benar-benar ada ---
  if (!getItemById("events", eventId)) {
    setInvalid("promosi-event", "Event tidak ditemukan");
    return;
  }

  const dataPromosi = { judul, banner, deskripsi, event_id: eventId, aktif: cekAktif.checked };

  if (id) {
    updateItem("promotions", id, dataPromosi);
    showAlert("success", "Promosi berhasil diperbarui");
  } else {
    addItem("promotions", dataPromosi);
    showAlert("success", "Promosi berhasil ditambahkan");
  }
  modalForm.hide();
  renderTabel();
});

// ===== DELETE =====
// Tidak ada aturan relasi: tidak ada data lain yang bergantung pada promosi.
function mintaHapus(id) {
  const p = getItemById("promotions", id);
  if (!p) return;
  idHapus = id;
  document.getElementById("hapus-nama").textContent = p.judul;
  modalHapus.show();
}

document.getElementById("btn-konfirmasi-hapus").addEventListener("click", () => {
  deleteItem("promotions", idHapus);
  idHapus = null;
  modalHapus.hide();
  showAlert("success", "Promosi berhasil dihapus");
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

setupSearch("cari", "tabel-promosi");
renderTabel();