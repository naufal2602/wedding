let googleCredential = "";
let googleEmail = "";
const $ = (id) => document.getElementById(id);

function googleLoginCallback(response) {
  googleCredential = response.credential;
  try {
    const payloadPart = googleCredential.split(".")[1];
    const payload = JSON.parse(atob(payloadPart.replace(/-/g, "+").replace(/_/g, "/")));
    googleEmail = (payload.email || "").toLowerCase();
  } catch {
    $("login-message").textContent = "Tidak dapat membaca identitas Google. Silakan coba lagi.";
    return;
  }

  if (googleEmail !== "c30109220094@aeu.edu.my") {
    googleCredential = "";
    $("login-message").textContent = "Akses ditolak. Gunakan akun c30109220094@aeu.edu.my.";
    return;
  }

  loadGuests().then(() => {
    $("login-panel").classList.add("hidden");
    $("dashboard").classList.remove("hidden");
    $("signed-in-email").textContent = `Login sebagai ${googleEmail}`;
  }).catch((error) => {
    googleCredential = "";
    $("login-message").textContent = error.message;
  });
}

window.addEventListener("load", () => {
  const waitForGoogle = setInterval(() => {
    if (window.google?.accounts?.id) {
      clearInterval(waitForGoogle);
      const clientId = window.GOOGLE_CLIENT_ID;
      if (!clientId) {
        $("login-message").textContent = "Konfigurasi Google Client ID belum dipasang. Tambahkan GOOGLE_CLIENT_ID dan isi Client ID pada admin.html.";
        return;
      }
      google.accounts.id.initialize({
        client_id: clientId,
        callback: googleLoginCallback,
        auto_select: false
      });
      google.accounts.id.renderButton($("google-button"), {
        theme: "outline", size: "large", text: "signin_with", shape: "rectangular", width: 280
      });
    }
  }, 100);
});

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${googleCredential}`,
      ...(options.headers || {})
    }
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
$("logout").addEventListener("click", () => {
  googleCredential = "";
  googleEmail = "";
  $("dashboard").classList.add("hidden");
  $("login-panel").classList.remove("hidden");
  $("login-message").textContent = "Kamu sudah keluar. Silakan login kembali.";
});
