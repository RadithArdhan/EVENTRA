// ===== 1. Mengambil elemen yang akan dikendalikan =====
const notif = document.getElementById("notif");
const viewLogin = document.getElementById("view-login");
const viewRegister = document.getElementById("view-register");

// ===== 2. Fungsi bantu tampilan =====
// Berganti antara tampilan Login dan Daftar Akun
function showView(name) {
  viewLogin.classList.toggle("hidden", name !== "login");
  viewRegister.classList.toggle("hidden", name !== "register");
}

// Menampilkan notifikasi: type = "success" (hijau) atau "error" (merah)
function showNotif(type, message) {
  notif.textContent = message;
  notif.className =
    "mb-4 rounded-lg px-4 py-3 text-sm " +
    (type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700");
}

function hideNotif() {
  notif.className = "hidden";
}

// Menampilkan (atau menghapus, jika message kosong) pesan error
// di bawah satu kolom isian.


// ===== 3. Pindah tampilan lewat link di bawah form =====
document.getElementById("to-register").addEventListener("click", () => {
  hideNotif();
  showView("register");
});
document.getElementById("to-login").addEventListener("click", () => {
  hideNotif();
  showView("login");
});

// ===== 4. Form Login =====
document.getElementById("form-login").addEventListener("submit", (event) => {
  event.preventDefault(); // cegah halaman reload
  hideNotif();
  clearErrors(["login-id", "login-password"]);

  const identifier = document.getElementById("login-id").value.trim();
  const password = document.getElementById("login-password").value;

  // Validasi format: tidak boleh kosong
  let valid = true;
  if (!identifier) {
    setFieldError("login-id", "Email atau username wajib diisi");
    valid = false;
  }
  if (!password) {
    setFieldError("login-password", "Password wajib diisi");
    valid = false;
  }
  if (!valid) return;

  // Validasi data: cocokkan dengan users di LocalStorage
  const result = login(identifier, password);
  if (!result.ok) {
    showNotif("error", result.message);
    return;
  }

  showNotif("success", "Login berhasil");
  setTimeout(() => {
    window.location.href = getRedirectPath(result.user.role);
  }, 1000);
});

// ===== 5. Form Daftar Akun =====
document.getElementById("form-register").addEventListener("submit", (event) => {
  event.preventDefault();
  hideNotif();
  const ids = ["reg-nama", "reg-email", "reg-password", "reg-confirm"];
  clearErrors(ids);

  const nama = document.getElementById("reg-nama").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const password = document.getElementById("reg-password").value;
  const confirm = document.getElementById("reg-confirm").value;

  // Pola sederhana untuk memeriksa bentuk email: teks@teks.teks
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  let valid = true;
  if (!nama) {
    setFieldError("reg-nama", "Nama lengkap wajib diisi");
    valid = false;
  }
  if (!emailPattern.test(email)) {
    setFieldError("reg-email", "Email tidak valid");
    valid = false;
  }
  if (password.length < 6) {
    setFieldError("reg-password", "Password minimal 6 karakter");
    valid = false;
  }
  if (confirm !== password) {
    setFieldError("reg-confirm", "Password tidak sama");
    valid = false;
  }
  if (!valid) return;

  const result = registerAccount(nama, email, password);
  if (!result.ok) {
    setFieldError("reg-email", result.message); // mis. "Email sudah terdaftar"
    return;
  }

  // Berhasil: kembali ke tampilan login dengan email terisi otomatis
  document.getElementById("form-register").reset();
  showView("login");
  document.getElementById("login-id").value = email;
  showNotif("success", result.message);
});