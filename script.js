const params = new URLSearchParams(window.location.search);
const token = (params.get("to") || "").trim();
let guestName = "Tamu Undangan";

const guestNameEl = document.getElementById("guest-name");
const rsvpNameEl = document.getElementById("rsvp-name");
const openButton = document.getElementById("open-invitation");
const invitation = document.getElementById("invitation");
const cover = document.getElementById("cover");

async function loadGuest() {
  if (!token) {
    guestNameEl.textContent = guestName;
    rsvpNameEl.value = guestName;
    return;
  }
  try {
    const response = await fetch(`/api/guest?token=${encodeURIComponent(token)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Undangan tidak ditemukan.");
    guestName = data.name;
    guestNameEl.textContent = guestName;
    rsvpNameEl.value = guestName;
  } catch (error) {
    guestName = "Tamu Undangan";
    guestNameEl.textContent = guestName;
    rsvpNameEl.value = guestName;
    openButton.title = error.message;
  }
}
loadGuest();

openButton.addEventListener("click", () => {
  cover.classList.add("hidden");
  invitation.classList.remove("hidden");
  document.body.style.background = "#fbf7f0";
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const weddingDate = new Date("2027-10-20T08:00:00+07:00").getTime();
function updateCountdown() {
  const distance = Math.max(0, weddingDate - Date.now());
  const values = {
    days: Math.floor(distance / 86400000),
    hours: Math.floor((distance % 86400000) / 3600000),
    minutes: Math.floor((distance % 3600000) / 60000),
    seconds: Math.floor((distance % 60000) / 1000)
  };
  Object.entries(values).forEach(([id, value]) => {
    document.getElementById(id).textContent = String(value).padStart(2, "0");
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

document.getElementById("send-rsvp").addEventListener("click", async () => {
  if (!token) {
    alert("Link undangan ini belum memiliki token tamu. Minta link personal kepada pengundang.");
    return;
  }
  const attendance = document.getElementById("attendance").value;
  const count = Number(document.getElementById("guest-count").value);
  try {
    const response = await fetch(`/api/rsvp/${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attendance, count })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Gagal menyimpan RSVP.");
    alert("Terima kasih! Konfirmasi kehadiran berhasil disimpan.");
  } catch (error) {
    alert(error.message);
  }
});

const music = document.getElementById("background-music");
const musicButton = document.getElementById("music-toggle");
musicButton.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicButton.textContent = "♫ Matikan Musik";
    } catch {
      alert("Tambahkan file assets/music.mp3 terlebih dahulu untuk mengaktifkan musik.");
    }
  } else {
    music.pause();
    musicButton.textContent = "♫ Musik";
  }
});
