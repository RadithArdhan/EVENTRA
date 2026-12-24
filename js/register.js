// Memerlukan: storage.js, auth.js, utils.js dimuat lebih dulu.

const form = document.getElementById("form-daftar");
const selectEvent = document.getElementById("daftar-event");
const idKolom = ["daftar-nama", "daftar-email", "daftar-telepon", "daftar-instansi", "daftar-event"];

// ===== 1. Mengisi pilihan event =====
// Hanya event berstatus "Aktif" yang bisa didaftar.
const eventAktif = getData("events").filter((e) => e.status === "Aktif");

eventAktif.forEach((e) => {
  const option = document.createElement("option");
  option.value = e.id;
  option.textContent = `${e.nama} (${formatTanggal(e.tanggal)})`;
  selectEvent.appendChild(option);
});

// Jika datang dari tombol "Daftar" di kartu (register.html?event=3),
// pilih event itu otomatis.
const eventDariUrl = new URLSearchParams(window.location.search).get("event");
if (eventDariUrl && eventAktif.some((e) => e.id === Number(eventDariUrl))) {
  selectEvent.value = eventDariUrl;
}

// ===== 2. Isi otomatis jika user sedang login =====
const sesi = getCurrentUser();
if (sesi && sesi.role === "user") {
  const akun = getItemById("users", sesi.id);
  if (akun) {
    document.getElementById("daftar-nama").value = akun.nama;
    document.getElementById("daftar-email").value = akun.email;
  }
}

// ===== 3. Proses pengiriman form =====
form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors(idKolom);

  const nama = document.getElementById("daftar-nama").value.trim();
  const email = document.getElementById("daftar-email").value.trim();
  const telepon = document.getElementById("daftar-telepon").value.trim();
  const instansi = document.getElementById("daftar-instansi").value.trim();
  const eventId = Number(selectEvent.value); // pilihan kosong → 0

  // --- Validasi format ---
  const polaEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const polaTelepon = /^[0-9]{10,13}$/; // hanya angka, 10-13 digit

  let valid = true;
  if (!nama) {
    setFieldError("daftar-nama", "Nama lengkap wajib diisi");
    valid = false;
  }
  if (!polaEmail.test(email)) {
    setFieldError("daftar-email", "Email tidak valid");
    valid = false;
  }
  if (!polaTelepon.test(telepon)) {
    setFieldError("daftar-telepon", "Nomor telepon harus berupa 10-13 digit angka");
    valid = false;
  }
  if (!instansi) {
    setFieldError("daftar-instansi", "Asal instansi wajib diisi");
    valid = false;
  }
  if (!eventId) {
    setFieldError("daftar-event", "Pilih salah satu event");
    valid = false;
  }
  if (!valid) return;

  // --- Validasi data ---
  const eventDipilih = getItemById("events", eventId);
  if (!eventDipilih || eventDipilih.status !== "Aktif") {
    setFieldError("daftar-event", "Event tidak tersedia");
    return;
  }

  const emailKecil = email.toLowerCase();
  let peserta = getData("participants").find(
    (p) => p.email.toLowerCase() === emailKecil
  );

  if (peserta) {
    // Peserta lama: cek apakah sudah mendaftar di event yang sama
    const sudahDaftar = getData("registrations").some(
      (r) => r.participant_id === peserta.id && r.event_id === eventId
    );
    if (sudahDaftar) {
      setFieldError("daftar-event", "Email ini sudah terdaftar di event tersebut");
      return;
    }
  } else {
    // Peserta baru: simpan ke tabel participants
    peserta = addItem("participants", { nama, email: emailKecil, telepon, instansi });
  }

  // --- Simpan pendaftaran ---
  // "sv-SE" menghasilkan format YYYY-MM-DD memakai tanggal lokal.
  addItem("registrations", {
    participant_id: peserta.id,
    event_id: eventId,
    tanggal_daftar: new Date().toLocaleDateString("sv-SE"),
    status: "Terdaftar",
  });

  // --- Tampilkan notifikasi berhasil ---
  document.getElementById("sukses-nama").textContent = nama;
  document.getElementById("sukses-event").textContent = eventDipilih.nama;
  document.getElementById("bagian-form").classList.add("hidden");
  document.getElementById("bagian-sukses").classList.remove("hidden");
});