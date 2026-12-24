// Catatan: file ini memakai fungsi dari storage.js,
// jadi storage.js harus dimuat LEBIH DULU di HTML.

// ===== 1. Sesi login =====
// Sesi = data singkat tentang siapa yang sedang login.
// Password sengaja tidak ikut disimpan di sesi.
function getCurrentUser() {
  const raw = localStorage.getItem(PREFIX + "currentUser");
  if (!raw) return null;

  try {
    const sesi = JSON.parse(raw);
    return sesi && typeof sesi === "object" ? sesi : null;
  } catch (error) {
    // Sesi rusak: hapus, perlakukan sebagai belum login
    localStorage.removeItem(PREFIX + "currentUser");
    return null;
  }
}

// ===== 2. Login =====
// Mengembalikan { ok: true, user } jika berhasil,
// atau { ok: false, message } jika gagal.
function login(identifier, password) {
  const input = identifier.trim().toLowerCase();

  // Cari user yang email ATAU username-nya cocok, dan password-nya sama
  const user = getData("users").find(
    (u) =>
      (u.email.toLowerCase() === input || u.username.toLowerCase() === input) &&
      u.password === password
  );

  if (!user) {
    return { ok: false, message: "Email atau password salah" };
  }

  const session = { id: user.id, nama: user.nama, role: user.role };
  localStorage.setItem(PREFIX + "currentUser", JSON.stringify(session));
  return { ok: true, user: session };
}

// ===== 3. Logout =====
function logout() {
  localStorage.removeItem(PREFIX + "currentUser");
}

// ===== 4. Membuat akun baru =====
// Akun baru SELALU berrole "user", jadi tidak ada cara
// membuat admin lewat form.
function registerAccount(nama, email, password) {
  const emailBaru = email.trim().toLowerCase();
  const sudahAda = getData("users").some(
    (u) => u.email.toLowerCase() === emailBaru
  );

  if (sudahAda) {
    return { ok: false, message: "Email sudah terdaftar" };
  }

  addItem("users", {
    nama: nama.trim(),
    username: emailBaru, // username = email untuk akun baru
    email: emailBaru,
    password: password,
    role: "user",
  });
  return { ok: true, message: "Akun berhasil dibuat, silakan masuk" };
}

// ===== 5. Tujuan setelah login =====
// Path relatif dari halaman login.html (di folder utama).
function getRedirectPath(role) {
  return role === "admin" ? "admin/index.html" : "events.html";
}

// ===== 6. Penjaga halaman admin =====
// Dipanggil di awal setiap halaman admin. Jika belum login
// atau bukan admin, pengguna dikirim kembali ke halaman login.
function requireAdmin() {
  const user = getCurrentUser();
  if (!user || user.role !== "admin") {
    window.location.href = "../login.html";
  }
}