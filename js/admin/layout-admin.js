// Memerlukan: storage.js, auth.js, utils.js dimuat lebih dulu.
// Harus dimuat SEBELUM adminlte.min.js, karena AdminLTE perlu
// menemukan sidebar saat ia mulai bekerja.

// Penjaga: bukan admin → dikirim ke halaman login
requireAdmin();

function renderAdminLayout() {
  const wrapper = document.getElementById("app-wrapper");
  if (!wrapper) return;

  const halaman = location.pathname.split("/").pop() || "index.html";
  const user = getCurrentUser();
  const namaAdmin = user ? user.nama : "Admin";

  const menu = [
    { href: "index.html", label: "Dashboard", ikon: "bi-speedometer2" },
    { href: "events.html", label: "Event", ikon: "bi-calendar-event" },
    { href: "categories.html", label: "Kategori", ikon: "bi-tags" },
    { href: "promotions.html", label: "Promosi", ikon: "bi-megaphone" },
    { href: "participants.html", label: "Peserta", ikon: "bi-people" },
    { href: "registrations.html", label: "Pendaftaran", ikon: "bi-journal-check" },
  ];

  const menuHtml = menu
    .map((m) => {
      const aktif = m.href === halaman ? "active" : "";
      return `
        <li class="nav-item">
          <a href="${m.href}" class="nav-link ${aktif}">
            <i class="nav-icon bi ${m.ikon}"></i>
            <p>${m.label}</p>
          </a>
        </li>`;
    })
    .join("");

  const header = `
    <nav class="app-header navbar navbar-expand bg-body">
      <div class="container-fluid">
        <ul class="navbar-nav">
          <li class="nav-item">
            <a class="nav-link" data-lte-toggle="sidebar" href="#" role="button" aria-label="Tampilkan atau sembunyikan menu">
              <i class="bi bi-list"></i>
            </a>
          </li>
        </ul>
        <ul class="navbar-nav ms-auto align-items-center">
          <li class="nav-item">
            <a class="nav-link" href="../index.html" target="_blank" rel="noopener">Lihat Website</a>
          </li>
          <li class="nav-item"><span class="nav-link">${escapeHtml(namaAdmin)}</span></li>
          <li class="nav-item">
            <button id="btn-logout-admin" type="button" class="btn btn-sm btn-outline-secondary ms-2">Logout</button>
          </li>
        </ul>
      </div>
    </nav>`;

  const sidebar = `
    <aside class="app-sidebar bg-body-secondary shadow" data-bs-theme="dark">
      <div class="sidebar-brand">
        <a href="index.html" class="brand-link">
          <span class="brand-text fw-light">EVENTRA Admin</span>
        </a>
      </div>
      <div class="sidebar-wrapper">
        <nav class="mt-2">
          <ul class="nav sidebar-menu flex-column" role="menu">
            ${menuHtml}
          </ul>
        </nav>
      </div>
    </aside>`;

  const footer = `
    <footer class="app-footer">
      <strong>EVENTRA</strong> &middot; Prototype untuk pembelajaran
    </footer>`;

  // Urutan di dalam .app-wrapper harus: header, sidebar, (isi halaman), footer
  wrapper.insertAdjacentHTML("afterbegin", header + sidebar);
  wrapper.insertAdjacentHTML("beforeend", footer);

  document.getElementById("btn-logout-admin").addEventListener("click", () => {
    logout();
    window.location.href = "../login.html";
  });
}

renderAdminLayout();