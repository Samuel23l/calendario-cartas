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

  // === 3. NOMBRES ESPECIALES EN assets/ ===
  const NOMBRES_ESPECIALES = {
    "20-dic": {
      carta: "carta-19.jpg",
      cancion: "cancion-19.mp3",
      portada: "portada-19.jpg"
    }
  };

  const CARPETA = "assets";
  const TOTAL_CARTAS = DIAS.length;
  const STORAGE_KEY = "calendario_13_cartas_vistas";

  // === VISTOS POR DISPOSITIVO ===
  const leerVistas = () => {
    try {
      return new Set(
        JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]").map(String)
      );
    } catch {
      return new Set();
    }
  };

  const guardarVistas = (set) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
    } catch {}
  };

  // === CONTADOR, BARRA Y FECHA ===
  const actualizarContador = (fechaTexto = null) => {
    const vistas = leerVistas();
    const abiertas = Math.min(vistas.size, TOTAL_CARTAS);
    const faltan = Math.max(0, TOTAL_CARTAS - abiertas);
    const porcentaje = Math.round((abiertas / TOTAL_CARTAS) * 100);

    const fill = document.querySelector(".progress-fill");
    if (fill) fill.style.width = `${porcentaje}%`;

    const copy = document.querySelector(".progress-copy");
    if (copy) {
      const spans = copy.querySelectorAll("span");
      if (spans.length >= 2) {
        spans[0].textContent =
          faltan === 0
            ? "¡Listo! Viste todas las cartas"
            : `Faltan ${faltan} ${faltan === 1 ? "carta" : "cartas"}`;
        spans[spans.length - 1].textContent = `${abiertas} / ${TOTAL_CARTAS}`;
      } else {
        copy.textContent =
          faltan === 0
            ? `Completado (${abiertas}/${TOTAL_CARTAS})`
            : `Faltan ${faltan} de ${TOTAL_CARTAS}`;
      }
    }

    const faltanEl = document.querySelector(
      "[data-faltan], .remaining-count, .faltan-count, .contador-faltan"
    );
    if (faltanEl) {
      faltanEl.textContent =
        faltan === 0 ? "0 faltan" : `${faltan} ${faltan === 1 ? "falta" : "faltan"}`;
    }

    const vistasEl = document.querySelector(
      "[data-vistas], .viewed-count, .contador-vistas"
    );
    if (vistasEl) {
      vistasEl.textContent = `${abiertas} / ${TOTAL_CARTAS}`;
    }

    const fechaEl = document.querySelector(
      "[data-fecha-actual], .current-date, .header-date, .date-label"
    );
    if (fechaEl) {
      fechaEl.textContent = fechaTexto || "20 DIC → 1 ENE";
    }
  };

  window.actualizarContadorCalendario = actualizarContador;

  const grid = document.querySelector(".calendar-grid");
  if (!grid) return;

  // === MODAL ===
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

  const pausarAudios = () => {
    overlay.querySelectorAll("audio").forEach((a) => {
      a.pause();
      a.removeAttribute("src");
      a.load();
    });
  };

  const cerrarModal = () => {
    pausarAudios();
    overlay.classList.remove("is-visible", "is-open");
    actualizarContador(null);
  };

  overlay.querySelector(".overlay-scrim")?.addEventListener("click", cerrarModal);
  overlay.querySelector(".close-letter")?.addEventListener("click", cerrarModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarModal();
  });

  // === ABRIR DÍA (CARGA DIRECTA) ===
  const abrirDia = (item) => {
    const vistas = leerVistas();
    vistas.add(item.id);
    guardarVistas(vistas);

    const card = grid.querySelector(`[data-day="${item.id}"]`);
    if (card) card.classList.add("is-opened");
    actualizarContador(item.etiqueta);

    pausarAudios();

    const cartaArea =
      overlay.querySelector("[data-carta-area]") || overlay.querySelector(".photo-area");
    const songArea =
      overlay.querySelector("[data-song-area]") || overlay.querySelector(".song-area");
    const songPlayer =
      overlay.querySelector("[data-song-player]") || overlay.querySelector(".song-player");

    overlay.classList.add("is-visible");
    if (!creadoPorScript) overlay.classList.add("is-open");

    const custom = NOMBRES_ESPECIALES[item.id] || {};
    const urlCarta = `${CARPETA}/${custom.carta || `carta-${item.dia}.jpg`}`;
    const urlAudio = `${CARPETA}/${custom.cancion || `cancion-${item.dia}.mp3`}`;
    const urlPortada = `${CARPETA}/${custom.portada || `portada-${item.dia}.jpg`}`;
    const titulo = (TITULOS_CANCIONES[item.id] || "").trim() || `Canción ${item.etiqueta}`;

    if (cartaArea) {
      cartaArea.innerHTML = "";
      const fig = document.createElement("figure");
      fig.className = "photo-full";
      const img = document.createElement("img");
      img.src = urlCarta;
      img.alt = `Carta ${item.etiqueta}`;
      img.decoding = "async";
      img.onerror = () => {
        cartaArea.innerHTML = `<p style="text-align:center;color:#9a858a;padding:32px 12px;">Aún no has subido <strong>${urlCarta}</strong>.</p>`;
      };
      fig.appendChild(img);
      cartaArea.appendChild(fig);
    }

    if (songArea && songPlayer) {
      songArea.style.display = "block";
      songPlayer.innerHTML = `
        <div class="song-card">
          <img class="song-cover" src="${urlPortada}" alt="Portada">
          <div class="song-meta">
            <div class="song-title">${titulo}</div>
            <audio controls preload="none" src="${urlAudio}"></audio>
          </div>
        </div>
      `;

      const coverEl = songPlayer.querySelector(".song-cover");
      if (coverEl) {
        coverEl.addEventListener(
          "error",
          () => {
            // Solo el 20-dic usa carta-19.jpg como respaldo de portada; los demás días ocultan la miniatura si falta portada-XX.jpg
            if (item.id === "20-dic" && coverEl.dataset.fallbackDone !== "1") {
              coverEl.dataset.fallbackDone = "1";
              coverEl.src = urlCarta;
              return;
            }
            coverEl.remove();
          }
        );
      }

      const audioEl = songPlayer.querySelector("audio");
      audioEl.addEventListener(
        "error",
        () => {
          songArea.style.display = "none";
          songPlayer.innerHTML = "";
        },
        { once: true }
      );
    }
  };

  // === RENDERIZAR TARJETAS ===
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

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) actualizarContador();
  });

  actualizarContador(null);
})();
