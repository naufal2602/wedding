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

// Load CMS-managed wedding content. Defaults in index.html remain visible if the API is unavailable.
(async function applyWeddingSettings(){
  try {
    const response=await fetch('/api/settings',{cache:'no-store'}); if(!response.ok)return;
    const {settings:s}=await response.json(); if(!s)return;
    const couple=`${s.bride_name||'Nurul'} & ${s.groom_name||'Husni'}`;
    document.title=`Undangan Pernikahan | ${couple}`;
    document.querySelectorAll('.couple-name').forEach(el=>el.innerHTML=`${escapeHtml(s.bride_name||'Nurul')} <span>&amp;</span> ${escapeHtml(s.groom_name||'Husni')}`);
    const heroTitle=document.querySelector('.hero h1'); if(heroTitle)heroTitle.innerHTML=`${escapeHtml(s.bride_name||'Nurul')} <span>&amp;</span> ${escapeHtml(s.groom_name||'Husni')}`;
    document.querySelectorAll('.person h3').forEach((el,i)=>el.textContent=i===0?(s.bride_name||'Nurul'):(s.groom_name||'Husni'));
    const parents=document.querySelectorAll('.person p'); if(parents[0])parents[0].textContent=s.bride_parents||parents[0].textContent;if(parents[1])parents[1].textContent=s.groom_parents||parents[1].textContent;
    const date=new Date(`${s.wedding_date||'2027-10-20'}T08:00:00+07:00`);const dateText=new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(date);
    const coverDate=document.querySelector('.cover .date');if(coverDate)coverDate.textContent=dateText.toUpperCase();const heroDate=document.querySelector('.hero-date');if(heroDate)heroDate.textContent=date.toLocaleDateString('id-ID',{day:'2-digit',month:'2-digit',year:'numeric'}).replaceAll('/',' . ');
    const intro=document.querySelector('.hero .intro');if(intro&&s.intro)intro.textContent=s.intro;const story=document.querySelector('.story .body-copy');if(story&&s.story)story.textContent=s.story;
    const eventCard=document.querySelector('.event-card');if(eventCard){const ps=eventCard.querySelectorAll('p');if(ps[0])ps[0].textContent=dateText;if(ps[1])ps[1].textContent=s.akad_time||ps[1].textContent;if(ps[2])ps[2].textContent=dateText;if(ps[3])ps[3].textContent=s.reception_time||ps[3].textContent;const venue=eventCard.querySelector('.venue');if(venue)venue.innerHTML=`${escapeHtml(s.venue||'')}<br>${escapeHtml(s.address||'')}`;const map=eventCard.querySelector('a');if(map&&s.map_url)map.href=s.map_url;}
    const countdownTarget=new Date(`${s.wedding_date||'2027-10-20'}T08:00:00+07:00`).getTime();function tick(){const d=Math.max(0,countdownTarget-Date.now());const vals={days:Math.floor(d/86400000),hours:Math.floor(d%86400000/3600000),minutes:Math.floor(d%3600000/60000),seconds:Math.floor(d%60000/1000)};Object.entries(vals).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=String(v).padStart(2,'0');});}tick();setInterval(tick,1000);
    const heroPhoto=document.querySelector('.hero-photo');if(heroPhoto&&s.hero_image)heroPhoto.style.backgroundImage=`url("${s.hero_image.replace(/["\\]/g,'')}")`;
    ['gallery_1','gallery_2','gallery_3'].forEach((key,i)=>{const el=document.querySelectorAll('.gallery-item')[i];if(el&&s[key])el.style.backgroundImage=`url("${s[key].replace(/["\\]/g,'')}")`;});
    const audio=document.getElementById('background-music');if(audio&&s.music_url)audio.src=s.music_url;
    const closing=document.querySelector('.closing h2');if(closing)closing.textContent=couple;const footer=document.querySelector('footer');if(footer)footer.textContent=`Made with love · ${couple} · ${date.getFullYear()}`;
    const wa=document.querySelector('.rsvp .body-copy');if(wa&&s.whatsapp)wa.textContent=`Mohon konfirmasi kehadiran melalui WhatsApp: ${s.whatsapp}`;
  } catch(error){console.warn('Pengaturan wedding belum dapat dimuat:',error);}
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
})();
// Render optional social links configured by the admin.
(async function addConfiguredSocialLinks(){
  try { const r=await fetch('/api/settings',{cache:'no-store'});if(!r.ok)return;const {settings:s}=await r.json();const footer=document.querySelector('footer');if(!footer)return;
    if(s.instagram){const a=document.createElement('a');a.href=s.instagram;a.target='_blank';a.rel='noopener';a.textContent='Instagram';a.style.marginLeft='10px';footer.append(' · ',a);}
    if(s.whatsapp){const a=document.createElement('a');a.href=`https://wa.me/${String(s.whatsapp).replace(/\D/g,'')}`;a.target='_blank';a.rel='noopener';a.textContent='WhatsApp';a.style.marginLeft='10px';footer.append(' · ',a);}
  } catch {}
})();
