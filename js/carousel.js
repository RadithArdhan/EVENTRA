// Memerlukan: storage.js, utils.js, events.js dimuat lebih dulu.

// HTML satu slide dari satu data promosi
function renderSlide(promosi) {
  return `
    <div class="relative h-64 w-full shrink-0 sm:h-80 md:h-96">
      <img src="${escapeHtml(promosi.banner)}" alt="${escapeHtml(promosi.judul)}"
           class="absolute inset-0 h-full w-full object-cover"
           onerror="this.onerror=null;this.src=PLACEHOLDER_IMG">
      <div class="absolute inset-0 bg-navy/60"></div>
      <div class="relative flex h-full max-w-2xl flex-col justify-center px-8 text-white md:px-16">
        <h3 class="text-2xl font-bold md:text-4xl">${escapeHtml(promosi.judul)}</h3>
        <p class="mt-2 text-blue-100">${escapeHtml(promosi.deskripsi)}</p>
        <a href="event-detail.html?id=${promosi.event_id}"
           class="mt-4 inline-block self-start rounded-lg bg-white px-5 py-2 font-medium text-navy hover:bg-navy-light">Lihat Event</a>
      </div>
    </div>`;
}

function initCarousel(daftarPromosi) {
  const wadah = document.getElementById("carousel");
  const track = document.getElementById("carousel-track");
  const dots = document.getElementById("carousel-dots");
  let indeks = 0;
  let timer = null;

  // Buat semua slide dan semua titik penanda
  track.innerHTML = daftarPromosi.map(renderSlide).join("");
  dots.innerHTML = daftarPromosi
    .map((_, i) => `<button type="button" data-index="${i}" aria-label="Slide ${i + 1}" class="h-2.5 w-2.5 rounded-full bg-white/50"></button>`)
    .join("");

  // Pindah ke slide nomor i. Tanda % membuat nomor "melingkar":
  // setelah slide terakhir kembali ke slide pertama, dan sebaliknya.
  function tampilkan(i) {
    indeks = (i + daftarPromosi.length) % daftarPromosi.length;
    track.style.transform = `translateX(-${indeks * 100}%)`;
    dots.querySelectorAll("button").forEach((titik, n) => {
      titik.classList.toggle("bg-white", n === indeks);
      titik.classList.toggle("bg-white/50", n !== indeks);
    });
  }

  document.getElementById("carousel-prev").addEventListener("click", () => tampilkan(indeks - 1));
  document.getElementById("carousel-next").addEventListener("click", () => tampilkan(indeks + 1));
  dots.addEventListener("click", (e) => {
    const titik = e.target.closest("button");
    if (titik) tampilkan(Number(titik.dataset.index));
  });

  // Geser otomatis tiap 5 detik; berhenti saat kursor di atas carousel
  function mulaiOtomatis() {
    timer = setInterval(() => tampilkan(indeks + 1), 5000);
  }
  function hentikan() {
    clearInterval(timer);
  }

  tampilkan(0);

  // Dengan satu slide saja, tombol, titik, dan geser otomatis tidak perlu
  if (daftarPromosi.length < 2) {
    document.getElementById("carousel-prev").classList.add("hidden");
    document.getElementById("carousel-next").classList.add("hidden");
    dots.classList.add("hidden");
    return;
  }
  wadah.addEventListener("mouseenter", hentikan);
  wadah.addEventListener("mouseleave", mulaiOtomatis);
  mulaiOtomatis();
}

// ===== Dijalankan saat file dimuat =====
// Hanya promosi aktif yang event-nya masih ada (belum dihapus admin).
const promosiAktif = getData("promotions").filter(
  (p) => p.aktif && getItemById("events", p.event_id)
);

if (promosiAktif.length === 0) {
  // Tidak ada promosi: sembunyikan seluruh bagian carousel
  document.getElementById("bagian-carousel").classList.add("hidden");
} else {
  initCarousel(promosiAktif);
}