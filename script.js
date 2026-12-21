(() => {
  // === CONFIGURACIÓN ===
  const DIAS = Array.from({ length: 31 }, (_, i) => i + 1); // Días 1 al 31
  const CARPETA = "assets";
  const STORAGE_KEY = "calendario_cartas_vistas_v4";

  // Opcional: si quieres que alguna canción muestre un nombre específico
  const TITULOS_CANCIONES = {
    21: "Nuestra canción del 21",
    25: "Especial de Navidad",
    31: "Última canción del año"
  };

  // === NO HACE FALTA TOCAR NADA DE AQUÍ PARA ABAJO ===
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

  // Contenedor del calendario
  const grid = document.querySelector(".calendar-grid");
  if (!grid) return;

  // Asegura que exista el modal para abrir las cartas
  let overlay = document.querySelector(".overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.innerHTML = `
      <button class="overlay-scrim" aria-label="Cerrar"></button>
      <div class="letter-window is-clean-image">
        <button class="close-letter" aria-label="Cerrar">×</button>
        <div class="letter-paper">
          <div class="photo-area is-full" id="auto-carta-area"></div>
          <div class="song-area" id="auto-song-area" style="display:none">
            <div class="song-label"><span>♫</span><span>Canción del día</span></div>
            <div class="song-player" id="auto-song-player"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  const cerrarModal = () => {
    overlay.classList.remove("is-visible");
    const audio = overlay.querySelector("audio");
    if (audio) audio.pause();
  };

  overlay.querySelector(".overlay-scrim")?.addEventListener("click", cerrarModal);
  overlay.querySelector(".close-letter")?.addEventListener("click", cerrarModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("is-visible")) cerrarModal();
  });

  // Busca automáticamente primero .jpg (más ligero en celular), luego .png y .jpeg
  const encontrarImagen = (baseNombre) =>
    new Promise((resolve) => {
      const probar = (ext, siguiente) => {
        const img = new Image();
        const url = `${CARPETA}/${baseNombre}.${ext}`;
        img.onload = () => resolve(url);
        img.onerror = () => (siguiente ? siguiente() : resolve(null));
        img.src = url;
      };
      probar("jpg", () => probar("png", () => probar("jpeg", () => probar("webp", null))));
    });

  // Abrir carta del día elegido
  const abrirDia = async (dia) => {
    const vistas = leerVistas();
    vistas.add(String(dia));
    guardarVistas(vistas);

    const card = grid.querySelector(`[data-day="${dia}"]`);
    if (card) card.classList.add("is-opened");
    actualizarProgreso();

    let cartaArea = document.getElementById("auto-carta-area") || overlay.querySelector(".photo-area");
    let songArea = document.getElementById("auto-song-area") || overlay.querySelector(".song-area");
    let songPlayer = document.getElementById("auto-song-player") || overlay.querySelector(".song-player");

    overlay.classList.add("is-visible");
    cartaArea.hidden = false;
    cartaArea.innerHTML = `<p style="text-align:center;color:#9a858a;padding:40px 0;">Cargando carta del ${dia}...</p>`;
    songArea.style.display = "none";
    songPlayer.innerHTML = "";

    // 1. Buscar la carta (ej. assets/carta-27.jpg)
    const urlCarta = await encontrarImagen(`carta-${dia}`);
    if (urlCarta) {
      cartaArea.innerHTML = `
        <figure class="photo-full">
          <img src="${urlCarta}" alt="Carta del ${dia} de diciembre" loading="eager">
        </figure>
      `;
    } else {
      cartaArea.innerHTML = `
        <p style="text-align:center;color:#9a858a;padding:40px 12px;">
          Aún no has subido <strong>assets/carta-${dia}.jpg</strong>.
        </p>
      `;
    }

    // 2. Buscar la canción (ej. assets/cancion-29.mp3) y portada (assets/portada-29.jpg)
    const urlAudio = `${CARPETA}/cancion-${dia}.mp3`;
    const urlPortada = (await encontrarImagen(`portada-${dia}`)) || urlCarta || "";
    const titulo = TITULOS_CANCIONES[dia] || `Canción del día ${dia}`;

    const audioTest = new Audio();
    audioTest.src = urlAudio;
    audioTest.addEventListener(
      "canplay",
      () => {
        songArea.style.display = "block";
        songPlayer.innerHTML = `
          <div class="song-card">
            ${urlPortada ? `<img class="song-cover" src="${urlPortada}" alt="Portada">` : ""}
            <div class="song-meta">
              <div class="song-title">${titulo}</div>
              <audio controls preload="metadata" src="${urlAudio}"></audio>
            </div>
          </div>
        `;
      },
      { once: true }
    );
    audioTest.load();
  };

  // Pintar las 31 tarjetas del calendario
  const vistasIniciales = leerVistas();
  grid.innerHTML = "";

  DIAS.forEach((dia) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-card";
    if (dia === 25) btn.classList.add("is-christmas");
    if (dia === 31) btn.classList.add("is-newyear");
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
