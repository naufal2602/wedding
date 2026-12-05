// Nama tamu dibaca dari parameter URL, contoh: https://domainkamu.com/?to=Amri
const params = new URLSearchParams(window.location.search);
const guestName = (params.get("to") || "Tamu Undangan").trim();

const guestNameEl = document.getElementById("guest-name");
const rsvpNameEl = document.getElementById("rsvp-name");
guestNameEl.textContent = guestName;
rsvpNameEl.value = guestName;

const cover = document.getElementById("cover");
const invitation = document.getElementById("invitation");
document.getElementById("open-invitation").addEventListener("click", () => {
  cover.classList.add("hidden");
  invitation.classList.remove("hidden");
  document.body.style.background = "#fbf7f0";
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Countdown ke tanggal acara. Ubah tanggal di sini jika jadwal berubah.
const weddingDate = new Date("2027-10-20T08:00:00+07:00").getTime();
function updateCountdown() {
  const distance = weddingDate - Date.now();
  const safeDistance = Math.max(0, distance);
  const values = {
    days: Math.floor(safeDistance / 86400000),
    hours: Math.floor((safeDistance % 86400000) / 3600000),
    minutes: Math.floor((safeDistance % 3600000) / 60000),
    seconds: Math.floor((safeDistance % 60000) / 1000)
  };
  Object.entries(values).forEach(([id, value]) => {
    document.getElementById(id).textContent = String(value).padStart(2, "0");
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

// RSVP diarahkan ke WhatsApp. Ganti nomor di bawah dengan nomor WhatsApp tuan rumah.
// Gunakan format internasional tanpa tanda +, contoh 6281234567890.
const WHATSAPP_NUMBER = "6281234567890";
document.getElementById("send-rsvp").addEventListener("click", () => {
  const attendance = document.getElementById("attendance").value;
  const count = document.getElementById("guest-count").value;
  const message = `Assalamu'alaikum, saya ${guestName}. Konfirmasi kehadiran: ${attendance}. Jumlah tamu: ${count}.`;
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener");
});

// Musik opsional: tambahkan file assets/music.mp3 milik sendiri.
const music = document.getElementById("background-music");
const musicButton = document.getElementById("music-toggle");
musicButton.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicButton.textContent = "♫ Matikan Musik";
    } catch (error) {
      alert("Tambahkan file assets/music.mp3 terlebih dahulu untuk mengaktifkan musik.");
    }
  } else {
    music.pause();
    musicButton.textContent = "♫ Musik";
  }
});
