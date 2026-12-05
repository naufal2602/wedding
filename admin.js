let adminPassword = "";
const $ = (id) => document.getElementById(id);
async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", "x-admin-password": adminPassword, ...(options.headers || {}) }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Terjadi kesalahan.");
  return data;
}
$("login").addEventListener("click", async () => {
  adminPassword = $("password").value;
  try {
    await loadGuests();
    $("login-panel").classList.add("hidden");
    $("dashboard").classList.remove("hidden");
  } catch (error) {
    $("login-message").textContent = error.message;
  }
});
$("password").addEventListener("keydown", (event) => { if (event.key === "Enter") $("login").click(); });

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
