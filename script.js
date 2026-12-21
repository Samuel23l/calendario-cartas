(() => {
  // === 1. TUS 13 CARTAS (20 DIC -> 1 ENE) ===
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

  // === 2. TÍTULOS DE CANCIONES (PON LOS TUYOS AQUÍ) ===
  const TITULOS_CANCIONES = {
    "20-dic": "Escribe aquí el título del 20 de diciembre",
    "21-dic": "Escribe aquí el título del 21 de diciembre",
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

  const CARPETA = "assets";
  const STORAGE_KEY = "calendario_cartas_20dic_1ene_vistas_v2";

  // === VISTOS POR DISPOSITIVO ===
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

  // === ENCABEZADO (FECHA + CUÁNTAS FALTAN) ===
  const actualizarHeaderYProgreso = (itemActual = null) => {
    const vistas = leerVistas();
    const total = DIAS.length;
    const abiertas = vistas.size;
    const faltan = Math.max(0, total - abiertas);

    const fechaEl =
      document.querySelector("[data-fecha-actual]") ||
      document.querySelector(".current-date, .header-date, .date-label");
    if (fechaEl) {
      fechaEl.textContent = itemActual ? itemActual.etiqueta : "20 DIC → 1 ENE";
    }

    const fill = document.querySelector(".progress-fill");
    if (fill) fill.style.width = `${Math.round((abiertas / total) * 100)}%`;

    const faltanEl =
      document.querySelector("[data-faltan]") ||
      document.querySelector(".remaining-count, .faltan-count");
    if (faltanEl) {
      faltanEl.textContent =
        faltan === 0
          ? "¡Todas abiertas!"
          : `Faltan ${faltan} ${faltan === 1 ? "carta" : "cartas"}`;
    }

    const copy = document.querySelector(".progress-copy");
    if (copy) {
      const spans = copy.querySelectorAll("span");
      if (spans.length >= 2) {
        spans[0].textContent =
          faltan === 0 ? "Completado" : `Faltan ${faltan} de ${total}`;
        spans[spans.length - 1].textContent = `${abiertas} / ${total}`;
      } else if (!faltanEl) {
        copy.textContent =
          faltan === 0
            ? `Completado (${abiertas}/${total})`
            : `Faltan ${faltan} de ${total}`;
      }
    }
  };

  const grid = document.querySelector(".calendar-grid");
  if (!grid) return;

  // Modal existente o respaldo mínimo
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

  const pausarAudio = () => {
    overlay.querySelectorAll("audio").forEach((a) => a.pause());
  };

  const cerrarModal = () => {
    pausarAudio();
    overlay.classList.remove("is-visible", "is-open");
    actualizarHeaderYProgreso(null);
  };

  overlay.querySelector(".overlay-scrim")?.addEventListener("click", cerrarModal);
  overlay.querySelector(".close-letter")?.addEventListener("click", cerrarModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarModal();
  });

  // Nombres exactos por día; solo 20-dic acepta respaldo a 19 / cancion19
  const candidatosImagen = (item, prefijo) => {
    const lista = [
      `${prefijo}-${item.dia}`,
      `${prefijo}-${item.id}`,
      `${prefijo}${item.dia}`
    ];
    if (item.id === "20-dic") {
      lista.push(`${prefijo}-19`, `${prefijo}19`);
    }
    return [...new Set(lista)];
  };

  const candidatosAudio = (item) => {
    const lista = [
      `cancion-${item.dia}`,
      `cancion-${item.id}`,
      `cancion${item.dia}`
    ];
    if (item.id === "20-dic") {
      lista.push("cancion19", "cancion-19");
    }
    return [...new Set(lista)];
  };

  const buscarImagen = async (item, prefijo) => {
    const exts = ["jpg", "jpeg", "png", "webp"];
    for (const nombre of candidatosImagen(item, prefijo)) {
      for (const ext of exts) {
        const url = `${CARPETA}/${nombre}.${ext}`;
        const ok = await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = url;
        });
        if (ok) return url;
      }
    }
    return null;
  };

  const buscarAudio = async (item) => {
    for (const nombre of candidatosAudio(item)) {
      const url = `${CARPETA}/${nombre}.mp3`;
      const ok = await new Promise((resolve) => {
        const audio = new Audio();
        const fin = (res) => {
          audio.removeAttribute("src");
          resolve(res);
        };
        audio.preload = "metadata";
        audio.onloadedmetadata = () => fin(true);
        audio.onerror = () => fin(false);
        audio.src = url;
      });
      if (ok) return url;
    }
    return null;
  };

  const abrirDia = async (item) => {
    const vistas = leerVistas();
    vistas.add(item.id);
    guardarVistas(vistas);

    const card = grid.querySelector(`[data-day="${item.id}"]`);
    if (card) card.classList.add("is-opened");
    actualizarHeaderYProgreso(item);

    pausarAudio();

    const cartaArea =
      overlay.querySelector("[data-carta-area]") || overlay.querySelector(".photo-area");
    const songArea =
      overlay.querySelector("[data-song-area]") || overlay.querySelector(".song-area");
    const songPlayer =
      overlay.querySelector("[data-song-player]") || overlay.querySelector(".song-player");

    overlay.classList.add("is-visible");
    if (!creadoPorScript) overlay.classList.add("is-open");

    if (cartaArea) {
      cartaArea.innerHTML = `<p style="text-align:center;color:#9a858a;padding:32px 0;">Cargando ${item.etiqueta}...</p>`;
    }
    if (songArea) songArea.style.display = "none";
    if (songPlayer) songPlayer.innerHTML = "";

    const urlCarta = await buscarImagen(item, "carta");
    if (cartaArea) {
      cartaArea.innerHTML = urlCarta
        ? `<figure class="photo-full"><img src="${urlCarta}" alt="Carta ${item.etiqueta}" loading="eager"></figure>`
        : `<p style="text-align:center;color:#9a858a;padding:32px 12px;">No se encontró la carta de ${item.etiqueta} en <strong>${CARPETA}/</strong>.</p>`;
    }

    const urlAudio = await buscarAudio(item);
    if (urlAudio) {
      const urlPortada = (await buscarImagen(item, "portada")) || urlCarta || "";
      const tituloPersonalizado = (TITULOS_CANCIONES[item.id] || "").trim();
      const titulo = tituloPersonalizado || `Canción ${item.etiqueta}`;

      if (songArea && songPlayer) {
        songArea.style.display = "";
        songPlayer.innerHTML = `
          <div class="song-card">
            ${urlPortada ? `<img class="song-cover" src="${urlPortada}" alt="Portada">` : ""}
            <div class="song-meta">
              <div class="song-title">${titulo}</div>
              <audio controls preload="metadata" src="${urlAudio}"></audio>
            </div>
          </div>
        `;
      }
    }
  };

  // Renderiza las 13 tarjetas (20 DIC -> 1 ENE)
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

  actualizarHeaderYProgreso(null);
})();
