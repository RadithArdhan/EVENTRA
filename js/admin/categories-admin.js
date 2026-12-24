// Memerlukan: storage.js, utils.js, tables.js, dan bootstrap.bundle.js.

const tbody = document.getElementById("tabel-kategori");
const form = document.getElementById("form-kategori");
const inputId = document.getElementById("kategori-id");
const inputNama = document.getElementById("kategori-nama");

// Objek modal Bootstrap, supaya bisa dibuka/ditutup lewat JavaScript
const modalForm = new bootstrap.Modal(document.getElementById("modal-form"));
const modalHapus = new bootstrap.Modal(document.getElementById("modal-hapus"));

let idHapus = null; // ID kategori yang sedang menunggu konfirmasi hapus

// ===== READ: menampilkan tabel =====
function renderTabel() {
  const data = getData("categories");

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="3" class="text-center text-secondary py-3">Belum ada kategori</td></tr>`;
    return;
  }

  tbody.innerHTML = data
    .map(
      (k) => `
      <tr data-cari="${escapeHtml(k.nama.toLowerCase())}">
        <td>${k.id}</td>
        <td>${escapeHtml(k.nama)}</td>
        <td>
          <button type="button" class="btn btn-sm btn-warning me-1" data-aksi="edit" data-id="${k.id}">
            <i class="bi bi-pencil"></i> Edit
          </button>
          <button type="button" class="btn btn-sm btn-danger" data-aksi="hapus" data-id="${k.id}">
            <i class="bi bi-trash"></i> Hapus
          </button>
        </td>
      </tr>`
    )
    .join("");

  applySearch("cari", "tabel-kategori"); // pertahankan kata kunci pencarian
}

// ===== CREATE & UPDATE: membuka form =====
function bukaFormTambah() {
  form.reset();
  inputId.value = "";
  setInvalid("kategori-nama", "");
  document.getElementById("modal-judul").textContent = "Tambah Kategori";
  modalForm.show();
}

function bukaFormEdit(id) {
  const kategori = getItemById("categories", id);
  if (!kategori) return;
  form.reset();
  setInvalid("kategori-nama", "");
  inputId.value = kategori.id;
  inputNama.value = kategori.nama;
  document.getElementById("modal-judul").textContent = "Edit Kategori";
  modalForm.show();
}

// Kursor langsung ke kolom nama setelah modal terbuka
document.getElementById("modal-form").addEventListener("shown.bs.modal", () => {
  inputNama.focus();
});

// ===== CREATE & UPDATE: menyimpan =====
form.addEventListener("submit", (event) => {
  event.preventDefault();
  setInvalid("kategori-nama", "");

  const nama = inputNama.value.trim();
  const id = Number(inputId.value); // 0 = data baru, selain itu = edit

  // Validasi format
  if (!nama) {
    setInvalid("kategori-nama", "Nama kategori wajib diisi");
    return;
  }

  // Validasi data: nama tidak boleh kembar (kecuali dengan dirinya sendiri)
  const kembar = getData("categories").some(
    (k) => k.nama.toLowerCase() === nama.toLowerCase() && k.id !== id
  );
  if (kembar) {
    setInvalid("kategori-nama", "Nama kategori sudah ada");
    return;
  }

  if (id) {
    updateItem("categories", id, { nama });
    showAlert("success", "Kategori berhasil diperbarui");
  } else {
    addItem("categories", { nama });
    showAlert("success", "Kategori berhasil ditambahkan");
  }
  modalForm.hide();
  renderTabel();
});

// ===== DELETE =====
function mintaHapus(id) {
  const kategori = getItemById("categories", id);
  if (!kategori) return;

  // Aturan relasi: kategori yang masih dipakai event tidak boleh dihapus
  const jumlahEvent = getData("events").filter((e) => e.category_id === id).length;
  if (jumlahEvent > 0) {
    showAlert("warning", `Kategori "${kategori.nama}" tidak bisa dihapus karena masih dipakai oleh ${jumlahEvent} event`);
    return;
  }

  idHapus = id;
  document.getElementById("hapus-nama").textContent = kategori.nama;
  modalHapus.show();
}

document.getElementById("btn-konfirmasi-hapus").addEventListener("click", () => {
  deleteItem("categories", idHapus);
  idHapus = null;
  modalHapus.hide();
  showAlert("success", "Kategori berhasil dihapus");
  renderTabel();
});

// ===== Menghubungkan tombol =====
document.getElementById("btn-tambah").addEventListener("click", bukaFormTambah);

// Satu pendengar klik untuk semua tombol Edit/Hapus di tabel
tbody.addEventListener("click", (event) => {
  const tombol = event.target.closest("button[data-aksi]");
  if (!tombol) return;
  const id = Number(tombol.dataset.id);
  if (tombol.dataset.aksi === "edit") bukaFormEdit(id);
  else mintaHapus(id);
});

setupSearch("cari", "tabel-kategori");
renderTabel();