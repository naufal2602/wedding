const $ = (id) => document.getElementById(id);

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Terjadi kesalahan.");
  return data;
}

async function loadGuests() {
  const data = await api("/api/guests");
  const body = $("guest-list");
  body.replaceChildren();
  data.guests.sort((a,b) => b.created_at.localeCompare(a.created_at)).forEach((guest) => {
    const tr = document.createElement("tr");
    const name = document.createElement("td"); name.textContent = guest.name;
    const linkCell = document.createElement("td");
    const link = document.createElement("a");
    link.href = `${location.origin}/?to=${encodeURIComponent(guest.token)}`;
    link.textContent = link.href; link.target = "_blank"; link.rel = "noopener";
    linkCell.append(link);
    const rsvp = document.createElement("td"); rsvp.textContent = guest.rsvp === "pending" ? "Belum konfirmasi" : `${guest.rsvp} (${guest.attendance_count || 0})`;
    const action = document.createElement("td");
    const copy = document.createElement("button"); copy.className = "small-button"; copy.textContent = "Copy";
    copy.addEventListener("click", () => navigator.clipboard.writeText(link.href));
    const del = document.createElement("button"); del.className = "small-button delete"; del.textContent = "Hapus";
    del.addEventListener("click", async () => {
      if (!confirm(`Hapus link untuk ${guest.name}?`)) return;
      try { await api(`/api/guests/${guest.token}`, { method: "DELETE" }); await loadGuests(); }
      catch (error) { $("dashboard-message").textContent = error.message; }
    });
    action.append(copy, del); tr.append(name, linkCell, rsvp, action); body.append(tr);
  });
}

function showDashboard(user) {
  $("login-panel").classList.add("hidden");
  $("dashboard").classList.remove("hidden");
  $("signed-in-email").textContent = `Login sebagai ${user.email}`;
}

async function initializeAdmin() {
  const params = new URLSearchParams(location.search);
  const loginStatus = params.get("login");
  const messages = {
    denied: "Akses ditolak. Gunakan akun c30109220094@aeu.edu.my.",
    cancelled: "Login dibatalkan. Silakan coba kembali.",
    invalid_state: "Permintaan login tidak valid. Silakan coba kembali.",
    expired_state: "Sesi login kedaluwarsa. Silakan coba kembali.",
    missing_token: "Google tidak mengirim token identitas. Silakan coba kembali.",
    failed: "Login Google gagal. Periksa konfigurasi OAuth dan Environment Variables Vercel."
  };
  if (loginStatus && messages[loginStatus]) $("login-message").textContent = messages[loginStatus];
  if (loginStatus) history.replaceState({}, "", location.pathname);

  try {
    const user = await api("/api/auth/me");
    showDashboard(user);
    await loadGuests();
  } catch {
    // Belum login: biarkan panel login tampil.
  }
}

$("generate").addEventListener("click", async () => {
  const name = $("guest-input").value.trim();
  if (!name) { $("dashboard-message").textContent = "Masukkan nama tamu terlebih dahulu."; return; }
  try {
    const data = await api("/api/guests", { method: "POST", body: JSON.stringify({ name }) });
    $("generated-url").value = data.url;
    $("generated").classList.remove("hidden");
    $("guest-input").value = "";
    $("dashboard-message").textContent = "";
    await loadGuests();
  } catch (error) { $("dashboard-message").textContent = error.message; }
});

$("copy-link").addEventListener("click", async () => {
  await navigator.clipboard.writeText($("generated-url").value);
  $("copy-link").textContent = "Tersalin!";
  setTimeout(() => $("copy-link").textContent = "Copy", 1500);
});
$("refresh").addEventListener("click", async () => {
  try { await loadGuests(); $("dashboard-message").textContent = ""; }
  catch (error) { $("dashboard-message").textContent = error.message; }
});
$("logout").addEventListener("click", async () => {
  try { await api("/api/auth/logout", { method: "POST" }); } catch { /* continue to reset view */ }
  $("dashboard").classList.add("hidden");
  $("login-panel").classList.remove("hidden");
  $("login-message").textContent = "Kamu sudah keluar. Silakan login kembali.";
});

initializeAdmin();
