(() => {
  const DIAS = [
    { id: "20-dic", dia: 20, etiqueta: "20 dic", titulo: "Una carta para ti" },
    { id: "21-dic", dia: 21, etiqueta: "21 dic", titulo: "Una carta para ti" },
    { id: "22-dic", dia: 22, etiqueta: "22 dic", titulo: "Una carta para ti" },
    { id: "23-dic", dia: 23, etiqueta: "23 dic", titulo: "Una carta para ti" },
    { id: "24-dic", dia: 24, etiqueta: "24 dic", titulo: "Una carta para ti" },
    { id: "25-dic", dia: 25, etiqueta: "25 dic", titulo: "Un día especial" },
    { id: "26-dic", dia: 26, etiqueta: "26 dic", titulo: "Una carta para ti" },
    { id: "27-dic", dia: 27, etiqueta: "27 dic", titulo: "Una carta para ti" },
    { id: "28-dic", dia: 28, etiqueta: "28 dic", titulo: "Una carta para ti" },
    { id: "29-dic", dia: 29, etiqueta: "29 dic", titulo: "Una carta para ti" },
    { id: "30-dic", dia: 30, etiqueta: "30 dic", titulo: "Una carta para ti" },
    { id: "31-dic", dia: 31, etiqueta: "31 dic", titulo: "Una carta para ti" },
    { id: "1-ene",  dia: 1,  etiqueta: "1 ene",  titulo: "Una carta para ti" }
  ];

  // Pon aquí los títulos personalizados de cada canción
  const TITULOS_CANCIONES = {
    "20-dic": "una canción que suena en mi cabeza cuando me miras",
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

  // Excepción del día 20 -> 19
  const NOMBRES_ESPECIALES = {
    "20-dic": {
      carta: "carta-19.jpg",
      cancion: "cancion-19.mp3",
      portada: "portada-19.jpg"
    }
  };

  const CARPETA = "assets";
  const TOTAL = DIAS.length;
  const STORAGE_KEY = "calendario_alli_13_vistas";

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

  const formatearFechaHoy = () => {
    const hoy = new Date();
    return hoy.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const diasFaltantesAl1Enero = () => {
    const hoy = new Date();
    const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const destino = new Date(
      hoy.getMonth() === 11 ? hoy.getFullYear() + 1 : hoy.getFullYear(),
      0,
      1
    );
    const diff = Math.ceil((destino - inicioHoy) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  const actualizarBarraEstado = (indiceActual = null) => {
    const vistas = leerVistas();
    const abiertas = Math.min(vistas.size, TOTAL);
    const cartaNum = indiceActual !== null ? indiceActual + 1 : Math.max(1, abiertas || 1);
    const diasRestantes = diasFaltantesAl1Enero();

    const pill = document.querySelector(
      "[data-status-pill], .status-pill, .date-pill, .meta-pill"
    );
    if (pill) {
      pill.textContent = `Hoy: ${formatearFechaHoy()} · Carta ${cartaNum} de ${TOTAL} · Faltan ${diasRestantes} ${diasRestantes === 1 ? "día" : "días"} al 1 de enero`;
    }

    const fill = document.querySelector(".progress-fill");
    if (fill) fill.style.width = `${Math.round((abiertas / TOTAL) * 100)}%`;

    const copy = document.querySelector(".progress-copy");
    if (copy) {
      const spans = copy.querySelectorAll("span");
      if (spans.length >= 2) {
        spans[0].textContent = `Vistas: ${abiertas} de ${TOTAL}`;
        spans[spans.length - 1].textContent = `${abiertas} / ${TOTAL}`;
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
            <div class="song-label"><span>♫</span><span data-song-title></span></div>
            <div class="song-player" data-song-player></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  const detenerAudio = () => {
    overlay.querySelectorAll("audio").forEach((a) => {
      a.pause();
      a.removeAttribute("src");
      a.load();
    });
  };

  const cerrarModal = () => {
    detenerAudio();
    overlay.classList.remove("is-visible", "is-open");
    actualizarBarraEstado(null);
  };

  overlay.querySelector(".overlay-scrim")?.addEventListener("click", cerrarModal);
  overlay.querySelector(".close-letter")?.addEventListener("click", cerrarModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarModal();
  });

  const abrirDia = (item, index) => {
    const vistas = leerVistas();
    vistas.add(item.id);
    guardarVistas(vistas);

    const card = grid.querySelector(`[data-day="${item.id}"]`);
    if (card) {
      card.classList.add("is-opened");
      const cap = card.querySelector(".day-caption");
      if (cap) cap.textContent = "Ya lo abriste · Visto";
    }

    actualizarBarraEstado(index);
    detenerAudio();

    const cartaArea = overlay.querySelector("[data-carta-area]") || overlay.querySelector(".photo-area");
    const songArea = overlay.querySelector("[data-song-area]") || overlay.querySelector(".song-area");
    const songTitleEl = overlay.querySelector("[data-song-title]");
    const songPlayer = overlay.querySelector("[data-song-player]") || overlay.querySelector(".song-player");

    overlay.classList.add("is-visible");
    if (!creadoPorScript) overlay.classList.add("is-open");

    const custom = NOMBRES_ESPECIALES[item.id] || {};
    const urlCarta = `${CARPETA}/${custom.carta || `carta-${item.dia}.jpg`}`;
    const urlAudio = `${CARPETA}/${custom.cancion || `cancion-${item.dia}.mp3`}`;
    const urlPortada = `${CARPETA}/${custom.portada || `portada-${item.dia}.jpg`}`;
    const tituloCancion =
      (TITULOS_CANCIONES[item.id] || "").trim() ||
      `una canción para el ${item.etiqueta}`;

    if (cartaArea) {
      cartaArea.innerHTML = "";
      const fig = document.createElement("figure");
      fig.className = "photo-full";
      const img = document.createElement("img");
      img.src = urlCarta;
      img.alt = `Carta ${item.etiqueta}`;
      img.decoding = "async";
      img.onerror = () => {
        cartaArea.innerHTML = `<p style="text-align:center;color:#9a858a;padding:28px 12px;">Aún no está <strong>${urlCarta}</strong> en ${CARPETA}/.</p>`;
      };
      fig.appendChild(img);
      cartaArea.appendChild(fig);
    }

    if (songArea && songPlayer) {
      if (songTitleEl) songTitleEl.textContent = tituloCancion;
      songArea.style.display = "block";
      songPlayer.innerHTML = `
        <div class="song-card">
          <img class="song-cover" src="${urlPortada}" alt="Portada">
          <div class="song-meta">
            <audio controls preload="metadata" src="${urlAudio}"></audio>
          </div>
        </div>
      `;

      const coverEl = songPlayer.querySelector(".song-cover");
      if (coverEl) {
        coverEl.addEventListener("error", () => coverEl.remove(), { once: true });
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

  const vistasIniciales = leerVistas();
  grid.innerHTML = "";

  DIAS.forEach((item, index) => {
    const vista = vistasIniciales.has(item.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-card";
    if (item.id === "25-dic") btn.classList.add("is-christmas");
    if (item.id === "31-dic" || item.id === "1-ene") btn.classList.add("is-newyear");
    if (vista) btn.classList.add("is-opened");
    btn.dataset.day = item.id;

    btn.innerHTML = `
      <span class="day-date">${item.etiqueta}</span>
      <span class="envelope"><span>♡</span></span>
      <span class="day-caption">${vista ? "Ya lo abriste · Visto" : item.titulo}</span>
    `;

    btn.addEventListener("click", () => abrirDia(item, index));
    grid.appendChild(btn);
  });

  actualizarBarraEstado(null);
})();
