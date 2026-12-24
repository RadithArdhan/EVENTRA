// Memerlukan: storage.js dan utils.js dimuat lebih dulu.

// Gambar abu-abu pengganti jika file gambar event belum ada
const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='240'><rect width='100%' height='100%' fill='%23E5E7EB'/><text x='50%' y='50%' fill='%236B7280' font-family='sans-serif' font-size='18' text-anchor='middle' dominant-baseline='middle'>Gambar event</text></svg>";

// Membuat HTML satu kartu event dari satu data event
function renderEventCard(event) {
  const kategori = getItemById("categories", event.category_id);
  const namaKategori = kategori ? kategori.nama : "Umum";
  const gratis = Number(event.harga) === 0;
  const selesai = event.status === "Selesai";

  const labelHarga = gratis ? "Gratis" : formatRupiah(event.harga);
  const gayaHarga = gratis ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700";

  // Event yang sudah selesai tidak bisa didaftar
  const tombolDaftar = selesai
    ? `<span class="flex-1 rounded-lg bg-gray-200 px-3 py-2 text-center text-sm font-medium text-gray-500">Selesai</span>`
    : `<a href="register.html?event=${event.id}" class="flex-1 rounded-lg bg-navy px-3 py-2 text-center text-sm font-medium text-white hover:bg-blue-900">Daftar</a>`;

  return `
    <article class="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200">
      <img src="${escapeHtml(event.gambar)}" alt="${escapeHtml(event.nama)}"
           class="h-44 w-full object-cover"
           onerror="this.onerror=null;this.src=PLACEHOLDER_IMG">
      <div class="flex flex-1 flex-col p-4">
        <div class="mb-2 flex items-center justify-between text-xs">
          <span class="rounded-full bg-navy-light px-2 py-1 font-medium text-navy">${escapeHtml(namaKategori)}</span>
          <span class="rounded-full px-2 py-1 font-medium ${gayaHarga}">${labelHarga}</span>
        </div>
        <h3 class="text-lg font-semibold text-gray-900">${escapeHtml(event.nama)}</h3>
        <p class="mt-1 text-sm text-gray-500">${formatTanggal(event.tanggal)} • ${escapeHtml(event.lokasi)}</p>
        <p class="mt-2 flex-1 text-sm text-gray-600">${escapeHtml(event.deskripsi)}</p>
        <div class="mt-4 flex gap-2">
          <a href="event-detail.html?id=${event.id}" class="flex-1 rounded-lg border border-navy px-3 py-2 text-center text-sm font-medium text-navy hover:bg-navy-light">Detail</a>
          ${tombolDaftar}
        </div>
      </div>
    </article>`;
}

// Menaruh kumpulan kartu ke dalam satu elemen di halaman
function renderEventList(containerId, daftarEvent) {
  const wadah = document.getElementById(containerId);
  if (!wadah) return;

  if (daftarEvent.length === 0) {
    wadah.innerHTML = `<p class="col-span-full text-gray-500">Belum ada event.</p>`;
    return;
  }
  wadah.innerHTML = daftarEvent.map(renderEventCard).join("");
}