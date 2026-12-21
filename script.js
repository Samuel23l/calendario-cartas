(() => {
  // === CONFIGURACIÓN ===
  const DIAS = Array.from({ length: 20 }, (_, i) => 20 - i); // 20 al 1
  const CARPETA = "assets";
  const STORAGE_KEY = "calendario_cartas_20_1_vistas";

  const TITULOS_CANCIONES = {
    20: "Canción del día 20",
    19: "Canción del día 19"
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

  // Usa tu modal existente si ya está; si no, crea uno básico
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

  // Busca imagen por número (prioriza JPG para móvil)
  const encontrarImagen = (baseNombre) =>
    new Promise((resolve) => {
      const exts = ["jpg", "jpeg", "png", "webp"];
      let idx = 0;
      const probar = () => {
        if (idx >= exts.length) return resolve(null);
        const ext = exts[idx++];
        const img = new Image();
        img.onload = () => resolve(`${CARPETA}/${baseNombre}.${ext}`);
        img.onerror = probar;
        img.src = `${CARPETA}/${baseNombre}.${ext}`;
      };
      probar();
    });

  // Verifica si existe el MP3 sin romper si falta
  const existeAudio = (url) =>
    new Promise((resolve) => {
      const audio = new Audio();
      const limpiar = (ok) => {
        audio.removeAttribute("src");
        resolve(ok);
      };
      audio.preload = "metadata";
      audio.onloadedmetadata = () => limpiar(true);
      audio.onerror = () => limpiar(false);
      audio.src = url;
    });

  const abrirDia = async (dia) => {
    const vistas = leerVistas();
    vistas.add(String(dia));
    guardarVistas(vistas);

    const card = grid.querySelector(`[data-day="${dia}"]`);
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
      cartaArea.innerHTML = `<p style="text-align:center;color:#9a858a;padding:32px 0;">Cargando día ${dia}...</p>`;
    }
    if (songArea) songArea.style.display = "none";
    if (songPlayer) songPlayer.innerHTML = "";

    const urlCarta = await encontrarImagen(`carta-${dia}`);
    if (cartaArea) {
      cartaArea.innerHTML = urlCarta
        ? `<figure class="photo-full"><img src="${urlCarta}" alt="Carta del día ${dia}" loading="eager"></figure>`
        : `<p style="text-align:center;color:#9a858a;padding:32px 12px;">Falta <strong>assets/carta-${dia}.jpg</strong></p>`;
    }

    const urlAudio = `${CARPETA}/cancion-${dia}.mp3`;
    if (await existeAudio(urlAudio)) {
      const urlPortada = (await encontrarImagen(`portada-${dia}`)) || urlCarta || "";
      const titulo = TITULOS_CANCIONES[dia] || `Canción del día ${dia}`;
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

  // Renderiza tarjetas 20 -> 1
  const vistasIniciales = leerVistas();
  grid.innerHTML = "";

  DIAS.forEach((dia) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-card";
    if (vistasIniciales.has(String(dia))) btn.classList.add("is-opened");
    btn.dataset.day = String(dia);
    btn.innerHTML = `
      <span class="day-date">${dia} DIC</span>
      <span class="envelope"><span>♡</span></span>
      <span class="day-caption">Día ${dia}</span>
    `;
    btn.addEventListener("click", () => abrirDia(dia));
    grid.appendChild(btn);
  });

  actualizarProgreso();
})();
