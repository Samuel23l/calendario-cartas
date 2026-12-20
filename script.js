// Vista de prueba: true permite abrir todas las cartas.
// En false solo se abren las cartas según la fecha del dispositivo.
const PREVIEW_ALL = false;
const FIRST_DAY = new Date(2026, 11, 20);
const END_DAY = new Date(2027, 0, 1);

const letters = [
  {
    title: "Hoy es 20",
    style: "rose",
    mark: "♡",
    text: "",
    photo: "assets/carta-19.png",
    caption: "",
    photoStyle: "full",
    cleanImageOnly: true,
    cover: "assets/portada-19.jpg",
    songTitle: "Reflections — The Neighbourhood",
    audio: "assets/cancion-19.mp3",
    song: "",
    songUrl: ""
  },
  {title:"Un ratito de calma",style:"blue",mark:"✧",text:"Ojalá hoy tengas un día tranquilo, de esos que se sienten ligeros.\n\nTe dejo esta cartita para recordarte que también mereces pausas, cosas bonitas y motivos para sonreír.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Con mucho cariño",style:"traditional",mark:"❀",text:"No siempre es fácil encontrar las palabras exactas, pero sí quería tomarme un momento para decirte que te aprecio muchísimo.\n\nEspero que esta pequeña carta te acompañe un ratito.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Una página de nosotros",style:"scrap",mark:"♡",text:"Aquí irá tu carta del día 23.\n\nA veces un recuerdo no necesita demasiadas palabras; basta con volver a verlo y acordarse de lo bonito que fue.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Sin prisa",style:"minimal",mark:"—",text:"Solo quería decirte algo sencillo:\n\nMe alegra coincidir contigo.\n\nEso es todo, y también es bastante.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Feliz Navidad",style:"holiday",mark:"✦",text:"Aquí irá tu carta especial del 25 de diciembre.\n\nQue esta Navidad te traiga mucha paz, risas y momentos bonitos.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Pequeñas cosas",style:"rose",mark:"♡",text:"Me gustan las cosas sencillas: una conversación, una risa inesperada o un momento que después se vuelve recuerdo.\n\nEsta carta es para celebrar esas pequeñas cosas.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Un recuerdo para volver",style:"scrap",mark:"✧",text:"Aquí irá tu carta del día 27.\n\nNo hace falta llenar todo de adornos cuando el recuerdo ya tiene su propio encanto.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Lo que deseo para ti",style:"blue",mark:"☆",text:"Deseo que tengas motivos para ilusionarte, tranquilidad cuando la necesites y personas que te hagan sentir apreciada.\n\nQue te pasen cosas bonitas, hoy y siempre.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Un día especial",style:"rose",mark:"❀",text:"Hoy quería dejarte unas palabras más.\n\nGracias por los momentos, las conversaciones y esos detalles que quizá parecen pequeños, pero que pueden significar mucho.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Antes de cerrar el año",style:"traditional",mark:"♡",text:"Ya casi termina este pequeño recorrido de cartas.\n\nQuería que supieras que cada una fue pensada con cariño y que me alegra haber podido compartir estos días contigo.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Un deseo para ti",style:"lavender",mark:"✧",text:"Que nunca te falten razones para sonreír, proyectos que te emocionen y momentos que quieras recordar.\n\nTe deseo muchas cosas bonitas.",cover:"",songTitle:"",audio:"",song:"",songUrl:""},
  {title:"Un nuevo comienzo",style:"holiday",mark:"✦",text:"Llegó la última cartita.\n\nOjalá este nuevo año te traiga experiencias bonitas, nuevas oportunidades y muchos momentos felices.\n\nGracias por formar parte de estos recuerdos.\n\nFeliz Año Nuevo ♡",cover:"",songTitle:"",audio:"",song:"",songUrl:""}
];

const $ = id => document.getElementById(id);
const calendar = $("calendar");
const overlay = $("letterOverlay");
const letterWindow = $("letterWindow");
const opened = new Set();

function dayAt(index){const d=new Date(FIRST_DAY);d.setDate(d.getDate()+index);return d;}
function dateLabel(d){return d.toLocaleDateString("es-MX",{day:"numeric",month:"long",year:"numeric"});}
function isUnlocked(d){
  if(PREVIEW_ALL)return true;
  const today=new Date();today.setHours(23,59,59,999);
  return d<=today;
}

function updateDailyCounter(){
  const todayEl = $("todayDateText");
  const countEl = $("countdownText");
  if(!todayEl || !countEl)return;

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const firstStart = new Date(FIRST_DAY.getFullYear(), FIRST_DAY.getMonth(), FIRST_DAY.getDate());
  const endStart = new Date(END_DAY.getFullYear(), END_DAY.getMonth(), END_DAY.getDate());
  todayEl.textContent = now.toLocaleDateString("es-MX",{day:"numeric",month:"long",year:"numeric"});

  const msPerDay = 1000 * 60 * 60 * 24;
  let statusText = "";
  if(todayStart < firstStart){
    const diff = Math.ceil((firstStart - todayStart) / msPerDay);
    statusText = `Faltan ${diff} ${diff === 1 ? "día" : "días"} para el 20 de diciembre`;
  }else if(todayStart <= endStart){
    const dayNum = Math.floor((todayStart - firstStart) / msPerDay) + 1;
    const rem = Math.ceil((endStart - todayStart) / msPerDay);
    statusText = rem === 0
      ? `Carta ${dayNum} de ${letters.length} · ¡Último día (1 de enero)!`
      : `Carta ${dayNum} de ${letters.length} · Faltan ${rem} ${rem === 1 ? "día" : "días"} al 1 de enero`;
  }else{
    statusText = "Ciclo completado (20 dic — 1 ene)";
  }
  countEl.textContent = statusText;
}

function renderCalendar(){
  calendar.innerHTML="";
  letters.forEach((letter,index)=>{
    const date=dayAt(index), christmas=date.getMonth()===11&&date.getDate()===25;
    const newYear=date.getMonth()===0&&date.getDate()===1;
    const unlocked=isUnlocked(date);
    const card=document.createElement("button");
    card.type="button";card.className="day-card";
    if(opened.has(index))card.classList.add("is-opened");
    if(christmas)card.classList.add("is-christmas");
    if(newYear)card.classList.add("is-newyear");
    card.disabled=!unlocked;
    const icon=!unlocked?"·":christmas?"✦":newYear?"✧":opened.has(index)?"♥":"♡";
    const caption=!unlocked?"Aún no disponible":christmas?"Un día especial":newYear?"Feliz Año Nuevo":opened.has(index)?"Ya la abriste":"Una carta para ti";
    card.innerHTML=`<span class="day-date">${date.toLocaleDateString("es-MX",{day:"numeric",month:"short"})}</span><span class="envelope"><span>${icon}</span></span><span class="day-caption">${caption}</span>`;
    if(unlocked)card.addEventListener("click",()=>openLetter(index));
    calendar.appendChild(card);
  });
  $("progressText").textContent=`${opened.size} / ${letters.length}`;
  $("progressBar").style.width=`${opened.size/letters.length*100}%`;
}

function addPhoto(letter){
  const area=$("photoArea");
  area.innerHTML="";
  area.hidden=true;
  area.classList.remove("is-full");
  if(!letter.photo)return;
  area.hidden=false;
  const figure=document.createElement("figure");
  if(letter.photoStyle==="full"){
    area.classList.add("is-full");
    figure.className="photo-full";
  }else if(letter.photoStyle==="wide"){
    figure.className="photo-wide";
  }else{
    figure.className="photo-polaroid";
  }
  const img=document.createElement("img");
  img.src=letter.photo;
  img.alt=letter.title||"Carta";
  img.loading="lazy";
  figure.append(img);
  if(letter.caption){
    const cap=document.createElement("figcaption");
    cap.textContent=letter.caption;
    figure.append(cap);
  }
  area.appendChild(figure);
}

function addSong(letter){
  const player=$("songPlayer");
  player.innerHTML="";

  if(letter.audio){
    const card=document.createElement("div");
    card.className="song-card";

    if(letter.cover){
      const img=document.createElement("img");
      img.className="song-cover";
      img.src=letter.cover;
      img.alt=letter.songTitle||"Portada";
      card.appendChild(img);
    }

    const meta=document.createElement("div");
    meta.className="song-meta";

    const title=document.createElement("span");
    title.className="song-title";
    title.textContent=letter.songTitle||"una canción que suena en mi cabeza cuando me miras";
    meta.appendChild(title);

    const audio=document.createElement("audio");
    audio.controls=true;
    audio.preload="metadata";
    audio.src=letter.audio;
    meta.appendChild(audio);

    card.appendChild(meta);
    player.appendChild(card);
    return;
  }

  const p=document.createElement("p");
  p.textContent="una canción que suena en mi cabeza cuando me miras";
  player.appendChild(p);
}

function openLetter(index){
  const item=letters[index],date=dayAt(index);
  if(!isUnlocked(date))return;
  opened.add(index);
  letterWindow.className=`letter-window design-${item.style}${item.cleanImageOnly ? " is-clean-image" : ""}`;
  $("letterDate").textContent=dateLabel(date);
  $("letterNumber").textContent=`CARTA ${String(index+1).padStart(2,"0")} / ${letters.length}`;
  $("letterMark").textContent=item.mark;
  $("letterEyebrow").textContent=item.photo?"UNA CARTA ESPECIAL":"UNA CARTITA PARA TI";
  $("letterTitle").textContent=item.title;
  const bodyEl=$("letterBody");
  bodyEl.textContent=item.text||"";
  bodyEl.style.display=item.text?"block":"none";
  addPhoto(item);addSong(item);
  overlay.classList.add("is-visible");overlay.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  renderCalendar();
  $("closeLetter").focus();
}

function closeLetter(){
  const audio=$("songPlayer").querySelector("audio");
  if(audio){audio.pause();audio.currentTime=0;}
  overlay.classList.remove("is-visible");overlay.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
  $("songPlayer").innerHTML="";
}

$("closeLetter").addEventListener("click",closeLetter);
$("scrim").addEventListener("click",closeLetter);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&overlay.classList.contains("is-visible"))closeLetter();});
updateDailyCounter();
renderCalendar();
(() => {
  const STORAGE_KEY = "calendario_cartas_vistas_v1";

  const leerVistas = () => {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]").map(String));
    } catch {
      return new Set();
    }
  };

  const guardarVista = (id) => {
    if (!id) return;
    const vistas = leerVistas();
    vistas.add(String(id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...vistas]));
    pintarVistas();
  };

  const obtenerIdTarjeta = (card, idx) =>
    card.dataset.day || card.dataset.id || card.getAttribute("aria-label") || String(idx);

  const pintarVistas = () => {
    const vistas = leerVistas();
    const cards = [...document.querySelectorAll(".day-card")];
    cards.forEach((card, idx) => {
      const id = obtenerIdTarjeta(card, idx);
      card.classList.toggle("is-opened", vistas.has(id));
    });
  };

  document.addEventListener("click", (e) => {
    const card = e.target.closest(".day-card");
    if (!card || card.disabled) return;
    const cards = [...document.querySelectorAll(".day-card")];
    const idx = cards.indexOf(card);
    guardarVista(obtenerIdTarjeta(card, idx));
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", pintarVistas);
  } else {
    pintarVistas();
  }
})();
