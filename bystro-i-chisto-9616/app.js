/* Mary Poppins 26llc: клиентская часть. Данные и фото живут на сервере (Netlify Functions + Blobs). */
const API = "/.netlify/functions/";
const SHOW_ADMIN_BUTTON = false;   // true: кнопка «Панель управления» видна всем посетителям; false: вход только по адресу /admin
const TOKEN_KEY = "marypoppins_admin_token";
function getToken(){
  try{ const t = JSON.parse(sessionStorage.getItem(TOKEN_KEY) || "null"); if(t && t.token && t.exp > Date.now()) return t.token; sessionStorage.removeItem(TOKEN_KEY); }catch(e){}
  return "";
}
function setToken(t){ try{ if(t) sessionStorage.setItem(TOKEN_KEY, JSON.stringify(t)); else sessionStorage.removeItem(TOKEN_KEY); }catch(e){} }
const imgUrl = id => String(id);
async function loadState(){ return {data: window.__SITE__, etag: ""}; }
(async function main(){
let S, ETAG = "";
try{ const r0 = await loadState(); S = r0.data; ETAG = r0.etag; }
catch(e){
  document.getElementById("app").innerHTML = '<div class="boot" role="alert"><div>Не удалось загрузить сайт. Проверьте интернет и попробуйте ещё раз.</div><button class="btn acc" onclick="location.reload()">Обновить страницу</button></div>';
  return;
}
const $ = id => document.getElementById(id);
const esc = s => String(s==null?"":s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const rub = n => (Math.round(n/10)*10).toLocaleString("ru-RU") + " ₽";
const num = n => Number(n).toLocaleString("ru-RU");
const pl = (n,a,b,c) => { n = Math.abs(n)%100; const m = n%10; return (n>10&&n<20)?c:(m===1)?a:(m>=2&&m<=4)?b:c; };
const telHref = t => "tel:" + String(t).replace(/[^+\d]/g,"");
const CATS = Array.isArray(S.cats) ? S.cats : [];
const U = {
  m2:{q:"Площадь, м²",per:"м²",w:()=>"м²"},
  win:{q:"Количество окон",per:"окно",w:n=>pl(n,"окно","окна","окон")},
  pc:{q:"Количество предметов",per:"шт.",w:()=>"шт."},
  trip:{q:"Количество рейсов",per:"рейс",w:n=>pl(n,"рейс","рейса","рейсов")},
  fl:{q:"Количество квартир",per:"квартира",w:n=>pl(n,"квартира","квартиры","квартир")},
  ord:{q:"Количество заказов",per:"заказ",w:n=>pl(n,"заказ","заказа","заказов")},
  seat:{q:"Количество посадочных мест",per:"посадочное место",w:n=>pl(n,"посадочное место","посадочных места","посадочных мест")},
  room:{q:"Количество помещений",per:"помещение",w:n=>pl(n,"помещение","помещения","помещений")},
  half:{q:"Количество по 30 минут",per:"30 мин",w:()=>"× 30 мин"},
  hr:{q:"Количество часов",per:"час",w:n=>pl(n,"час","часа","часов")}
};
const UN = {m2:"м²",win:"Окно",pc:"Штука",trip:"Рейс",fl:"Квартира",ord:"Заказ",seat:"Посадочное место"};
const LOGO = S.logo ? '<img src="' + esc(S.logo) + '" alt="" width="46" height="46">' : '<b class="lgl">' + esc(String(S.company||"").trim().charAt(0)) + '</b>';

/* ---------- иконки ---------- */
const IC = {
 pin:'<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 msg:'<path d="M4 5h16v11H9l-5 4z"/>',
 phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
 area:'<path d="M3 3h18v18H3z"/><path d="M3 9h18M9 3v18"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
 tools:'<path d="M14 6l4 4M4 20l9-9M15 3l6 6-3 3-6-6z"/><path d="M4 20l3-1-2-2z"/>',
 leaf:'<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/>',
 wallet:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
 chev:'<path d="M6 9l6 6 6-6"/>',
 left:'<path d="M15 5l-7 7 7 7"/>', right:'<path d="M9 5l7 7-7 7"/>'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const CI = {
 home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 biz:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>',
 chem:'<path d="M4 12V9a2 2 0 012-2h12a2 2 0 012 2v3"/><path d="M2 13a2 2 0 014 0v2h12v-2a2 2 0 014 0v5H2z"/><path d="M5 18v2M19 18v2"/>',
 high:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 3v18M4 12h16"/><path d="M7 6l2 2M15 14l2 2"/>',
 yard:'<path d="M12 3l5 7h-3l4 6H6l4-6H7z"/><path d="M12 16v5"/>'
};
const catIcon = c => catIcon0(String(c).replace(/\d+$/,""));
const catIcon0 = c => `<svg class="ci ci-${CI[c]?c:"home"}" viewBox="0 0 24 24" aria-hidden="true">${CI[c]||CI.home}</svg><span class="spk" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i></span>`;
const QUOTE = cls => `<svg class="q ${cls}" viewBox="0 0 48 48" aria-hidden="true"><path d="M10 34c-3-3-4-7-4-11 0-8 5-14 13-16l2 4c-5 2-7 5-7 9h7v14H10zm22 0c-3-3-4-7-4-11 0-8 5-14 13-16l2 4c-5 2-7 5-7 9h7v14H32z"/></svg>`;

/* ---------- часы работы: «Пн — Вс 08:00–20:00» ---------- */
function parseH(h){ h = String(h||""); if(/кругл|24\s*\/\s*7|24\s*час/i.test(h)) return [0,1440];
  const m = /(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})/.exec(h); return m ? [Number(m[1])*60+Number(m[2]), Number(m[3])*60+Number(m[4])] : null; }
function mskMin(){ const p = new Intl.DateTimeFormat("ru-RU",{timeZone:"Europe/Moscow",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date()).split(":").map(Number); return p[0]*60+p[1]; }
function brOpen(b){ const r = parseH(b && b.h); if(!r) return null; const t = mskMin(); return t>=r[0] && t<r[1]; }
function openNow(){ const st = (S.branches||[]).map(brOpen).filter(x=>x!==null); return st.length ? st.some(Boolean) : true; }
const is24 = b => { const r = parseH(b && b.h); return !!r && r[1]-r[0] >= 1440; };
const street = b => String(b.t||"").replace(/^(ул\.|пер\.|пр\.|пр-т|улица|переулок|проспект)\s*/i,"").split(",")[0];
const shortH = h => { const r = parseH(h); if(!r) return String(h||""); if(r[1]-r[0]>=1440) return "24/7"; const f = m => Math.floor(m/60)+(m%60?":"+String(m%60).padStart(2,"0"):""); return f(r[0])+"–"+f(r[1]); };
function headHours(){ const B = (S.branches||[]).filter(b=>b.h); if(!B.length) return S.hours||""; if(B.length===1) return B[0].h; return B.map(b=>`${street(b)} ${shortH(b.h)}`).join(" · "); }
function hoursRange(){ const R = (S.branches||[]).map(b=>parseH(b.h)).filter(Boolean); if(!R.length) return parseH(S.hours); return [Math.min(...R.map(r=>r[0])), Math.max(...R.map(r=>r[1]))]; }
function timeSlots(){ const r = hoursRange() || [8*60, 20*60]; const o = []; const end = r[1]>=1440 && r[0]===0 ? 1410 : r[1]-60; for(let t=r[0]; t<=end; t+=30){ const s = String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0"); o.push({v:s,l:s}); } return o; }

/* ---------- мессенджеры и телефоны ---------- */
const fmtWa = w => { const d = String(w).replace(/\D/g,""); return d.length===11 ? `+${d[0]} ${d.slice(1,4)} ${d.slice(4,7)}-${d.slice(7,9)}-${d.slice(9)}` : "+"+d; };
const digits = s => String(s).replace(/\D/g,"").replace(/^8/,"7");
function messengers(){
  const wa = (S.wa||[]).filter(Boolean), two = wa.length > 1;
  return [
    ...(S.tg||[]).map(t => ({k:"tg",n:"Telegram",sub:t.sub||"",img:"img/social/telegram.svg",href:()=>t.u,copy:true,channel:!!t.channel})),
    S.yt ? {k:"yt",n:"YouTube",img:"img/social/youtube.svg",href:()=>S.yt,copy:false} : null,
    S.max ? {k:"max",n:"MAX",img:"img/social/max.png",href:()=>S.max,copy:true} : null,
    S.vk ? {k:"vk",n:"VK",img:"img/social/vk.png",href:()=>S.vk,copy:true} : null,
    ...wa.map(w => ({k:"wa",n:"WhatsApp",sub:two?fmtWa(w):"",img:"img/social/whatsapp.png",href:t=>`https://wa.me/${w}`+(t?`?text=${encodeURIComponent(t)}`:""),copy:false}))
  ].filter(Boolean);
}
const mbHtml = (dlg) => messengers().map((m,i)=>(dlg && (m.k==="yt" || m.channel)) ? "" : `<a class="mb ${m.k}" data-mi="${i}" href="${esc(m.href(""))}" target="_blank" rel="noopener"><img src="${m.img}" alt="" width="42" height="42"><span>${m.n}${m.sub?`<small>${esc(m.sub)}</small>`:""}</span></a>`).join("");
function phHtml(){
  const wa = (S.wa||[]).map(digits);
  return (S.phones||[]).filter(Boolean).map(p => { const d = digits(p), city = /^7?8652/.test(d) || d.startsWith("78652");
    return `<div class="ph"><a class="phl" href="${esc(telHref(p))}"><span class="rg">${ico("phone")}</span><span class="nm"><b>${esc(p)}</b><small>${city?"Городской":"Мобильный"}${wa.includes(d)?"<i>WhatsApp</i>":""}</small></span></a><button type="button" class="cpb" data-cp="${esc(p)}" aria-label="Скопировать номер ${esc(p)}">${ico("copy")}</button></div>`; }).join("");
}

/* ---------- разметка ---------- */
$("app").innerHTML = `
<div id="shop">
<header class="top"><div class="wrap bar">
 <div class="logo"><span class="mark">${LOGO}</span><span><b id="hName">${esc(S.company)}</b><small id="hTag">${esc(S.tagline)}</small></span></div>
 <span class="chip" id="hCity">${esc(S.city)}</span><span class="chip"><i class="dot" id="hDot"></i><span id="hHrs"></span></span><a class="chip tel" id="hTel" href="${esc(telHref(S.phones[0]||""))}">${esc(S.phones[0]||"")}</a>
 <a class="btn" href="#calc">Узнать стоимость</a>
 <button class="btn acc" type="button" data-contact>Написать нам <span class="ar">→</span></button>
</div><nav class="nav" aria-label="Разделы сайта"><a href="#services">Услуги</a><a href="#calc">Расчёт</a><a href="#gallery" id="navGal">Фото</a><a href="#contact">Контакты</a></nav></header>
<main class="wrap">
 <section class="hero"><div class="hbg" id="hbg"></div><div class="tx">
  <span class="loc">${ico("pin").replace('class="i"','class="i" style="width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2"')}<span id="heroCity">Клининг в городе ${esc(S.city)}</span></span>
  <h1 id="h1"></h1>
  <p id="lead"></p>
  <div class="cta"><a class="btn acc" href="#services">Рассчитать стоимость <span class="ar dn">↓</span></a><button class="btn" type="button" data-contact>Связаться с нами</button></div>
  <div class="stats" id="hstats"></div>
 </div></section>
 <section id="services"><div class="eyebrow">Услуги</div>
  <div class="sh"><h2>Что нужно <em class="it">убрать?</em></h2><p>Выберите услугу, и мы перейдём к расчёту стоимости.</p></div>
  <div class="chips" id="chips" role="group" aria-label="Разделы"></div>
  <div class="cards" id="cards"></div><div class="empty" id="empty" hidden>В этом разделе пока нет услуг.</div></section>
 <section id="calc"><div class="eyebrow">Расчёт и заявка</div>
  <div class="sh"><h2>Укажите <em class="it">детали</em></h2><p>Сумма пересчитывается сразу. Точную стоимость подтвердит менеджер.</p></div>
  <div class="order"><div class="form">
   <div class="w"><span class="t">Услуга</span><div id="eq"></div></div>
   <div class="w"><label class="t" for="qty" id="qlab">Площадь, м²</label><div class="ctl inp">${ico("area")}<input id="qty" type="number" step="1" inputmode="numeric" value="50"></div><div class="err" id="qerr"></div></div>
   <div class="w" id="exw"><span class="t">Добавить к уборке</span><div class="exs" id="exs"></div></div>
   <div class="w"><label class="t" for="addr">Адрес уборки</label><div class="ctl inp">${ico("pin")}<input id="addr" type="text" placeholder="Улица, дом, квартира" autocomplete="street-address"></div></div>
   <div class="f"><span class="t">Дата</span><div id="date"></div></div>
   <div class="f"><span class="t">Время</span><div id="time"></div></div>
   <div class="w"><label class="t" for="note">Комментарий</label><div class="ctl inp ta">${ico("msg")}<textarea id="note" rows="3" placeholder="Например: есть домашние животные, нужен ключ от подъезда"></textarea></div></div>
  </div>
  <aside class="sum" id="sum" aria-live="polite"><div class="ey">Ваш заказ</div><h3>Предварительная стоимость</h3><dl id="lines"></dl>
   <div class="tot"><span>Итого</span><b id="total">0 ₽</b></div><div class="rng" id="rng"></div>
   <button class="btn" id="send">Отправить заявку <span class="ar">→</span></button><div id="smsg" role="status"></div></aside></div></section>
 <section id="gallery"><div class="eyebrow">Фото</div>
  <div class="sh"><h2>Фото <em class="it">компании</em></h2><p>Фотографии из карточки 2ГИС.</p></div>
  <div class="gal" id="gal"></div></section>
 <section id="contact"><div class="eyebrow">Контакты</div>
  <div class="sh"><h2>Свяжитесь <em class="it">с нами</em></h2><p>Напишите в удобный мессенджер или позвоните.</p></div>
  <div class="contact"><div class="cl" id="cl"></div>
   <div class="mapc"><div class="btabs" id="btabs" role="tablist" aria-label="Филиалы"></div><div class="map" id="map"></div><div class="baddr" id="baddr"></div></div></div></section>
</main>
<footer><div class="wrap" id="foot"></div></footer>
<div class="mbar" id="mbar" aria-hidden="true"><div><small>Предварительно</small><b id="mtot">0 ₽</b></div><button class="btn" type="button" id="msend">Отправить <span class="ar">→</span></button></div>
<div id="toast" role="status" aria-live="polite"></div>
<div class="ov" id="ov" hidden><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dt">
 <div class="dh"><span class="mark">${LOGO}</span><div><b id="dt">Ваша заявка</b><small id="dsub"></small></div><button type="button" id="dx" aria-label="Закрыть">×</button></div>
 <div class="chat" id="chatw"><div class="bub" id="bub"></div></div>
 <div class="da" id="da"><button class="btn" type="button" id="cp">Скопировать заявку</button><button class="btn acc" type="button" id="wr" aria-expanded="false" aria-controls="ml">Написать нам <svg viewBox="0 0 24 24">${IC.chev}</svg></button></div>
 <div class="mlist" id="ml" hidden></div>
 <p class="dnote" id="dnote"></p>
</div></div>
</div>
`;

/* ---------- первый экран, рейтинг, контакты ---------- */
function drawHero(){
  const b = $("hbg");
  if(S.hero){ b.className = "hbg"; b.style.backgroundImage = `url("${imgUrl(S.hero)}")`; b.innerHTML = ""; b.closest(".hero").classList.remove("nophoto"); }
  else if(!b.classList.contains("none")){ b.className = "hbg none"; b.style.backgroundImage = ""; b.closest(".hero").classList.add("nophoto");
    let seed = 7; const rnd = () => (seed = (seed*9301+49297)%233280)/233280;
    b.innerHTML = Array.from({length:18},(_,i)=>{ const sz = 18+rnd()*74, x = 30+rnd()*68, d = 9+rnd()*10;
      return `<i class="bb" style="--s:${sz.toFixed(0)}px;--x:${x.toFixed(1)}%;--d:${d.toFixed(1)}s;--dl:${(-rnd()*d).toFixed(1)}s;--w:${((rnd()-.5)*80).toFixed(0)}px"></i>`; }).join(""); }
  const hp = String(S.headline || "Уборка помещений|разных сложностей").split("|");
  $("h1").innerHTML = esc(hp[0].trim()) + (hp[1] ? ' <em class="it">' + esc(hp[1].trim()) + '</em>' : "");
  $("lead").textContent = S.lead || (anyPriced() ? "Выберите услугу, укажите площадь и сразу увидите предварительную стоимость. Заявку можно отправить в удобный мессенджер." : "Выберите услугу, укажите площадь и адрес, и мы рассчитаем стоимость. Заявку можно отправить в удобный мессенджер.");
  const WORDS = {"оценок":["оценка","оценки","оценок"], "отзывов":["отзыв","отзыва","отзывов"]};
  const MAPS = [["gis","2ГИС","img/social/2gis.png","оценок"],["yandex","Яндекс Карты","img/social/yandex.jpg","отзывов"]];
  const mh = MAPS.map(([k,n,img,def]) => { const m = (S.maps||{})[k]; if(!m || !m.url) return ""; const r = Number(m.rating)||0, w = WORDS[m.unit] || WORDS[def];
    return `<a class="mapb" href="${esc(m.url)}" target="_blank" rel="noopener" aria-label="${esc(n)}"><img src="${img}" alt="" width="44" height="44"><span><b>${r ? r.toFixed(1).replace(".",",") : esc(n)}${r ? `<span class="ms" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,r/5*100))}%">★★★★★</i>★★★★★</span>` : ""}</b><small>${m.votes ? num(m.votes)+" "+pl(m.votes,w[0],w[1],w[2]) : "Смотреть на карте"} · ${esc(n)}</small></span></a>`; }).join("");
  $("hstats").className = "stats maps"; $("hstats").innerHTML = mh; $("hstats").style.display = mh ? "" : "none";
}
function drawHead(){
  $("hName").textContent = S.company; $("hTag").textContent = S.tagline; $("hCity").textContent = S.city; $("hCity").hidden = !S.city;
  $("hHrs").textContent = headHours(); $("hDot").className = "dot" + (openNow() ? "" : " off");
  const t = $("hTel"); t.textContent = S.phones[0]||""; t.href = telHref(S.phones[0]||""); t.hidden = !S.phones[0];
  $("heroCity").textContent = S.city ? "Клининг в городе " + S.city : "Клининг";
  $("foot").textContent = [S.company, S.city, ...(S.branches||[]).map(b=>b.t), S.phones[0], S.email].filter(Boolean).join(" · ");
}
let bSel = 0;
function drawContacts(){
  const BH = (S.branches||[]).filter(b=>b.h);
  $("cl").innerHTML = `${BH.length?`<div class="hrsl">${BH.map(b=>`<div class="hrs"><i class="dot ${brOpen(b)===false?"off":""}" data-bo="${esc(b.t)}"></i><span><b>${esc(b.t)}</b><small>${esc(b.h)}${brOpen(b)===null?"":brOpen(b)?" · сейчас открыто":" · сейчас закрыто"}</small></span></div>`).join("")}</div>`:(S.hours?`<div class="hrs"><i class="dot ${openNow()?"":"off"}"></i>${esc(S.hours)}</div>`:"")}
   ${messengers().length?`<div class="sub">Написать</div><div class="mlist">${mbHtml()}</div>`:""}
   ${(S.phones||[]).some(Boolean)?`<div class="sub">Позвонить</div><div class="phs">${phHtml()}</div>`:""}
   ${S.email?`<a class="mail" href="mailto:${esc(S.email)}"><span class="wi env"><svg viewBox="0 0 24 24" aria-hidden="true"><rect class="lt" x="7" y="7" width="10" height="9" rx="1"/><path class="lt2" d="M9 10h6M9 12.5h4"/><rect class="bd" x="3" y="7" width="18" height="13" rx="2"/><path class="fl" d="M3 9l9 6 9-6"/></svg></span><span><small>Почта</small>${esc(S.email)}</span></a>`:""}`;
  const B = S.branches||[]; if(bSel >= B.length) bSel = 0;
  $("btabs").innerHTML = B.map((b,i)=>`<button type="button" class="btab ${i===bSel?"on":""}" role="tab" aria-selected="${i===bSel}" data-b="${i}">${B.length>1?`Филиал ${i+1}`:"Адрес"}<small>${esc(b.t)}</small>${b.h?`<small class="bh">${is24(b)?"Круглосуточно":esc(shortH(b.h))}</small>`:""}</button>`).join("");
  drawMap();
}
function drawMap(){
  const b = (S.branches||[])[bSel];
  if(!b){ $("map").innerHTML = ""; $("baddr").innerHTML = ""; return; }
  const q = b.q || [S.city, b.t].filter(Boolean).join(", ");
  const c = /^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/.test(b.c||"") ? b.c.replace(/\s/g,"") : "";
  const ll = c.split(",").map(Number), src = c ? "https://www.openstreetmap.org/export/embed.html?bbox=" + [ll[0]-0.0045, ll[1]-0.0028, ll[0]+0.0045, ll[1]+0.0028].join(",") + "&layer=mapnik&marker=" + ll[1] + "," + ll[0] : "https://yandex.ru/map-widget/v1/?mode=search&z=16&text=" + encodeURIComponent(q);
  $("map").innerHTML = `<iframe title="Карта: ${esc(b.t)}" loading="lazy" src="${src}" allowfullscreen></iframe>`;
  $("baddr").innerHTML = `<div><b>${esc(b.t)}</b><small>${esc(b.s)}</small>${b.h?`<small class="bh2"><i class="dot ${brOpen(b)===false?"off":""}"></i>${esc(b.h)}</small>`:""}</div><span class="bl">${b.g?`<a href="${esc(b.g)}" target="_blank" rel="noopener">Открыть в 2ГИС →</a>`:""}${(S.maps&&S.maps.yandex&&S.maps.yandex.url)?`<a href="${esc(S.maps.yandex.url)}" target="_blank" rel="noopener">Открыть в Яндекс Картах →</a>`:""}</span>`;
}
$("btabs").addEventListener("click", e => { const t = e.target.closest("[data-b]"); if(!t) return; bSel = Number(t.dataset.b); drawContacts(); });

/* ---------- услуги ---------- */
const vis = () => S.services.map((f,i)=>[f,i]).filter(([f])=>f.on!==false);
const anyPriced = () => S.services.some(f => f.on!==false && !f.np);
const calcable = () => anyPriced() ? vis().filter(([f])=>!f.np) : vis();
let sel = calcable().length ? calcable()[0][1] : (vis().length ? vis()[0][1] : 0), fcat = "all", lastCards = [], lastChips = "";
const fl = () => S.services[sel];
const uu = f => U[f.u] || U.m2;
const defQty = f => f.u==="m2" ? Math.max(50, f.m) : f.m;
const minTxt = f => [f.m > 1 ? "от " + num(f.m) + " " + uu(f).w(f.m) : "", f.ms ? "мин. заказ " + num(f.ms) + " ₽" : ""].filter(Boolean).join(", ");
const chipsHtml = (cur, list) => [["all","Все"]].concat(CATS).filter(([k])=>k==="all"||list.some(f=>f.c===k)).map(([k,l]) => `<button type="button" class="chp ${cur===k?"on":""}" data-c="${k}" aria-pressed="${cur===k}">${l}<i>${k==="all"?list.length:list.filter(f=>f.c===k).length}</i></button>`).join("");
const picHtml = f => f.img ? `<img src="${esc(imgUrl(f.img))}" alt="" loading="lazy">` : catIcon(f.c);
function cardHtml(f,i){
  const on = i===sel;
  if(f.np && anyPriced()) return `<article class="card"><div class="pic">${picHtml(f)}</div><div class="cb"><h3>${esc(f.n)}</h3><p>${esc(f.d)}</p><div class="price"><small>Цена по запросу</small></div><button class="btn acc" type="button" data-contact>Узнать цену <span class="ar">→</span></button></div></article>`;
  return `<article class="card ${on?"sel":""}"><div class="pic">${picHtml(f)}${on?'<span class="sel-b">✓ Выбрано</span>':""}</div>
    <div class="cb"><h3>${esc(f.n)}</h3><p>${esc(f.d)}</p>
    <div class="price">${f.np ? '<small>Цена по запросу</small>' : (f.fr?'<small class="fr">от</small> ':"") + num(f.p) + " ₽ <small>/ " + uu(f).per + (minTxt(f)?" · "+minTxt(f):"") + "</small>"}</div>
    <button class="btn ${on?"":"acc"}" data-pick="${i}">${on?'Выбрано, к расчёту <span class="ar dn">↓</span>':'Рассчитать <span class="ar">→</span>'}</button></div></article>`;
}
function drawCards(flash){
  const V = vis().map(x=>x[0]);
  if(fcat!=="all" && !V.some(f=>f.c===fcat)) fcat = "all";
  const chips = chipsHtml(fcat, V); if(chips!==lastChips){ $("chips").innerHTML = chips; lastChips = chips; }
  const list = vis().filter(([f]) => fcat==="all" || f.c===fcat);
  $("empty").hidden = list.length>0;
  const htmls = list.map(([f,i]) => cardHtml(f,i)), box = $("cards");
  if(htmls.length===lastCards.length && box.children.length===htmls.length){
    htmls.forEach((h,j) => { if(h===lastCards[j]) return; const t = document.createElement("template"); t.innerHTML = h.trim(); const el = t.content.firstElementChild; if(flash) el.classList.add("flash"); box.children[j].replaceWith(el); });
  } else box.innerHTML = htmls.join("");
  lastCards = htmls; watchCards();
  EQ.opts(eqOpts()); EQ.set(String(sel));
}
function eqOpts(){
  const o = [];
  CATS.forEach(([k,l]) => { const it = calcable().filter(([f])=>f.c===k);
    if(it.length){ o.push({v:"g"+k,l,x:true,hd:true}); it.forEach(([f,i]) => o.push({v:String(i),l:f.n,s:(f.np ? "по запросу" : (f.fr?"от ":"") + num(f.p) + " ₽/" + uu(f).per)})); } });
  return o;
}
function pick(i, go){
  sel = i; const f = fl(), inp = $("qty");
  if(inp.dataset.u!==f.u || (Number(inp.value)||0) < f.m) inp.value = defQty(f);
  inp.dataset.u = f.u; drawCards(); drawExtras(); render();
  if(go) $("calc").scrollIntoView({behavior:"smooth", block:"start"});
}
$("cards").addEventListener("click", e => { const b = e.target.closest("[data-pick]"); if(b) pick(Number(b.dataset.pick), true); });
$("chips").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if(b){ fcat = b.dataset.c; drawCards(); } });

/* ---------- выпадающие списки и календарь (из эталона) ---------- */
const CH = `<svg class="ch" viewBox="0 0 16 16" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg>`;
const closeAll = ex => document.querySelectorAll(".fld").forEach(x=>{ if(x!==ex && x._close) x._close(); });
document.addEventListener("click", e => { if(!e.composedPath().some(n=>n.classList && n.classList.contains("fld"))) closeAll(null); });
function dd(host, icon, opts, val, onCh){
  host.classList.add("fld");
  host.innerHTML = `<button type="button" class="ctl" aria-haspopup="listbox" aria-expanded="false">${ico(icon)}<span class="v"></span>${CH}</button><div class="pop" role="listbox" hidden></div>`;
  const b = host.firstChild, p = host.lastChild; let hl = -1;
  const draw = () => { const c = opts.find(o=>o.v===val); b.querySelector(".v").textContent = c ? c.l : "";
    p.innerHTML = opts.map((o,i)=>o.hd?`<div class="grp">${esc(o.l)}</div>`:`<div class="opt ${i===hl?"hl":""}" role="option" data-i="${i}" aria-selected="${o.v===val}"><span>${esc(o.l)}</span>${o.s?`<small>${esc(o.s)}</small>`:""}</div>`).join(""); };
  const open = f => { if(f) closeAll(host); p.hidden = !f; b.setAttribute("aria-expanded", f);
    if(f){ hl = opts.findIndex(o=>o.v===val); draw(); const s = p.querySelector('[aria-selected="true"]'); if(s) s.scrollIntoView({block:"nearest"}); } };
  const choose = i => { const o = opts[i]; if(!o || o.x) return; val = o.v; open(false); draw(); onCh(val); };
  b.onclick = () => open(p.hidden);
  p.addEventListener("click", e => { const o = e.target.closest(".opt"); if(o) choose(Number(o.dataset.i)); });
  b.onkeydown = e => {
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); if(p.hidden) open(true); const d = e.key==="ArrowDown"?1:-1; let i = hl; do{ i += d }while(opts[i] && opts[i].x); if(opts[i]){ hl = i; draw(); p.children[i].scrollIntoView({block:"nearest"}); } }
    else if(e.key==="Enter" && !p.hidden && hl>=0){ e.preventDefault(); choose(hl); }
    else if(e.key==="Escape") open(false); };
  host._close = () => open(false); draw();
  return { set(v){ val = v; draw(); }, opts(o){ opts = o; draw(); }, get v(){ return val; } };
}
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
function dp(host, val, onCh){
  host.classList.add("fld");
  host.innerHTML = `<button type="button" class="ctl" aria-haspopup="dialog" aria-expanded="false">${ico("cal")}<span class="v"></span>${CH}</button><div class="pop calp" hidden></div>`;
  const b = host.firstChild, p = host.lastChild, today = new Date(); today.setHours(0,0,0,0); let y, m;
  const P = s => { const a = s.split("-").map(Number); return new Date(a[0],a[1]-1,a[2]); };
  const label = () => { b.querySelector(".v").textContent = P(val).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"}); };
  const draw = () => { const first = new Date(y,m,1), off = (first.getDay()+6)%7, n = new Date(y,m+1,0).getDate();
    let g = `<div class="cal"><div class="ch2"><button type="button" data-d="-1" aria-label="Предыдущий месяц">‹</button><span>${first.toLocaleDateString("ru-RU",{month:"long",year:"numeric"})}</span><button type="button" data-d="1" aria-label="Следующий месяц">›</button></div><div class="cg">` + ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(d=>`<span class="wd">${d}</span>`).join("") + "<span></span>".repeat(off);
    for(let d=1; d<=n; d++){ const dt = new Date(y,m,d), s = iso(dt); g += `<button type="button" data-v="${s}" class="${s===val?"on":""} ${dt.getTime()===today.getTime()?"td":""}" ${dt<today?"disabled":""}>${d}</button>`; }
    p.innerHTML = g + "</div></div>"; };
  const open = f => { if(f){ closeAll(host); const c = P(val); y = c.getFullYear(); m = c.getMonth(); draw(); } p.hidden = !f; b.setAttribute("aria-expanded", f); };
  b.onclick = () => open(p.hidden);
  p.addEventListener("click", e => { const t = e.target.closest("button"); if(!t) return;
    if(t.dataset.d){ m += Number(t.dataset.d); if(m<0){ m = 11; y--; } if(m>11){ m = 0; y++; } draw(); }
    else if(t.dataset.v){ val = t.dataset.v; label(); open(false); onCh(val); } });
  b.onkeydown = e => { if(e.key==="Escape") open(false); };
  host._close = () => open(false); label();
  return { get v(){ return val; } };
}
const EQ = dd($("eq"),"spark",eqOpts(),String(sel),v=>pick(Number(v)));
const tom = new Date(); tom.setDate(tom.getDate()+1);
const DT = dp($("date"), iso(tom), ()=>{});
let TM = dd($("time"),"clock",timeSlots(),"10:00",()=>{});

/* ---------- дополнения: простые со счётчиком и с выбором вариантов (химчистка мебели) + свой вариант ---------- */
let exq = {}, own = {};
const ek = (x,o) => o ? x.n+"|"+o.n : x.n;
function drawExtras(){
  const f = fl(), X = S.extras||[]; $("exw").hidden = !(f && f.ex && X.length);
  const cnt = (key, label) => { const q = exq[key]||0; return `<div class="cnt"><button type="button" data-xk="${esc(key)}" data-xd="-1" aria-label="Убрать: ${esc(label)}" ${q?"":"disabled"}>−</button><span>${q}</span><button type="button" data-xk="${esc(key)}" data-xd="1" aria-label="Добавить: ${esc(label)}">+</button></div>`; };
  $("exs").innerHTML = X.map((x,i)=>{
    if(!(x.o && x.o.length) && !x.own){ const q = exq[ek(x)]||0; return `<div class="ex ${q?"on":""}"><div><b>${esc(x.n)}</b><small>${x.fr?"от ":""}${num(x.p)} ₽ / ${esc(x.u)}</small></div>${cnt(ek(x), x.n)}</div>`; }
    const on = (x.o||[]).some(o=>exq[ek(x,o)]) || (own[x.n]||[]).some(r=>r.q>0 && r.t.trim());
    const O = own[x.n] || [];
    return `<div class="exg ${on?"on":""}"><b class="exh">${esc(x.n)}</b><small class="exs2">Выберите, что почистить</small>
      ${(x.o||[]).map(o=>{ const q = exq[ek(x,o)]||0; return `<div class="ex ${q?"on":""}"><div><b>${esc(o.n)}</b><small>${o.fr!==false?"от ":""}${num(o.p)} ₽${o.u?" / "+esc(o.u):""}</small></div>${cnt(ek(x,o), o.n)}</div>`; }).join("")}
      ${x.own ? O.map((r,j)=>`<div class="ex own ${r.q&&r.t.trim()?"on":""}"><div><input type="text" class="owni" data-ox="${esc(x.n)}" data-oj="${j}" value="${esc(r.t)}" placeholder="Своя мебель, например пуф" aria-label="Своя мебель"><small>цена по согласованию</small></div><div class="cnt"><button type="button" data-ox="${esc(x.n)}" data-oj="${j}" data-od="-1" aria-label="Меньше">−</button><span>${r.q}</span><button type="button" data-ox="${esc(x.n)}" data-oj="${j}" data-od="1" aria-label="Больше">+</button></div></div>`).join("") + `<button type="button" class="btn sm addown" data-oadd="${esc(x.n)}">+ Свой вариант</button>` : ""}
    </div>`; }).join("");
}
$("exs").addEventListener("click", e => { const b = e.target.closest("button"); if(!b) return;
  if(b.dataset.xk!==undefined){ const k = b.dataset.xk; exq[k] = Math.max(0, Math.min(50, (exq[k]||0) + Number(b.dataset.xd))); drawExtras(); render(); return; }
  if(b.dataset.oadd!==undefined){ const n = b.dataset.oadd; (own[n] = own[n]||[]).push({t:"",q:1}); drawExtras(); render(); const ins = $("exs").querySelectorAll(`.owni[data-ox="${CSS.escape(n)}"]`); if(ins.length) ins[ins.length-1].focus(); return; }
  if(b.dataset.od!==undefined){ const L = own[b.dataset.ox]||[], r = L[Number(b.dataset.oj)]; if(!r) return; r.q += Number(b.dataset.od); if(r.q<=0) L.splice(Number(b.dataset.oj),1); drawExtras(); render(); }
});
$("exs").addEventListener("input", e => { const t = e.target; if(!t.classList.contains("owni")) return; const r = (own[t.dataset.ox]||[])[Number(t.dataset.oj)]; if(r){ r.t = t.value; t.closest(".ex").classList.toggle("on", !!(r.q && r.t.trim())); render(); } });

/* ---------- расчёт ---------- */
function calc(){
  const f = fl(), q = Math.max(Math.floor(Number($("qty").value)||0), f.m), base = Math.max(f.p*q, f.ms||0);
  const ex = [], ow = [];
  if(f.ex) (S.extras||[]).forEach(x => {
    if(x.o && x.o.length) x.o.forEach(o => { const n = exq[ek(x,o)]||0; if(n) ex.push({n:`${x.n}: ${o.n}`, p:o.p, q:n, fr:o.fr!==false}); });
    else if(!x.own){ const n = exq[ek(x)]||0; if(n) ex.push({n:x.n, p:x.p, q:n, fr:!!x.fr}); }
    if(x.own) (own[x.n]||[]).forEach(r => { if(r.q>0 && r.t.trim()) ow.push({n:`${x.n}: ${r.t.trim()}`, q:r.q}); });
  });
  const exSum = ex.reduce((a,o)=>a+o.p*o.q,0), fr = !!f.fr || ex.some(o=>o.fr) || ow.length>0;
  return {f,q,base,ex,ow,exSum,fr,total:base+exSum};
}
const qtyOk = () => Math.floor(Number($("qty").value)||0) >= fl().m;
const qtyErr = () => `Минимум для этой услуги: ${num(fl().m)} ${uu(fl()).w(fl().m)}.`;
function render(){
  const f = fl(); if(!f) return; const u = uu(f); $("qty").min = f.m; $("qlab").textContent = u.q;
  $("qerr").textContent = qtyOk() ? "" : qtyErr();
  const c = calc();
  $("total").textContent = $("mtot").textContent = f.np ? "по запросу" : (c.fr?"от ":"") + rub(c.total);
  $("rng").textContent = f.np ? "Стоимость рассчитает менеджер после заявки" : c.ow.length ? "Свою мебель менеджер оценит отдельно. Итог зависит от состояния и состава работ" : "Итог зависит от состояния помещения и состава работ";
  const rows = [["Услуга",f.n],["Объём", f.np ? `${num(c.q)} ${u.w(c.q)}` : `${num(c.q)} ${u.w(c.q)} × ${num(f.p)} ₽`],["Стоимость", f.np ? "уточнит менеджер" : (f.fr?"от ":"")+rub(c.base)+(f.ms&&f.p*c.q<f.ms?" (минимальный заказ)":"")],
    ...c.ex.map(o=>[`${o.n} × ${o.q}`, (o.fr?"от ":"")+rub(o.p*o.q)]), ...c.ow.map(o=>[`${o.n} × ${o.q}`, "по согласованию"])].filter(Boolean);
  $("lines").innerHTML = rows.map((r,i)=>`<div class="sr ${i===0?"long":""}"><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join("");
}
function msg(){
  const c = calc(), u = uu(c.f), d = DT.v.split("-").map(Number);
  const ds = new Date(d[0],d[1]-1,d[2]).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"}).replace(/\s*г\.?$/,"")+" г.";
  const ad = $("addr").value.trim(), nt = $("note").value.trim();
  return ["Здравствуйте! Хочу заказать уборку.","",`Услуга: ${c.f.n}`,`${c.f.u==="m2"?"Площадь":"Количество"}: ${num(c.q)} ${u.w(c.q)}`,
    c.ex.length||c.ow.length?`Дополнительно: ${[...c.ex.map(o=>`${o.n} × ${o.q}`),...c.ow.map(o=>`${o.n} × ${o.q} (цена по согласованию)`)].join(", ")}`:"", ad?`Адрес: ${ad}`:"", `Дата: ${ds}`, `Время: ${TM.v}`,
    c.f.np ? "Стоимость: рассчитает менеджер" : `Предварительная стоимость: ${c.fr?"от ":""}${rub(c.total)}`, nt?`Комментарий: ${nt}`:""].filter((x,i)=>i===1||x).join("\n");
}
$("qty").addEventListener("change", () => { if(!qtyOk()) $("qty").value = fl().m; render(); });
$("shop").addEventListener("input", e => { if(e.target.id==="qty") render(); });

/* ---------- окно заявки и «Связаться с нами» ---------- */
let toastT = 0;
function toast(t){ const e = $("toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("on"), 4800); }
async function copyText(t){ try{ await navigator.clipboard.writeText(t); return true; }catch(e){
  try{ const a = document.createElement("textarea"); a.value = t; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); const ok = document.execCommand("copy"); a.remove(); return ok; }catch(x){ return false; } } }
let lastF = null, curText = "";
function openM(text){
  lastF = document.activeElement; curText = text;
  $("dsub").textContent = S.company; $("bub").textContent = curText;
  $("ml").innerHTML = mbHtml(true); $("ml").hidden = true; $("wr").setAttribute("aria-expanded","false");
  $("dnote").textContent = (() => {
    const L = messengers().filter(m => !(m.k==="yt" || m.channel)), cp = [...new Set(L.filter(m => m.copy).map(m => m.n))], t = [];
    if(L.some(m => m.k==="wa")) t.push("В WhatsApp заявка подставится сама.");
    if(cp.length) t.push("Для " + (cp.length > 1 ? cp.slice(0,-1).join(", ") + " и " + cp[cp.length-1] : cp[0]) + " мы скопируем её: просто вставьте текст в чат.");
    return t.join(" ");
  })();
  $("cp").textContent = "Скопировать заявку"; $("ov").hidden = false; $("dx").focus();
}
const closeM = () => { $("ov").hidden = true; if(lastF && lastF.focus) lastF.focus({preventScroll:true}); };
$("dx").onclick = closeM; $("ov").addEventListener("click", e => { if(e.target===$("ov")) closeM(); });
document.addEventListener("keydown", e => { if(e.key==="Escape" && !$("ov").hidden) closeM(); });
$("cp").onclick = async () => { $("cp").textContent = (await copyText(curText)) ? "Скопировано ✓" : "Выделите текст и скопируйте"; };
$("wr").onclick = () => { const ml = $("ml"), o = ml.hidden; ml.hidden = !o; ml.classList.remove("anim"); void ml.offsetWidth; ml.classList.add("anim"); $("wr").setAttribute("aria-expanded", String(o)); if(o) ml.scrollIntoView({block:"nearest",behavior:"smooth"}); };
document.addEventListener("click", async e => {
  const c = e.target.closest("[data-contact]"); if(c){ e.preventDefault(); $("contact").scrollIntoView({behavior:"smooth", block:"start"}); return; }
  const cpb = e.target.closest("[data-cp]"); if(cpb){ e.preventDefault(); e.stopPropagation(); toast((await copyText(cpb.dataset.cp)) ? "Номер скопирован: " + cpb.dataset.cp : "Не получилось скопировать, наберите вручную: " + cpb.dataset.cp); return; }
  const a = e.target.closest("a.mb[data-mi]"); if(!a) return;
  const inDlg = !!a.closest("#ov"), text = inDlg ? curText : "", m = messengers()[Number(a.dataset.mi)]; if(!m) return;
  a.href = m.href(text);
  if(text && m.copy){ const ok = await copyText(text).catch(()=>false); toast(ok ? `Заявка скопирована. Вставьте её в чат ${m.n}.` : `Скопируйте заявку вручную и вставьте в чат ${m.n}.`); }
});
$("send").onclick = $("msend").onclick = () => {
  const m = $("smsg");
  if(!qtyOk()){ m.textContent = qtyErr(); $("qty").focus(); $("qty").scrollIntoView({block:"center",behavior:"smooth"}); return; }
  if(!$("addr").value.trim()){ m.textContent = "Укажите адрес уборки."; $("addr").focus(); $("addr").scrollIntoView({block:"center",behavior:"smooth"}); return; }
  m.textContent = ""; const sb = $("send"); sb.classList.remove("go"); void sb.offsetWidth; sb.classList.add("go"); setTimeout(() => openM(msg()), 260);
};
/* плашка итога на телефоне: видна, пока форма на экране, а итоговая карточка нет */
(() => { if(!("IntersectionObserver" in window)) return; let inCalc = false, sumVis = false;
  const upd = () => $("mbar").classList.toggle("on", inCalc && !sumVis);
  new IntersectionObserver(es => { inCalc = es[0].isIntersecting; upd(); }, {rootMargin:"-30% 0px -30% 0px"}).observe($("calc"));
  new IntersectionObserver(es => { sumVis = es[0].isIntersecting; upd(); }, {threshold:.25}).observe($("sum")); })();

/* звонок и почта на телефоне: если ничего не открылось, номер уже скопирован */
document.addEventListener("click", async e => {
  const a = e.target.closest('a[href^="tel:"],a[href^="mailto:"]'); if(!a || e.defaultPrevented) return;
  if(!window.matchMedia("(pointer:coarse)").matches) return;
  const tel = a.getAttribute("href").startsWith("tel:"), txt = tel ? a.getAttribute("href").slice(4) : a.getAttribute("href").slice(7);
  const ok = await copyText(txt).catch(()=>false);
  if(ok) toast((tel ? "Номер" : "Адрес") + " скопирован, если ничего не открылось: " + txt);
});
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'); if(!a) return;
  const t = document.getElementById(a.getAttribute("href").slice(1)); if(!t) return;
  e.preventDefault(); t.scrollIntoView({behavior:"smooth", block:"start"});
});
document.addEventListener("error", e => { const t = e.target; if(t && t.tagName==="IMG" && t.closest(".pic")){ const d = document.createElement("div"); d.innerHTML = catIcon(""); t.replaceWith(d.firstChild); } }, true);

/* «волна» при нажатии на любую кнопку */
document.addEventListener("pointerdown", e => {
  const b = e.target.closest(".btn,.mb,.chp,.btab,.cnt button,.cpb,.ph,.mail"); if(!b || b.disabled) return;
  const r = b.getBoundingClientRect(), sz = Math.max(r.width, r.height)*2.2, i = document.createElement("span");
  i.className = "rip"; i.style.cssText = `width:${sz}px;height:${sz}px;left:${e.clientX-r.left-sz/2}px;top:${e.clientY-r.top-sz/2}px`;
  b.appendChild(i); setTimeout(() => i.remove(), 700);
});
/* пузыри поднимаются на всю высоту первого экрана */
const heroH = () => { const h = document.querySelector(".hero"); if(h) h.style.setProperty("--hh", h.offsetHeight + "px"); };
addEventListener("resize", heroH);
/* иконки услуг оживают, когда карточка попадает на экран (на телефоне) или при наведении */
var cardIO = null;
function watchCards(){ if(!("IntersectionObserver" in window)) return; if(!cardIO) cardIO = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ e.target.classList.add("seen"); cardIO.unobserve(e.target); } }), {threshold:.6}); $("cards").querySelectorAll(".card:not(.seen)").forEach(c => cardIO.observe(c)); }
function drawGal(){
  const G = (S.gallery||[]).filter(Boolean), P = (S.pairs||[]).filter(p => p && p[0] && p[1]), nc = !calcable().length, np = !anyPriced();
  const has = G.length || P.length;
  $("gallery").style.display = has ? "" : "none"; $("navGal").style.display = has ? "" : "none";
  $("gal").innerHTML = P.map(p => `<figure class="ba"><div class="pr"><a class="bp" href="${esc(imgUrl(p[0]))}" target="_blank" rel="noopener"><span>До</span><img src="${esc(imgUrl(p[0]))}" alt="До" loading="lazy"></a><a class="bp af" href="${esc(imgUrl(p[1]))}" target="_blank" rel="noopener"><span>После</span><img src="${esc(imgUrl(p[1]))}" alt="После" loading="lazy"></a></div>${p[2] ? `<figcaption>${esc(p[2])}</figcaption>` : ""}</figure>`).join("")
    + G.map(g => `<a class="gp" href="${esc(imgUrl(g))}" target="_blank" rel="noopener"><img src="${esc(imgUrl(g))}" alt="" loading="lazy"></a>`).join("");
  $("calc").style.display = nc ? "none" : ""; $("mbar").style.display = nc ? "none" : "";
  document.querySelectorAll('a[href="#calc"]').forEach(a => { a.style.display = nc ? "none" : ""; });
  if(np){
    const cta = document.querySelector('.hero .cta a.acc'); if(cta) cta.innerHTML = 'Оставить заявку <span class="ar dn">↓</span>';
    const hb = document.querySelector('header .bar a.btn[href="#calc"]'); if(hb) hb.textContent = "Оставить заявку";
    const sp = document.querySelector('#services .sh p'); if(sp) sp.textContent = "Выберите услугу и оставьте заявку: стоимость рассчитает менеджер.";
    const cp = document.querySelector('#calc .sh p'); if(cp) cp.textContent = "Укажите площадь и адрес. Стоимость рассчитает менеджер и свяжется с вами.";
    const nv = document.querySelector('.nav a[href="#calc"]'); if(nv) nv.textContent = "Заявка";
  }
}
function drawAll(){ drawGal(); drawHead(); drawHero(); drawCards(); drawExtras(); render(); drawContacts(); heroH(); }
$("qty").dataset.u = fl().u; $("qty").value = defQty(fl());
drawAll();
setInterval(() => { $("hDot").className = "dot" + (openNow() ? "" : " off"); }, 60000);

/* Окно заявки: один мессенджер — сразу кнопка; совсем нет — кнопка «Позвонить».
   Подключается в конец app.js (build.js), работает поверх штатного openM. */
const _openM = openM;
openM = function (text) {
  _openM(text);
  const L = messengers().filter(m => m.k !== "yt" && !m.channel);
  const wr = $("wr"), ml = $("ml"), da = $("da"), dn = $("dnote");
  const prev = $("dcall"); if (prev) prev.remove();
  wr.hidden = false; ml.hidden = true; ml.classList.remove("one");
  if (!L.length) {
    wr.hidden = true;
    const a = document.createElement("a");
    a.id = "dcall"; a.className = "btn acc";
    a.href = telHref((S.phones || [])[0] || "");
    a.innerHTML = "Позвонить";
    da.appendChild(a);
    dn.textContent = "Мессенджера у компании нет — позвоните или скопируйте заявку.";
  } else if (L.length === 1) {
    wr.hidden = true;
    ml.classList.add("one");
    ml.hidden = false;
    dn.textContent = L[0].k === "wa"
      ? "В WhatsApp заявка подставится сама."
      : "Скопируем текст заявки — вставьте его в чат.";
  }
};
})();
