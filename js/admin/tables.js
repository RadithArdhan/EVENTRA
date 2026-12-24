// Fungsi bantu umum untuk halaman admin (butuh utils.js).

// ===== Pencarian =====
// Setiap baris tabel punya atribut data-cari berisi teks (huruf kecil)
// yang boleh dicari. Baris yang tidak mengandung kata kunci disembunyikan.
function applySearch(inputId, tbodyId) {
  const kata = document.getElementById(inputId).value.trim().toLowerCase();
  document.querySelectorAll(`#${tbodyId} tr[data-cari]`).forEach((baris) => {
    baris.classList.toggle("d-none", !baris.dataset.cari.includes(kata));
  });
}

// Pasang pencarian: setiap kali mengetik, tabel disaring
function setupSearch(inputId, tbodyId) {
  document.getElementById(inputId).addEventListener("input", () => {
    applySearch(inputId, tbodyId);
  });
}

// ===== Notifikasi =====
// type: "success", "warning", "danger", dst. (warna alert Bootstrap)
// Halaman harus punya <div id="alert-area"></div>
function showAlert(type, message) {
  document.getElementById("alert-area").innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${escapeHtml(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>
    </div>`;
}

// ===== Pesan error di bawah kolom form (gaya Bootstrap) =====
// Elemen pesan harus berid "<id-kolom>-error" dan berkelas invalid-feedback.
// Pesan kosong = hapus error.
function setInvalid(inputId, message) {
  document.getElementById(inputId).classList.toggle("is-invalid", Boolean(message));
  document.getElementById(inputId + "-error").textContent = message || "";
}
// ===== Pratinjau gambar di form =====

// Jalur gambar di data relatif terhadap folder utama, sedangkan halaman admin
// ada di folder admin/, jadi jalur relatif diberi "../". URL lengkap dibiarkan.
function jalurGambarAdmin(jalur) {
  return /^(https?:|data:|\/)/.test(jalur) ? jalur : "../" + jalur;
}

// Memasang pratinjau: tiap kali isi kolom berubah, gambar di bawahnya ikut
// diperbarui. Fungsi mengembalikan "pembaru" yang bisa dipanggil manual,
// misalnya saat form edit dibuka dengan isian yang sudah ada.
function pasangPratinjauGambar(inputId, imgId) {
  const input = document.getElementById(inputId);
  const img = document.getElementById(imgId);

  function perbarui() {
    const jalur = input.value.trim();
    if (!jalur) {
      img.classList.add("d-none");
      return;
    }
    img.onload = () => img.classList.remove("d-none");
    img.onerror = () => img.classList.add("d-none");
    img.src = jalurGambarAdmin(jalur);
  }

  input.addEventListener("input", perbarui);
  return perbarui;
}
// ===== Tabel Peserta (baca-saja) =====
// Pencarian: nama atau email
function renderTabelPeserta() {
  const tbody = document.getElementById("tabel-peserta");
  const data = getData("participants");

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-secondary py-3">Belum ada peserta</td></tr>`;
    return;
  }

  tbody.innerHTML = data
    .map(
      (p) => `
      <tr data-cari="${escapeHtml((p.nama + " " + p.email).toLowerCase())}">
        <td>${p.id}</td>
        <td>${escapeHtml(p.nama)}</td>
        <td>${escapeHtml(p.email)}</td>
        <td>${escapeHtml(p.telepon)}</td>
        <td>${escapeHtml(p.instansi)}</td>
      </tr>`
    )
    .join("");

  applySearch("cari", "tabel-peserta");
}

// ===== Tabel Pendaftaran (baca-saja) =====
// Pencarian: nama peserta atau nama event
function renderTabelPendaftaran() {
  const tbody = document.getElementById("tabel-pendaftaran");
  // Pendaftaran terbaru (ID terbesar) tampil paling atas
  const data = getData("registrations").sort((a, b) => b.id - a.id);

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-secondary py-3">Belum ada pendaftaran</td></tr>`;
    return;
  }

  tbody.innerHTML = data
    .map((r) => {
      // Nama peserta dan nama event diambil lewat ID (relasi antar tabel)
      const peserta = getItemById("participants", r.participant_id);
      const ev = getItemById("events", r.event_id);
      const namaPeserta = peserta ? peserta.nama : "-";
      const namaEvent = ev ? ev.nama : "-";
      return `
        <tr data-cari="${escapeHtml((namaPeserta + " " + namaEvent).toLowerCase())}">
          <td>${r.id}</td>
          <td>${escapeHtml(namaPeserta)}</td>
          <td>${escapeHtml(namaEvent)}</td>
          <td>${formatTanggal(r.tanggal_daftar)}</td>
          <td><span class="badge text-bg-success">${escapeHtml(r.status)}</span></td>
        </tr>`;
    })
    .join("");

  applySearch("cari", "tabel-pendaftaran");
}