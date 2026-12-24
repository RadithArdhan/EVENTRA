// Memerlukan: storage.js, auth.js, utils.js dimuat lebih dulu.

function renderNavbar() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  const user = getCurrentUser();
  // Nama file halaman saat ini, untuk menandai menu aktif
  const halaman = location.pathname.split("/").pop() || "index.html";

  const menu = [
    { href: "index.html", label: "Beranda" },
    { href: "events.html", label: "Event" },
    { href: "register.html", label: "Daftar" },
  ];
  if (user && user.role === "admin") {
    menu.push({ href: "admin/index.html", label: "Dashboard" });
  }

  const linkHtml = menu
    .map((m) => {
      const gaya = m.href === halaman ? "font-semibold text-navy" : "text-gray-600 hover:text-navy";
      return `<a href="${m.href}" class="${gaya}">${m.label}</a>`;
    })
    .join("");

  // Bagian kanan: tombol Login, atau nama user + Logout
  const authHtml = user
    ? `<span class="text-sm text-gray-600">Halo, ${escapeHtml(user.nama)}</span>
       <button id="btn-logout" type="button" class="rounded-lg border border-navy px-3 py-1.5 text-sm font-medium text-navy hover:bg-navy-light">Logout</button>`
    : `<a href="login.html" class="rounded-lg bg-navy px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-900">Login</a>`;

  navbar.innerHTML = `
    <nav class="bg-white shadow-sm">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 py-4">
        <a href="index.html" class="text-xl font-bold text-navy">EVENTRA</a>
        <button id="menu-toggle" type="button" aria-label="Buka menu" class="text-2xl text-navy md:hidden">☰</button>
        <div id="menu" class="hidden w-full flex-col gap-3 pt-4 md:flex md:w-auto md:flex-row md:items-center md:gap-6 md:pt-0">
          ${linkHtml}
          <div class="flex items-center gap-3">${authHtml}</div>
        </div>
      </div>
    </nav>`;

  // Tombol hamburger (mobile): tampilkan / sembunyikan menu
  document.getElementById("menu-toggle").addEventListener("click", () => {
    const isi = document.getElementById("menu");
    isi.classList.toggle("hidden");
    isi.classList.toggle("flex");
  });

  const tombolLogout = document.getElementById("btn-logout");
  if (tombolLogout) {
    tombolLogout.addEventListener("click", () => {
      logout();
      window.location.href = "index.html";
    });
  }
}

function renderFooter() {
  const footer = document.getElementById("footer");
  if (!footer) return;

  footer.innerHTML = `
    <div class="mt-16 bg-navy text-white">
      <div class="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <p class="text-xl font-bold">EVENTRA</p>
          <p class="mt-2 text-sm text-blue-100">Informasi dan pendaftaran seminar serta event dalam satu tempat.</p>
        </div>
        <div class="text-sm">
          <p class="mb-2 font-semibold">Navigasi</p>
          <ul class="space-y-1 text-blue-100">
            <li><a href="index.html" class="hover:text-white">Beranda</a></li>
            <li><a href="events.html" class="hover:text-white">Event</a></li>
            <li><a href="register.html" class="hover:text-white">Daftar</a></li>
          </ul>
        </div>
        <div class="text-sm">
          <p class="mb-2 font-semibold">Kontak</p>
          <p class="text-blue-100">info@eventra.com</p>
          <p class="text-blue-100">Jakarta, Indonesia</p>
        </div>
      </div>
      <p class="border-t border-blue-900 py-4 text-center text-xs text-blue-200">© 2026 EVENTRA. Prototype untuk pembelajaran.</p>
    </div>`;
}

renderNavbar();
renderFooter();