(() => {
  // === 13 CARTAS: 20 DIC -> 1 ENE ===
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

  const CARPETA = "assets";
  const STORAGE_KEY = "calendario_cartas_20dic_1ene_vistas";

  // Opcional: nombres personalizados para canciones
  const TITULOS_CANCIONES = {
    "20-dic": "Canción del 20 de diciembre",
    "21-dic": "Canción del 21 de diciembre",
    "25-dic": "Especial de Navidad",
    "31-dic": "Cierre de año",
    "1-ene":  "Primer día del año"
  };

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

  const actualizarProgreso = () => {
    const vistas = leerVistas();
    const fill = document.querySelector(".progress-fill");
    const copy = document.querySelector(".progress-copy");
    if (fill) fill.style.width = `${Math.round((vistas.size / DIAS.length) * 100)}%`;
    if (copy) {
      const spans = copy.querySelectorAll("span");
      if (spans.length >= 2) {
        spans[spans.length - 1].textContent = `${vistas.size} / ${DIAS.length}`;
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
    overlay.classList.remove("is-visible");
    overlay.classList.remove("is-open");
  };

  overlay.querySelector(".overlay-scrim")?.addEventListener("click", cerrarModal);
  overlay.querySelector(".close-letter")?.addEventListener("click", cerrarModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarModal();
  });

  // Prueba varios nombres posibles para que no falle si subiste carta-20.jpg o carta-20-dic.jpg
  const nombresCandidatos = (item, prefijo) => {
    const base = [
      `${prefijo}-${item.id}`,
      `${prefijo}-${item.dia}`
    ];
    if (item.id === "20-dic") base.push(`${prefijo}-19`); // respeta tu acuerdo anterior si quedó así
    return [...new Set(base)];
  };

  const encontrarImagen = async (item, prefijo) => {
    const exts = ["jpg", "jpeg", "png", "webp"];
    const nombres = nombresCandidatos(item, prefijo);

    for (const nombre of nombres) {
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

  const encontrarAudio = async (item) => {
    const nombres = nombresCandidatos(item, "cancion");
    for (const nombre of nombres) {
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
    actualizarProgreso();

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

    const urlCarta = await encontrarImagen(item, "carta");
    if (cartaArea) {
      cartaArea.innerHTML = urlCarta
        ? `<figure class="photo-full"><img src="${urlCarta}" alt="Carta ${item.etiqueta}" loading="eager"></figure>`
        : `<p style="text-align:center;color:#9a858a;padding:32px 12px;">Falta <strong>assets/carta-${item.dia}.jpg</strong></p>`;
    }

    const urlAudio = await encontrarAudio(item);
    if (urlAudio) {
      const urlPortada = (await encontrarImagen(item, "portada")) || urlCarta || "";
      const titulo = TITULOS_CANCIONES[item.id] || `Canción ${item.etiqueta}`;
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

  // Renderiza las 13 tarjetas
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

  actualizarProgreso();
})();
