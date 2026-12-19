const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const box = document.getElementById("listings");
const q = document.getElementById("q");
const beds = document.getElementById("beds");
let all = [];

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
function placeText(h) {
  return [h.mini_center, h.center, h.estate, h.town].filter(Boolean).join(", ");
}
function searchText(h) {
  return [h.title, h.town, h.estate, h.center, h.mini_center, h.landmark, h.area, h.description]
    .filter(Boolean).join(" ").toLowerCase();
}
function render(list) {
  box.textContent = "";
  if (!list.length) {
    box.textContent = all.length
      ? "No houses match your search. Try a nearby estate, center or town."
      : "No listings yet. Check back soon.";
    return;
  }
  list.forEach(h => {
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
    card.appendChild(el("p", "", "Location: " + (placeText(h) || h.area || "")));
    card.appendChild(el("p", "", h.bedrooms === -1 ? "Single room" : h.bedrooms === 0 ? "Bedsitter" : h.bedrooms + " bedroom(s)"));
    if (h.landmark) card.appendChild(el("p", "", "Directions: " + h.landmark));
    if (h.description) card.appendChild(el("p", "", h.description));
    if (h.video) {
      const v = document.createElement("video");
      v.controls = true; v.preload = "none"; v.src = h.video;
      card.appendChild(v);
    }
    const a = el("a", "btn", "WhatsApp Landlord");
    a.href = "https://wa.me/" + wa(h.phone) + "?text=" + encodeURIComponent("Hi, I am interested in: " + h.title);
    card.appendChild(a);
        const r = el("a", "report", "Report this listing");
    r.href = "report.html?id=" + encodeURIComponent(h.id);
    card.appendChild(r);
    box.appendChild(card);
  });
}
function applyFilter() {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
  const b = beds.value;
  render(all.filter(h => {
    const t = searchText(h);
    const okText = words.every(w => t.includes(w));
    const okBeds = b === "any" || (b === "4" ? h.bedrooms >= 4 : h.bedrooms === Number(b));
    return okText && okBeds;
  }));
}
async function load() {
  const { data, error } = await sb.from("listings").select("*")
    .eq("approved", true).order("created_at", { ascending: false });
  if (error) { box.textContent = "Could not load listings. Please try again."; return; }
  all = data;
  applyFilter();
}
q.addEventListener("input", applyFilter);
beds.addEventListener("change", applyFilter);
load();