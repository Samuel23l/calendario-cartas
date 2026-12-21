(() => {
  const DIAS = [
    { id: "20-dic", dia: 20, etiqueta: "20 DIC", titulo: "Día 20" },
    { id: "21-dic", dia: 21, etiqueta: "21 DIC", titulo: "Día 21" },
    { id: "22-dic", dia: 22, etiqueta: "22 DIC", titulo: "Día 22" },
    { id: "23-dic", dia: 23, etiqueta: "23 DIC", titulo: "Día 23" },
    { id: "24-dic", dia: 24, etiqueta: "24 DIC", titulo: "Día 24" },
    { id: "25-dic", dia: 25, etiqueta: "25 DIC", titulo: "Día 25" },
    { id: "26-dic", dia: 26, etiqueta: "26 DIC", titulo: "Día 26" },
    { id: "27-dic", dia: 27, etiqueta: "27 DIC", titulo: "Día 27" },
    { id: "28-dic", dia: 28, etiqueta: "28 DIC", titulo: "Día 28" },
    { id: "29-dic", dia: 29, etiqueta: "29 DIC", titulo: "Día 29" },
    { id: "30-dic", dia: 30, etiqueta: "30 DIC", titulo: "Día 30" },
    { id: "31-dic", dia: 31, etiqueta: "31 DIC", titulo: "Día 31" },
    { id: "1-ene",  dia: 1,  etiqueta: "1 ENE",  titulo: "Día 1" }
  ];

  // Pon aquí los títulos exactos de tus canciones
  const TITULOS_CANCIONES = {
    "20-dic": "",
    "21-dic": "",
    "22-dic": "",
    "23-dic": "",
    "24-dic": "",
    "25-dic": "",
    "26-dic": "",
    "27-dic": "",
    "28-dic": "",
    "29-dic": "",
    "30-dic": "",
    "31-dic": "",
    "1-ene":  ""
  };

  // Si un día tiene un nombre de archivo distinto en assets/, anótalo aquí (opcional)
  const ARCHIVOS_MANUALES = {
    // "20-dic": { carta: "carta-20.jpg", cancion: "cancion-20.mp3", portada: "portada-20.jpg" }
  };

  const CARPETA = "assets";
  const STORAGE_KEY = "calendario_20dic_1ene_vistas_final";
  const VERSION = "v1"; // Súbelo (v2, v3...) si quieres romper caché de imágenes

  const leerVistas = () => {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]").map(String));
    } catch {
      return new Set();
    }
  };

  const guardarVistas = (set) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
    } catch {}
  };

  const actualizarHeader = (itemActual = null) => {
    const vistas = leerVistas();
    const total = DIAS.length;
    const abiertas = vistas.size;
    const faltan = Math.max(0, total - abiertas);

    const fechaEl = document.querySelector("[data-fecha-actual], .current-date, .header-date, .date-label");
    if (fechaEl) fechaEl.textContent = itemActual ? itemActual.etiqueta : "20 DIC → 1 ENE";

    const fill = document.querySelector(".progress-fill");
    if (fill) fill.style.width = `${Math.round((abiertas / total) * 100)}%`;

    const faltanEl = document.querySelector("[data-faltan], .remaining-count, .faltan-count");
    if (faltanEl) {
      faltanEl.textContent = faltan === 0 ? "¡Todas abiertas!" : `Faltan ${faltan} ${faltan === 1 ? "carta" : "cartas"}`;
    }

    const copy = document.querySelector(".progress-copy");
    if (copy) {
      const spans = copy.querySelectorAll("span");
      if (spans.length >= 2) {
        spans[0].textContent = faltan === 0 ? "Completado" : `Faltan ${faltan} de ${total}`;
        spans[spans.length - 1].textContent = `${abiertas} / ${total}`;
      }
    }
  };

  const grid = document.querySelector(".calendar-grid");
  if (!grid) return;

  let overlay = document.querySelector(".overlay");
  const creadoPorScript = !overlay;
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.innerHTML = `
      <button class="overlay-scrim" aria-label="Cerrar"></button>
      <div class="letter-window is-clean-image">
        <button class="close-letter" aria-label="Cerrar">×</button>
        <div class="letter-paper">
          <div class="photo-area is-full" data-carta-area></div>
          <div class="song-area" data-song-area style="display:none">
            <div class="song-label"><span>♫</span><span>Canción del día</span></div>
            <div class="song-player" data-song-player></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  const detenerAudios = () => {
    overlay.querySelectorAll("audio").forEach((a) => {
      a.pause();
      a.removeAttribute("src");
      a.load();
    });
  };

  const cerrarModal = () => {
    detenerAudios();
    overlay.classList.remove("is-visible", "is-open");
    actualizarHeader(null);
  };

  overlay.querySelector(".overlay-scrim")?.addEventListener("click", cerrarModal);
  overlay.querySelector(".close-letter")?.addEventListener("click", cerrarModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarModal();
  });

  const existeArchivo = async (ruta) => {
    try {
      const res = await fetch(`${ruta}?v=${VERSION}`, { method: "HEAD", cache: "no-store" });
      return res.ok;
    } catch {
      return false;
    }
  };

  const resolverImagen = async (item, tipo) => {
    const manual = ARCHIVOS_MANUALES[item.id]?.[tipo];
    if (manual) {
      const ruta = `${CARPETA}/${manual}`;
      return (await existeArchivo(ruta)) ? `${ruta}?v=${VERSION}` : null;
    }

    const candidatos = [
      `${CARPETA}/${tipo}-${item.dia}.jpg`,
      `${CARPETA}/${tipo}-${item.id}.jpg`,
      `${CARPETA}/${tipo}-${item.dia}.png`,
      `${CARPETA}/${tipo}-${item.dia}.webp`
    ];

    for (const ruta of candidatos) {
      if (await existeArchivo(ruta)) return `${ruta}?v=${VERSION}`;
    }
    return null;
  };

  const resolverAudio = async (item) => {
    const manual = ARCHIVOS_MANUALES[item.id]?.cancion;
    if (manual) {
      const ruta = `${CARPETA}/${manual}`;
      return (await existeArchivo(ruta)) ? `${ruta}?v=${VERSION}` : null;
    }

    const candidatos = [
      `${CARPETA}/cancion-${item.dia}.mp3`,
      `${CARPETA}/cancion-${item.id}.mp3`
    ];

    for (const ruta of candidatos) {
      if (await existeArchivo(ruta)) return `${ruta}?v=${VERSION}`;
    }
    return null;
  };

  let tokenApertura = 0;

  const abrirDia = async (item) => {
    const token = ++tokenApertura;

    const vistas = leerVistas();
    vistas.add(item.id);
    guardarVistas(vistas);

    const card = grid.querySelector(`[data-day="${item.id}"]`);
    if (card) card.classList.add("is-opened");
    actualizarHeader(item);

    detenerAudios();

    const cartaArea = overlay.querySelector("[data-carta-area]") || overlay.querySelector(".photo-area");
    const songArea = overlay.querySelector("[data-song-area]") || overlay.querySelector(".song-area");
    const songPlayer = overlay.querySelector("[data-song-player]") || overlay.querySelector(".song-player");

    overlay.classList.add("is-visible");
    if (!creadoPorScript) overlay.classList.add("is-open");

    if (songArea) songArea.style.display = "none";
    if (songPlayer) songPlayer.innerHTML = "";
    if (cartaArea) {
      cartaArea.innerHTML = `<p style="text-align:center;color:#9a858a;padding:32px 0;">Cargando ${item.etiqueta}...</p>`;
    }

    const [urlCarta, urlAudio] = await Promise.all([
      resolverImagen(item, "carta"),
      resolverAudio(item)
    ]);

    if (token !== tokenApertura) return;

    if (cartaArea) {
      cartaArea.innerHTML = urlCarta
        ? `<figure class="photo-full"><img src="${urlCarta}" alt="Carta ${item.etiqueta}" decoding="async"></figure>`
        : `<p style="text-align:center;color:#9a858a;padding:32px 12px;">No existe <strong>assets/carta-${item.dia}.jpg</strong> en el repo.</p>`;
    }

    if (urlAudio && songArea && songPlayer) {
      const urlPortada = (await resolverImagen(item, "portada")) || urlCarta || "";
      if (token !== tokenApertura) return;

      const titulo = (TITULOS_CANCIONES[item.id] || "").trim() || `Canción ${item.etiqueta}`;
      songArea.style.display = "";
      songPlayer.innerHTML = `
        <div class="song-card">
          ${urlPortada ? `<img class="song-cover" src="${urlPortada}" alt="Portada">` : ""}
          <div class="song-meta">
            <div class="song-title">${titulo}</div>
            <audio controls preload="none" src="${urlAudio}"></audio>
          </div>
        </div>
      `;
    }
  };

  const vistasIniciales = leerVistas();
  grid.innerHTML = "";

  DIAS.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-card";
    if (item.id === "25-dic") btn.classList.add("is-christmas");
    if (item.id === "31-dic" || item.id === "1-ene") btn.classList.add("is-newyear");
    if (vistasIniciales.has(item.id)) btn.classList.add("is-opened");
    btn.dataset.day = item.id;

    btn.innerHTML = `
      <span class="day-date">${item.etiqueta}</span>
      <span class="envelope"><span>♡</span></span>
      <span class="day-caption">${item.titulo}</span>
    `;

    btn.addEventListener("click", () => abrirDia(item));
    grid.appendChild(btn);
  });

  actualizarHeader(null);
})();
