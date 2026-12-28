async function loadEntries() {
  try {
    const response = await fetch("entries.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load entries");
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

function newestFirst(entries) {
  return [...entries].sort((a, b) => {
    const da = Date.parse(a.date || "") || 0;
    const db = Date.parse(b.date || "") || 0;
    return db - da;
  });
}

function makePoster(entry) {
  const link = document.createElement("a");
  link.className = "poster";
  link.href = entry.link || entry.image || "#";
  link.setAttribute("aria-label", entry.title || "Open entry");
  if (entry.image) {
    const img = document.createElement("img");
    img.src = entry.image;
    img.alt = "";
    img.loading = "lazy";
    link.appendChild(img);
  }
  return link;
}

(async function render() {
  const entries = newestFirst(await loadEntries());
  const recent = document.getElementById("recent");
  const all = document.getElementById("entries");

  if (recent) {
    entries.slice(0, 4).forEach(entry => recent.appendChild(makePoster(entry)));
    for (let i = Math.min(entries.length, 4); i < 4; i++) {
      const blank = document.createElement("div");
      blank.className = "poster empty";
      recent.appendChild(blank);
    }
  }
  if (all) entries.forEach(entry => all.appendChild(makePoster(entry)));
})();
