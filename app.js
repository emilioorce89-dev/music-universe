const $ = (s) => document.querySelector(s);
const audio = $("#audio");
const state = {
  view: "home", tracks: [], queue: [], index: -1, shuffle: false, repeat: false,
  favorites: load("mu_favorites", []), playlists: load("mu_playlists", []),
  history: load("mu_history", []), theme: localStorage.getItem("mu_theme") || "light",
  jamendoId: localStorage.getItem("mu_jamendo_id") || "", onlineTracks: []
};
function load(k, fallback){try{return JSON.parse(localStorage.getItem(k)) ?? fallback}catch{return fallback}}
function save(){localStorage.setItem("mu_favorites",JSON.stringify(state.favorites));localStorage.setItem("mu_playlists",JSON.stringify(state.playlists));localStorage.setItem("mu_history",JSON.stringify(state.history))}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2600)}
function fmt(n){if(!Number.isFinite(n))return "0:00";return `${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,"0")}`}
function cover(t,cls="track-cover"){return `<div class="cover ${cls}">${t.image?`<img src="${esc(t.image)}" alt="">`:"♫"}</div>`}
function normalize(t){return {id:String(t.id||crypto.randomUUID()),title:t.title||"Sin título",artist:t.artist||"Artista desconocido",album:t.album||"",duration:Number(t.duration)||0,src:t.src,image:t.image||"",source:t.source||"local",license:t.license||""}}
function allLocal(){return state.tracks}
function isFav(t){return state.favorites.some(x=>x.id===t.id)}
function render(){
  document.body.classList.toggle("dark",state.theme==="dark");
  document.querySelectorAll(".nav-item[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===state.view));
  const v=$("#view");
  if(state.view==="home")v.innerHTML=homeView();
  else if(state.view==="search")v.innerHTML=searchView();
  else if(state.view==="library")v.innerHTML=libraryView();
  else if(state.view==="favorites")v.innerHTML=listView("Tus favoritos","Las canciones que guardaste.",state.favorites);
  else if(state.view==="history")v.innerHTML=listView("Escuchado recientemente","Tu actividad queda guardada en este dispositivo.",state.history);
  else if(state.view==="playlists")v.innerHTML=playlistsView();
  else if(state.view==="settings")v.innerHTML=settingsView();
  bindView();
}
function homeView(){return `<div class="hero"><div class="hero-content"><div class="eyebrow">TU ESPACIO MUSICAL</div><h1>Tu música.<br>Tu universo.</h1><p>Escuchá tu biblioteca, descubrí artistas independientes y organizá tus canciones en un solo lugar.</p><button class="primary-btn" id="importBtn">＋ Agregar música</button></div></div>
<div class="section-head"><div><h2>Accesos rápidos</h2><p>Todo lo que necesitás, a un toque.</p></div></div>
<div class="quick-grid">
<button class="quick-card" data-go="library"><span class="quick-icon">♫</span>Mi biblioteca</button>
<button class="quick-card" data-go="favorites"><span class="quick-icon">♡</span>Favoritos</button>
<button class="quick-card" data-go="playlists"><span class="quick-icon">☷</span>Mis playlists</button>
</div>
<div class="section-head"><div><h2>Tu música reciente</h2><p>Continuá donde lo dejaste.</p></div><button class="text-btn" data-go="history">Ver todo</button></div>
${state.history.length?trackList(state.history.slice(0,5)):`<div class="empty-state"><div class="big">♫</div><h3>Tu historia empieza acá</h3><p>Reproducí una canción de tu biblioteca o descubrí música online para verla en esta sección.</p><button class="secondary-btn" id="importBtn2">＋ Importar canciones</button></div>`}
<div class="section-head"><div><h2>Descubrí música</h2><p>Explorá el catálogo independiente de Jamendo.</p></div><button class="text-btn" data-go="search">Explorar</button></div>
<div class="settings-card"><h3>Catálogo Jamendo</h3><p>Conectá tu identificador gratuito de desarrollador para buscar y reproducir música publicada en Jamendo.</p><button class="secondary-btn" data-go="settings">Configurar fuente online</button></div>`}
function searchView(){return `<div class="eyebrow">EXPLORAR</div><h1 class="page-title">Buscar música</h1><p class="page-subtitle">Buscá en tu biblioteca o en el catálogo independiente online.</p>
<div class="search-box"><span>⌕</span><input id="searchInput" placeholder="¿Qué querés escuchar?" autocomplete="off"><button class="text-btn" id="searchBtn">Buscar</button></div>
<div class="tabs"><button class="chip active" data-search-source="all">Todo</button><button class="chip" data-search-source="local">Mi biblioteca</button><button class="chip" data-search-source="online">Jamendo</button><button class="chip" data-search-source="trending">Tendencias</button></div>
<div id="searchResults"><div class="empty-state"><div class="big">⌕</div><h3>Encontrá tu próxima canción</h3><p>Escribí un título, artista o género. Para resultados online necesitás configurar tu Client ID de Jamendo.</p></div></div>`}
function libraryView(){return `<div class="eyebrow">COLECCIÓN PERSONAL</div><h1 class="page-title">Tu biblioteca</h1><p class="page-subtitle">Tus archivos musicales, organizados en este dispositivo.</p><div class="section-head"><div><h2>${state.tracks.length} canciones locales</h2></div><button class="primary-btn" id="importBtn">＋ Importar música</button></div>${state.tracks.length?trackList(state.tracks):`<div class="empty-state"><div class="big">▤</div><h3>Tu biblioteca está vacía</h3><p>Importá archivos de audio desde tu celular o computadora. Los archivos se reproducen desde tu dispositivo.</p><button class="primary-btn" id="importBtn2">Elegir archivos</button></div>`}`}
function listView(title,sub,items){return `<div class="eyebrow">TU COLECCIÓN</div><h1 class="page-title">${title}</h1><p class="page-subtitle">${sub}</p><div class="section-head"><div><h2>${items.length} canciones</h2></div></div>${items.length?trackList(items):`<div class="empty-state"><div class="big">♫</div><h3>Todavía no hay canciones</h3><p>Cuando agregues favoritos o reproduzcas música, aparecerá acá.</p><button class="secondary-btn" data-go="search">Explorar música</button></div>`}`}
function playlistsView(){return `<div class="eyebrow">ORGANIZÁ TU MÚSICA</div><h1 class="page-title">Playlists</h1><p class="page-subtitle">Creá listas para cada momento.</p><div class="section-head"><div><h2>${state.playlists.length} listas</h2></div><button class="primary-btn" id="newPlaylist">＋ Nueva playlist</button></div>${state.playlists.length?`<div class="card-grid">${state.playlists.map(p=>`<article class="music-card"><div class="cover">☷</div><strong>${esc(p.name)}</strong><span>${p.tracks.length} canciones</span><button class="card-play" data-playlist="${esc(p.id)}">Abrir lista</button></article>`).join("")}</div><div id="playlistDetail"></div>`:`<div class="empty-state"><div class="big">☷</div><h3>Creá tu primera playlist</h3><p>Organizá tus canciones favoritas en listas personalizadas.</p><button class="primary-btn" id="newPlaylist2">＋ Crear playlist</button></div>`}`}
function settingsView(){return `<div class="eyebrow">PERSONALIZACIÓN</div><h1 class="page-title">Configuración</h1><p class="page-subtitle">Administrá tus fuentes y tus datos.</p>
<div class="settings-card"><h3>Conectar Jamendo</h3><p>La API de Jamendo permite consultar su catálogo de música independiente. Creá una aplicación en su portal de desarrolladores y pegá tu Client ID acá. Para pruebas, la documentación publica un ID de test limitado.</p><div class="field"><input id="jamendoId" placeholder="Tu Client ID de Jamendo" value="${esc(state.jamendoId)}"><button class="primary-btn" id="saveJamendo">Guardar</button></div><p><a href="https://developer.jamendo.com/v3.0" target="_blank" rel="noopener">Portal oficial de desarrolladores ↗</a></p></div>
<div class="notice">La música de Jamendo es un catálogo independiente, no el catálogo completo de las discográficas comerciales. Cada pista conserva su información de licencia. Las canciones locales no se suben a ningún servidor.</div>
<div class="settings-card"><h3>Datos y privacidad</h3><p>Favoritos, playlists e historial se guardan localmente en este navegador. Exportá una copia de tus listas para conservarlas.</p><button class="secondary-btn" id="exportData">Exportar biblioteca</button> <button class="secondary-btn" id="clearHistory">Borrar historial</button></div>
<div class="settings-card"><h3>Instalar Music Universe</h3><p>En Android, abrí el menú del navegador y elegí “Instalar aplicación” o “Agregar a pantalla principal”. En Windows, usá el ícono de instalación de la barra de direcciones de Chrome o Edge.</p></div>
<div class="settings-card"><h3>Acerca de</h3><p>Music Universe 1.0 · PWA · Gratuita y sin cuenta obligatoria.</p></div>`}
function trackList(items){return `<div class="track-list">${items.map((t,i)=>`<div class="track-row ${current()?.id===t.id?"playing":""}"><button class="round-action play-track" data-id="${esc(t.id)}" title="Reproducir">${current()?.id===t.id&& !audio.paused?"Ⅱ":"▶"}</button>${cover(t)}<div class="track-info"><strong>${esc(t.title)}</strong><span>${esc(t.artist)}${t.source==="jamendo"?" · Jamendo":""}</span></div><span class="track-duration">${fmt(t.duration)}</span><div class="row-actions"><button class="round-action fav-track" data-id="${esc(t.id)}" title="Favorito">${isFav(t)?"♥":"♡"}</button><button class="round-action add-queue" data-id="${esc(t.id)}" title="Agregar a cola">＋</button></div></div>`).join("")}</div>`}
function current(){return state.queue[state.index]||null}
function bindView(){
  $("#importBtn")?.addEventListener("click",()=>$("#filePicker").click());
  $("#importBtn2")?.addEventListener("click",()=>$("#filePicker").click());
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
  document.querySelectorAll(".play-track").forEach(b=>b.addEventListener("click",()=>playById(b.dataset.id)));
  document.querySelectorAll(".fav-track").forEach(b=>b.addEventListener("click",()=>toggleFav(b.dataset.id)));
  document.querySelectorAll(".add-queue").forEach(b=>b.addEventListener("click",()=>{const t=findTrack(b.dataset.id);if(t){state.queue.push(t);toast("Agregada a la cola")}}));
  $("#newPlaylist")?.addEventListener("click",newPlaylist);$("#newPlaylist2")?.addEventListener("click",newPlaylist);
  document.querySelectorAll("[data-playlist]").forEach(b=>b.addEventListener("click",()=>showPlaylist(b.dataset.playlist)));
  $("#saveJamendo")?.addEventListener("click",()=>{state.jamendoId=$("#jamendoId").value.trim();localStorage.setItem("mu_jamendo_id",state.jamendoId);toast("Configuración guardada");});
  $("#searchBtn")?.addEventListener("click",doSearch);
  $("#searchInput")?.addEventListener("keydown",e=>{if(e.key==="Enter")doSearch()});
  document.querySelectorAll("[data-search-source]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-search-source]").forEach(x=>x.classList.toggle("active",x===b));doSearch(b.dataset.searchSource)}));
  $("#exportData")?.addEventListener("click",exportData);
  $("#clearHistory")?.addEventListener("click",()=>{state.history=[];save();render();toast("Historial borrado")});
}
function go(view){state.view=view;render();window.scrollTo({top:0,behavior:"smooth"})}
function findTrack(id){return [...state.tracks,...state.onlineTracks,...state.favorites,...state.history].find(t=>t.id===id)}
function playById(id){const t=findTrack(id);if(!t)return;const list=state.view==="library"?state.tracks:state.view==="favorites"?state.favorites:state.view==="history"?state.history:state.view==="search"?[...state.tracks,...state.onlineTracks]:state.tracks;state.queue=list.length?list.slice():[t];let idx=state.queue.findIndex(x=>x.id===id);if(idx<0){state.queue.unshift(t);idx=0}state.index=idx;startCurrent()}
function startCurrent(){const t=current();if(!t)return;audio.src=t.src;audio.play().then(()=>{updatePlayer();state.history=[t,...state.history.filter(x=>x.id!==t.id)].slice(0,100);save();renderIfList()}).catch(()=>toast("No se pudo reproducir esta fuente. Revisá la conexión o el formato."));updatePlayer()}
function renderIfList(){if(["history","favorites","library"].includes(state.view))render()}
function updatePlayer(){const t=current();$("#playerTitle").textContent=t?.title||"Elegí una canción";$("#playerArtist").textContent=t?.artist||"Tu música te espera";$("#playerCover").innerHTML=t?.image?`<img src="${esc(t.image)}" alt="">`:"♫";$("#playBtn").textContent=audio.paused?"▶":"Ⅱ";$("#playerLike").textContent=t&&isFav(t)?"♥":"♡";$("#currentTime").textContent=fmt(audio.currentTime);$("#duration").textContent=fmt(audio.duration||t?.duration||0);$("#seekBar").value=audio.duration?audio.currentTime/audio.duration*100:0;$("#shuffleBtn").classList.toggle("active",state.shuffle);$("#repeatBtn").classList.toggle("active",state.repeat)}
function toggleFav(id){const t=findTrack(id);if(!t)return;if(isFav(t))state.favorites=state.favorites.filter(x=>x.id!==id);else state.favorites.unshift(t);save();render();updatePlayer()}
function next(){if(!state.queue.length)return;if(state.shuffle&&state.queue.length>1){let n;do{n=Math.floor(Math.random()*state.queue.length)}while(n===state.index);state.index=n}else state.index=(state.index+1)%state.queue.length;startCurrent()}
function newPlaylist(){const name=prompt("Nombre de la playlist:");if(!name?.trim())return;state.playlists.push({id:crypto.randomUUID(),name:name.trim(),tracks:[]});save();render()}
function showPlaylist(id){const p=state.playlists.find(x=>x.id===id);if(!p)return;const el=$("#playlistDetail");el.innerHTML=`<div class="section-head"><div><h2>${esc(p.name)}</h2><p>${p.tracks.length} canciones</p></div><button class="text-btn" id="addToPlaylist">＋ Agregar canciones</button></div>${p.tracks.length?trackList(p.tracks):`<div class="empty-state"><p>Esta lista todavía no tiene canciones.</p></div>`}<button class="text-btn" id="deletePlaylist">Eliminar playlist</button>`;el.querySelectorAll(".play-track").forEach(b=>b.addEventListener("click",()=>{state.queue=p.tracks;state.index=p.tracks.findIndex(t=>t.id===b.dataset.id);startCurrent()}));$("#addToPlaylist").onclick=()=>{const choices=state.tracks.filter(t=>!p.tracks.some(x=>x.id===t.id));if(!choices.length){toast("No hay canciones locales nuevas para agregar");return}const name=prompt("Escribí el nombre exacto de una canción local:\n"+choices.map(t=>t.title).join("\n"));const t=choices.find(x=>x.title.toLowerCase()===name?.toLowerCase());if(t){p.tracks.push(t);save();showPlaylist(id)}else toast("No se encontró esa canción")};$("#deletePlaylist").onclick=()=>{if(confirm("¿Eliminar esta playlist?")){state.playlists=state.playlists.filter(x=>x.id!==id);save();render()}}}
async function doSearch(source="all"){const q=$("#searchInput")?.value.trim()||"";const out=$("#searchResults");if(!out)return;source=source||"all";
 if(source==="local"||source==="all"){const local=state.tracks.filter(t=>(t.title+" "+t.artist+" "+t.album).toLowerCase().includes(q.toLowerCase()));out.innerHTML=local.length?`<div class="section-head"><div><h2>Tu biblioteca</h2></div></div>${trackList(local)}`:"";}
 if(source==="local")return;
 if(source==="all"&&!q)return;
 if(source==="trending"){await jamendoFetch("",true,out);return}
 if(source==="online"||source==="all"){if(!q){out.innerHTML+=`<div class="empty-state"><p>Escribí algo para buscar en Jamendo.</p></div>`;return}await jamendoFetch(q,false,out,source==="all")}
}
async function jamendoFetch(query,trending,out,append=false){if(!state.jamendoId){out.innerHTML=(append?out.innerHTML:"")+`<div class="empty-state"><h3>Conectá Jamendo</h3><p>Necesitás un Client ID gratuito para consultar el catálogo.</p><button class="secondary-btn" data-go="settings">Configurar ahora</button></div>`;out.querySelector("[data-go=settings]")?.addEventListener("click",()=>go("settings"));return}
 out.innerHTML=(append?out.innerHTML:"")+`<p class="page-subtitle">Buscando en el catálogo de Jamendo…</p>`;
 try{const endpoint=trending?"charts/track/":"tracks/";const url=new URL("https://api.jamendo.com/v3.0/"+endpoint);url.search=new URLSearchParams({client_id:state.jamendoId,format:"json",limit:"30",audioformat:"mp32",...(trending?{}:{search:query}),include:"licenses"}).toString();const res=await fetch(url);if(!res.ok)throw Error("HTTP "+res.status);const data=await res.json();const tracks=(data.results||[]).filter(x=>x.audio).map(x=>normalize({id:"jamendo-"+x.id,title:x.name,artist:x.artist_name,album:x.album_name,duration:x.duration,src:x.audio,image:x.album_image||x.image,source:"jamendo",license:x.license_ccurl}));state.onlineTracks=tracks;out.innerHTML=(append?out.innerHTML:"")+`<div class="section-head"><div><h2>${trending?"Tendencias Jamendo":"Resultados online"}</h2><p>${tracks.length} pistas reproducibles encontradas</p></div></div>${tracks.length?trackList(tracks):`<div class="empty-state"><h3>No encontramos pistas reproducibles</h3><p>Probá otra búsqueda.</p></div>`}<p class="page-subtitle">Fuente: Jamendo. Revisá la licencia de cada pista antes de reutilizarla.</p>`;out.querySelectorAll(".play-track").forEach(b=>b.addEventListener("click",()=>{state.queue=tracks;state.index=tracks.findIndex(t=>t.id===b.dataset.id);startCurrent()}));out.querySelectorAll(".fav-track").forEach(b=>b.addEventListener("click",()=>toggleFav(b.dataset.id)));out.querySelectorAll(".add-queue").forEach(b=>b.addEventListener("click",()=>{const t=findTrack(b.dataset.id);if(t)state.queue.push(t)}));}
 catch(e){out.innerHTML=(append?out.innerHTML:"")+`<div class="notice">No se pudo conectar con Jamendo: ${esc(e.message)}. Revisá tu Client ID y la conexión.</div>`}}
function exportData(){const data={favorites:state.favorites,playlists:state.playlists,history:state.history};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="music-universe-biblioteca.json";a.click();URL.revokeObjectURL(a.href)}
$("#filePicker").addEventListener("change",e=>{const files=[...e.target.files];let added=0;for(const f of files){if(!f.type.startsWith("audio/")&&!/\.(mp3|m4a|aac|ogg|wav|flac|opus)$/i.test(f.name))continue;const url=URL.createObjectURL(f);const title=f.name.replace(/\.[^.]+$/,"");const t=normalize({id:crypto.randomUUID(),title,artist:"Archivo local",duration:0,src:url,source:"local"});state.tracks.push(t);added++}render();toast(added?`${added} archivo(s) agregados. Mantené esta pestaña abierta para reproducirlos.`:"No se seleccionaron archivos de audio");e.target.value=""});
$("#playBtn").addEventListener("click",()=>{if(!current()){if(state.tracks.length){state.queue=state.tracks;state.index=0;startCurrent()}else{$("#filePicker").click()}return}if(audio.paused)audio.play().catch(()=>{});else audio.pause();updatePlayer()});
$("#nextBtn").addEventListener("click",next);$("#prevBtn").addEventListener("click",()=>{if(audio.currentTime>3){audio.currentTime=0}else{state.index=(state.index-1+state.queue.length)%state.queue.length;startCurrent()}});
$("#shuffleBtn").addEventListener("click",()=>{state.shuffle=!state.shuffle;updatePlayer()});$("#repeatBtn").addEventListener("click",()=>{state.repeat=!state.repeat;audio.loop=state.repeat;updatePlayer()});
$("#seekBar").addEventListener("input",e=>{if(audio.duration)audio.currentTime=audio.duration*Number(e.target.value)/100});
$("#volumeBar").addEventListener("input",e=>audio.volume=Number(e.target.value));
$("#playerLike").addEventListener("click",()=>{const t=current();if(t)toggleFav(t.id)});
$("#queueBtn").addEventListener("click",()=>toast(state.queue.length?`Cola: ${state.queue.length} canciones`:"La cola está vacía"));
$("#themeToggle").addEventListener("click",()=>{state.theme=state.theme==="dark"?"light":"dark";localStorage.setItem("mu_theme",state.theme);render()});
audio.addEventListener("timeupdate",updatePlayer);audio.addEventListener("loadedmetadata",updatePlayer);audio.addEventListener("play",updatePlayer);audio.addEventListener("pause",updatePlayer);audio.addEventListener("ended",()=>{if(!state.repeat)next()});
document.querySelectorAll(".nav-item[data-view]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
audio.volume=.85;render();updatePlayer();
