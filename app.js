const $ = (id) => document.getElementById(id);
let currentImage = null;
let currentName = "forge-ai-asset.png";

$("prompt").addEventListener("input", () => $("count").textContent = `${$("prompt").value.length} / 1800`);

async function checkStatus() {
  try {
    const r = await fetch("/api/status");
    const data = await r.json();
    $("engine-status").textContent = data.configured ? "Connected · ready" : "Needs API connection";
  } catch {
    $("engine-status").textContent = "Connection unavailable";
  }
}
checkStatus();

document.querySelectorAll(".nav").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".nav").forEach(b => b.classList.toggle("active", b === btn));
  const gallery = btn.dataset.view === "gallery";
  $("create-view").classList.toggle("hidden", gallery);
  $("gallery-view").classList.toggle("hidden", !gallery);
  $("page-title").textContent = gallery ? "Your asset library." : "Create something legendary.";
  if (gallery) renderGallery();
}));

$("generate").addEventListener("click", async () => {
  const prompt = $("prompt").value.trim();
  if (prompt.length < 4) { showMessage("Add a little more detail to your creative brief."); return; }
  const button = $("generate");
  button.disabled = true;
  button.innerHTML = '<span>✳</span> Creating your asset…';
  $("message").textContent = "";
  $("preview").innerHTML = '<div class="loading"><div class="spinner"></div><b>FORGE is creating your asset</b><span>Composing the art direction and rendering pixels…</span></div>';
  $("result-actions").classList.add("hidden");

  try {
    const response = await fetch("/api/generate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt, style: $("style").value, assetType: $("assetType").value,
        aspect: $("aspect").value, quality: $("quality").value,
        transparent: $("transparent").checked
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Generation failed.");
    currentImage = data.image;
    currentName = `forge-${$("assetType").value.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-${Date.now()}.png`;
    $("preview").innerHTML = "";
    const img = document.createElement("img");
    img.src = currentImage; img.alt = "Generated game graphic";
    $("preview").appendChild(img);
    $("result-actions").classList.remove("hidden");
    saveToGallery({ image: currentImage, name: currentName, type: $("assetType").value, style: $("style").value, prompt });
  } catch (err) {
    $("preview").innerHTML = '<div class="empty-state"><div class="empty-icon">!</div><h3>Could not create this asset.</h3><p>Check the connection and try again.</p></div>';
    showMessage(err.message);
  } finally {
    button.disabled = false;
    button.innerHTML = '<span>✳</span> Generate game asset <span class="arrow">↗</span>';
  }
});

$("download").addEventListener("click", () => {
  if (!currentImage) return;
  const a = document.createElement("a"); a.href = currentImage; a.download = currentName; a.click();
});

function showMessage(text) { $("message").textContent = text; }
function getGallery() {
  try { return JSON.parse(localStorage.getItem("forge-gallery") || "[]"); } catch { return []; }
}
function saveToGallery(item) {
  try {
    const items = getGallery(); items.unshift(item);
    localStorage.setItem("forge-gallery", JSON.stringify(items.slice(0, 30)));
  } catch { showMessage("Image generated, but browser storage is full. Download it to keep it."); }
}
function renderGallery() {
  const items = getGallery(), gallery = $("gallery");
  gallery.innerHTML = "";
  if (!items.length) { gallery.innerHTML = '<div class="empty-gallery">Your gallery is empty. Generate your first asset to see it here.</div>'; return; }
  items.forEach(item => {
    const card = document.createElement("article"); card.className = "gallery-card";
    const img = document.createElement("img"); img.src = item.image; img.alt = item.type;
    const meta = document.createElement("div"); meta.textContent = `${item.type} · ${item.style}`;
    const dl = document.createElement("button"); dl.textContent = "↓"; dl.title = "Download";
    dl.addEventListener("click", () => { const a = document.createElement("a"); a.href = item.image; a.download = item.name; a.click(); });
    meta.appendChild(dl); card.append(img, meta); gallery.appendChild(card);
  });
}