// Ganti tanggal acara di bawah ini jika tanggal pernikahan berubah.
// Format: YYYY-MM-DDTHH:mm:ss+07:00 (WIB)
const weddingDate = new Date("2026-12-20T08:00:00+07:00").getTime();

function updateCountdown() {
  const distance = weddingDate - Date.now();
  const ids = ["days", "hours", "minutes", "seconds"];
  if (distance <= 0) {
    ids.forEach((id) => document.getElementById(id).textContent = "00");
    return;
  }
  const values = [
    Math.floor(distance / (1000 * 60 * 60 * 24)),
    Math.floor((distance / (1000 * 60 * 60)) % 24),
    Math.floor((distance / (1000 * 60)) % 60),
    Math.floor((distance / 1000) % 60)
  ];
  ids.forEach((id, index) => {
    document.getElementById(id).textContent = String(values[index]).padStart(2, "0");
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

// GANTI nomor berikut dengan nomor WhatsApp penerima, gunakan kode negara.
// Contoh Indonesia: 6281234567890 (tanpa +, spasi, atau angka 0 di depan).
const whatsappNumber = "6281234567890";

document.getElementById("rsvp-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("guest-name").value.trim();
  const attendance = document.getElementById("attendance").value;
  const count = document.getElementById("guest-count").value;
  const message = `Halo, saya ${name}.\\nKonfirmasi kehadiran: ${attendance}.\\nJumlah tamu: ${count}.\\nTerima kasih atas undangannya.`;
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
});

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});
