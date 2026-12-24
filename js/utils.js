// Mengubah angka menjadi format rupiah: 75000 → "Rp 75.000"
function formatRupiah(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

// Mengubah "2027-01-15" → "15 Januari 2027"
// "T00:00:00" ditambahkan agar tanggal tidak bergeser karena zona waktu.
function formatTanggal(teks) {
  return new Date(teks + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Mengamankan teks sebelum dimasukkan ke HTML lewat innerHTML.
// Tanpa ini, nama event seperti "<b>Halo</b>" akan dibaca sebagai
// kode HTML, bukan teks biasa.
function escapeHtml(teks) {
  const pengganti = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(teks).replace(/[&<>"']/g, (huruf) => pengganti[huruf]);
}

// Menampilkan (atau menghapus, jika message kosong) pesan error
// di bawah satu kolom isian. Aturan penamaan: elemen pesan
// harus berid "<id-kolom>-error".
function setFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(inputId + "-error");
  if (message) {
    error.textContent = message;
    error.classList.remove("hidden");
    input.classList.add("input-error");
  } else {
    error.classList.add("hidden");
    input.classList.remove("input-error");
  }
}

function clearErrors(inputIds) {
  inputIds.forEach((id) => setFieldError(id, ""));
}