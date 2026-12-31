(() => {
  const BLOQUEAR_POR_FECHA = true;

  const DIAS = [
    { id: "20-dic", dia: 20, mes: 11, etiqueta: "20 dic", titulo: "Una carta para ti" },
    { id: "21-dic", dia: 21, mes: 11, etiqueta: "21 dic", titulo: "Una carta para ti" },
    { id: "22-dic", dia: 22, mes: 11, etiqueta: "22 dic", titulo: "Una carta para ti" },
    { id: "23-dic", dia: 23, mes: 11, etiqueta: "23 dic", titulo: "Una carta para ti" },
    { id: "24-dic", dia: 24, mes: 11, etiqueta: "24 dic", titulo: "Una carta para ti" },
    { id: "25-dic", dia: 25, mes: 11, etiqueta: "25 dic", titulo: "Feliz Navidad" },
    { id: "26-dic", dia: 26, mes: 11, etiqueta: "26 dic", titulo: "Una carta para ti" },
    { id: "27-dic", dia: 27, mes: 11, etiqueta: "27 dic", titulo: "Una carta para ti" },
    { id: "28-dic", dia: 28, mes: 11, etiqueta: "28 dic", titulo: "Una carta para ti" },
    { id: "29-dic", dia: 29, mes: 11, etiqueta: "29 dic", titulo: "Una carta para ti" },
    { id: "30-dic", dia: 30, mes: 11, etiqueta: "30 dic", titulo: "Una carta para ti" },
    { id: "31-dic", dia: 31, mes: 11, etiqueta: "31 dic", titulo: "Una carta para ti" },
    { id: "1-ene",  dia: 1,  mes: 0,  etiqueta: "1 ene",  titulo: "Una carta para ti" }
  ];

 // Títulos de canciones (dentro de la tarjeta del reproductor)
  const TITULOS_CANCIONES = {
    "20-dic": "Reflections — The Neighbourhood",
    "21-dic": "Hasta la Raiz — Natalia Lafourcade",
    "22-dic": "Sparks — Coldplay",
    "23-dic": "Loco – León Larregui",
    "24-dic": "K – Eslabon Armado",
    "25-dic": "Apocalypse - Cigarettes After Sex",
    "26-dic": "SIEMPRE SIEMPRE – Eslabon Armado",
    "27-dic": "Luna — Zoé",
    "28-dic": "Those Eyes — New West",
    "29-dic": "golden hour — JVKE",
    "30-dic": "Lovebomb — The Neighbourhood",
    "31-dic": "Dandelions — Ruth B.",
    "1-ene":  "Yellow — Coldplay"
  };

  // Frases junto a la nota ♫ (independientes del título de la canción)
  const FRASES_CANCIONES = {
    "20-dic": "una canción que suena en mi cabeza cuando me miras✦",
    "21-dic": "estoy tan aferrado a ti como dice esta cancion♡",
    "22-dic": "una canción tranquila para decirte lo mucho que te quiero",
    "23-dic": "porque estoy loco por ti♡ ",
    "24-dic": "para que nunca dudes que te amo solo a ti",
    "25-dic": "mi paz en este mundo eres tu Feliz navidad",
    "26-dic": "Esta cancion dice todo lo que siento por ti♡",
    "27-dic": "tu eres la que alumbra mis noches♡",
    "28-dic": "Me enamoro de ti hasta en los detalles mas pequeños",
    "29-dic": "A tu lado un atardecer es apagado",
    "30-dic": "Si amor es lo que siento no quiero que pare♡ ",
    "31-dic": "tengo miles de deseos contigo y espero se cumplan",
    "1-ene":  "brillas mas que las estrellas, espero seguir a tu lado"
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

  const grid = document.getElementById("calendar") || document.querySelector(".calendar-grid");
  if (!grid) return;

  const overlay = document.getElementById("letterOverlay") || document.querySelector(".overlay");
  const letterWindow = document.getElementById("letterWindow") || document.querySelector(".letter-window");
  const closeBtn = document.getElementById("closeLetter") || document.querySelector(".close-letter");
  const scrimBtn = document.getElementById("scrim") || document.querySelector(".overlay-scrim");
  const photoArea = document.getElementById("photoArea") || document.querySelector(".photo-area");
  const songPlayer = document.getElementById("songPlayer") || document.querySelector(".song-player");
  const songLabelText = document.querySelector(".song-area .song-label span:last-child");
  const todayDateText = document.getElementById("todayDateText");
  const countdownText = document.getElementById("countdownText");
  const progressText = document.getElementById("progressText");
  const progressBar = document.getElementById("progressBar");
  const letterDate = document.getElementById("letterDate");
  const letterNumber = document.getElementById("letterNumber");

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

  const obtenerHoySinHora = () => {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  };

  const obtenerCicloInicio = (hoySinHora) => {
    const anio = hoySinHora.getFullYear();
    return hoySinHora.getMonth() === 0 ? anio - 1 : anio;
  };

  const fechaDesbloqueoItem = (item, hoySinHora) => {
    const anioBase = obtenerCicloInicio(hoySinHora);
    const anioItem = item.mes === 0 ? anioBase + 1 : anioBase;
    return new Date(anioItem, item.mes, item.dia);
  };

  const estaDesbloqueado = (item) => {
    if (!BLOQUEAR_POR_FECHA) return true;
    const hoy = obtenerHoySinHora();
    return hoy >= fechaDesbloqueoItem(item, hoy);
  };

  const formatearHoy = () => {
    const hoy = new Date();
    return hoy.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const diasFaltantesAl1Enero = () => {
    const hoy = obtenerHoySinHora();
    const meta = new Date(hoy.getMonth() === 11 ? hoy.getFullYear() + 1 : hoy.getFullYear(), 0, 1);
    return Math.max(0, Math.ceil((meta - hoy) / 86400000));
  };

  const indiceHoy = () => {
    const hoy = obtenerHoySinHora();
    let idx = -1;
    DIAS.forEach((item, i) => {
      if (hoy >= fechaDesbloqueoItem(item, hoy)) idx = i;
    });
    return idx;
  };

  const actualizarContador = (indiceActual = null) => {
    const vistas = leerVistas();
    const abiertas = Math.min(vistas.size, TOTAL);
    const faltanCartas = Math.max(0, TOTAL - abiertas);
    const diasRestantes = diasFaltantesAl1Enero();
    const idxHoy = indiceHoy();
    const cartaActual =
      indiceActual !== null
        ? indiceActual + 1
        : idxHoy >= 0
          ? idxHoy + 1
          : 1;

    if (todayDateText) todayDateText.textContent = formatearHoy();
    if (countdownText) {
      countdownText.textContent =
        `Carta ${cartaActual} de ${TOTAL} · Faltan ${faltanCartas} ${faltanCartas === 1 ? "carta" : "cartas"} · ${diasRestantes} ${diasRestantes === 1 ? "día" : "días"} al 1 de enero`;
    }
    if (progressText) progressText.textContent = `${abiertas} / ${TOTAL}`;
    if (progressBar) progressBar.style.width = `${Math.round((abiertas / TOTAL) * 100)}%`;
  };

  const detenerAudio = () => {
    if (!overlay) return;
    overlay.querySelectorAll("audio").forEach((a) => {
      a.pause();
      a.removeAttribute("src");
      a.load();
    });
  };

  const cerrarModal = () => {
    detenerAudio();
    if (overlay) {
      overlay.classList.remove("is-visible");
      overlay.setAttribute("aria-hidden", "true");
    }
    actualizarContador(null);
  };

  scrimBtn?.addEventListener("click", cerrarModal);
  closeBtn?.addEventListener("click", cerrarModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarModal();
  });

  const precargarSiguiente = (index) => {
    const siguiente = DIAS[index + 1];
    if (!siguiente || !estaDesbloqueado(siguiente)) return;
    const nextCustom = NOMBRES_ESPECIALES[siguiente.id] || {};
    const preload = new Image();
    preload.decoding = "async";
    preload.src = `${CARPETA}/${nextCustom.carta || `carta-${siguiente.dia}.jpg`}`;
  };

  const abrirDia = (item, index) => {
    if (!estaDesbloqueado(item)) return;

    const vistas = leerVistas();
    vistas.add(item.id);
    guardarVistas(vistas);

    const card = grid.querySelector(`[data-day="${item.id}"]`);
    if (card) card.classList.add("is-opened");

    actualizarContador(index);
    detenerAudio();

    if (letterWindow) letterWindow.classList.add("is-clean-image");
    if (letterDate) letterDate.textContent = item.etiqueta.toUpperCase();
    if (letterNumber) letterNumber.textContent = `CARTA ${index + 1} / ${TOTAL}`;

    if (overlay) {
      overlay.classList.add("is-visible");
      overlay.setAttribute("aria-hidden", "false");
    }

    const custom = NOMBRES_ESPECIALES[item.id] || {};
    const urlCarta = `${CARPETA}/${custom.carta || `carta-${item.dia}.jpg`}`;
    const urlAudio = `${CARPETA}/${custom.cancion || `cancion-${item.dia}.mp3`}`;
    const urlPortada = `${CARPETA}/${custom.portada || `portada-${item.dia}.jpg`}`;
    const tituloCancion =
      (TITULOS_CANCIONES[item.id] || "").trim() ||
      `Canción · ${item.etiqueta}`;
    const fraseCancion =
      (FRASES_CANCIONES[item.id] || "").trim() ||
      "una canción que suena en mi cabeza cuando me miras";

    if (photoArea) {
      photoArea.hidden = false;
      photoArea.classList.add("is-full");
      photoArea.innerHTML = "";

      const fig = document.createElement("figure");
      fig.className = "photo-full";
      const img = document.createElement("img");
      img.src = urlCarta;
      img.alt = `Carta ${item.etiqueta}`;
      img.decoding = "async";
      img.fetchPriority = "high";
      img.onerror = () => {
        photoArea.innerHTML = `<p style="text-align:center;color:#9a858a;padding:24px 12px;">No se encontró <strong>${urlCarta}</strong> en ${CARPETA}/.</p>`;
      };
      fig.appendChild(img);
      photoArea.appendChild(fig);
    }

    precargarSiguiente(index);

    if (songLabelText) songLabelText.textContent = fraseCancion;
    if (songPlayer) {
      const songArea = songPlayer.closest(".song-area");
      if (songArea) songArea.style.display = "block";

      songPlayer.innerHTML = `
        <div class="song-card">
          <img class="song-cover" src="${urlPortada}" alt="Portada">
          <div class="song-meta">
            <div class="song-title">${tituloCancion}</div>
            <audio controls preload="metadata" src="${urlAudio}"></audio>
          </div>
        </div>
      `;

      const coverEl = songPlayer.querySelector(".song-cover");
      if (coverEl) {
        coverEl.addEventListener("error", () => coverEl.remove(), { once: true });
      }

      const audioEl = songPlayer.querySelector("audio");
      audioEl?.addEventListener(
        "error",
        () => {
          if (songArea) songArea.style.display = "none";
          songPlayer.innerHTML = `<p>La canción de este día aparecerá aquí.</p>`;
        },
        { once: true }
      );
    }
  };

  const renderCalendario = () => {
    const vistasIniciales = leerVistas();
    grid.innerHTML = "";

    DIAS.forEach((item, index) => {
      const desbloqueado = estaDesbloqueado(item);
      const vista = vistasIniciales.has(item.id);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day-card";
      if (item.id === "25-dic") btn.classList.add("is-christmas");
      if (item.id === "31-dic") btn.classList.add("is-newyear-eve");
      if (item.id === "1-ene") btn.classList.add("is-newyear-day");
      if (vista && desbloqueado) btn.classList.add("is-opened");
      if (!desbloqueado) {
        btn.classList.add("is-locked");
        btn.disabled = true;
        btn.setAttribute("aria-disabled", "true");
        btn.title = `Disponible el ${item.etiqueta}`;
      }
      btn.dataset.day = item.id;

      const textoInferior = desbloqueado
        ? item.titulo
        : `Abre el ${item.etiqueta}`;

      const iconoSobre =
        item.id === "25-dic"
          ? (desbloqueado ? "🎄" : "🎁")
          : item.id === "31-dic"
            ? (desbloqueado ? "✨" : "·")
            : item.id === "1-ene"
              ? (desbloqueado ? "🥂" : "·")
              : (desbloqueado ? "♡" : "·");

      btn.innerHTML = `
        <span class="day-date">${item.etiqueta}</span>
        <span class="envelope"><span>${iconoSobre}</span></span>
        <span class="day-caption">${textoInferior}</span>
      `;

      btn.addEventListener("click", () => abrirDia(item, index));
      grid.appendChild(btn);
    });
  };

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      renderCalendario();
      actualizarContador(null);
    }
  });

  renderCalendario();
  actualizarContador(null);
})();
