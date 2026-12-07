const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const box = document.getElementById("listings");

function wa(phone) {
  let p = String(phone).replace(/\D/g, "");
  if (p.startsWith("0")) p = "254" + p.slice(1);
  else if (p.length === 9) p = "254" + p;
  return p;
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
async function load() {
  const { data, error } = await sb.from("listings").select("*")
    .eq("approved", true).order("created_at", { ascending: false });
  box.textContent = "";
  if (error) { box.textContent = "Could not load listings. Please try again."; return; }
  if (!data.length) { box.textContent = "No listings yet. Check back soon."; return; }
  data.forEach(h => {
    const card = el("div", "card");
    if (h.photos && h.photos.length) {
      const g = el("div", "gallery");
      h.photos.forEach(u => {
        const i = document.createElement("img");
        i.src = u; i.loading = "lazy"; i.alt = h.title;
        g.appendChild(i);
      });
      card.appendChild(g);
    }
    card.appendChild(el("h3", "", h.title));
    card.appendChild(el("p", "price", "Ksh " + Number(h.rent).toLocaleString() + " / month"));
    card.appendChild(el("p", "", h.area + (h.bedrooms === 0 ? " • Bedsitter" : " • " + h.bedrooms + " bedroom(s)")));
    if (h.description) card.appendChild(el("p", "", h.description));
    if (h.video) {
      const v = document.createElement("video");
      v.controls = true; v.preload = "none"; v.src = h.video;
      card.appendChild(v);
    }
    const a = el("a", "btn", "WhatsApp Landlord");
    a.href = "https://wa.me/" + wa(h.phone) + "?text=" + encodeURIComponent("Hi, I am interested in: " + h.title);
    card.appendChild(a);
    box.appendChild(card);
  });
}
load();