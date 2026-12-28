/* =========================================================
   MI DÍA: registro diario, diario libre que entiende, Mi vida y Mi año
   ========================================================= */
const MD_MOODS=[['😞','Difícil'],['😕','Regular'],['😐','Normal'],['🙂','Buena'],['😄','Muy buena']];
const MD_DEF={move:['Caminar','Pilates','Gym','Yoga','Baile','Bici','Correr','Natación','Funcional'],
  me:['Leer','Series / pelis','Meditar','Cocinar','Música','Escribir','Manualidades','Plantas'],
  people:['Mamá','Papá','Hermanos','Pareja','Amigas','Familia','Las niñas']};
const DAYS=()=>{const s=state.days=state.days||{};['items','goals','months'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=[]});
  s.opts=s.opts||{};Object.keys(MD_DEF).forEach(k=>{if(!Array.isArray(s.opts[k]))s.opts[k]=MD_DEF[k].slice()});return s};
const mdGet=d=>DAYS().items.find(x=>x.id===d);
const mdRec=d=>{let r=mdGet(d);if(!r){r={id:d,mood:0,sleep:0,move:[],me:[],people:[],grat:['','',''],journal:'',sk:[]};DAYS().items.push(r)}
  ['move','me','people','sk'].forEach(k=>{if(!Array.isArray(r[k]))r[k]=[]});if(!Array.isArray(r.grat))r.grat=['','',''];return r};
const mdNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const mdHas=r=>!!(r&&(r.mood||r.sleep||r.move.length||r.me.length||r.people.length||r.grat.some(g=>g.trim())||(r.journal||'').trim()));
function mdDone(r){if(!r)return 0;return [r.mood,r.sleep,r.move.length,r.me.length,r.people.length,r.grat.some(g=>g.trim())].filter(Boolean).length}

/* ---------- detalles: día del año y luna ---------- */
function mdDayOfYear(d){const x=parseISO(d),y=x.getFullYear(),s=new Date(y,0,1),n=Math.round((x-s)/864e5)+1,t=((y%4===0&&y%100!==0)||y%400===0)?366:365;return [n,t]}
function mdMoon(d){const x=parseISO(d);x.setHours(12);const ref=Date.UTC(2000,0,6,18,14),syn=29.530588853;
  const age=(((x.getTime()-ref)/864e5)%syn+syn)%syn,i=Math.floor((age/syn)*8+0.5)%8;
  return [['🌑','Luna nueva'],['🌒','Luna creciente'],['🌓','Cuarto creciente'],['🌔','Gibosa creciente'],['🌕','Luna llena'],['🌖','Gibosa menguante'],['🌗','Cuarto menguante'],['🌘','Luna menguante']][i]}
const mdDayLine=d=>{const [n,t]=mdDayOfYear(d),m=mdMoon(d);return `Día ${n} de ${t} · ${m[0]} ${m[1]}`};

/* ---------- el diario que entiende ---------- */
const MD_GASTO_CAT=[[/\b(super|supermercado|mercado|d1|ara|exito|carulla|olimpica|jumbo|tienda|fruver|panaderia)\b/,'mercado'],
  [/\b(almuerzo|almorce|comida|restaurante|domicilio|rappi|cafe|cena|desayuno|helado|postre|pizza|hamburguesa)\b/,'restaurantes'],
  [/\b(uber|taxi|didi|gasolina|bus|metro|parqueadero|peaje|indriver|cabify)\b/,'transporte'],
  [/\b(farmacia|drogueria|medico|medica|cita|medicamento|examen|odontolog\w*)\b/,'salud'],
  [/\b(ninas|gatas|gatos|veterinari\w*|arena|concentrado|hanna|amina)\b/,'mascotas'],
  [/\b(unas|peluqueria|cosmetico\w*|maquillaje|ropa|zapatos|spa|cejas|depilacion)\b/,'cuidado'],
  [/\b(netflix|spotify|suscripcion|disney|hbo|icloud|youtube)\b/,'suscripciones'],
  [/\b(cine|salida|concierto|plan|bar|teatro|fiesta)\b/,'entretenimiento'],
  [/\b(regalo|regalos|detalle)\b/,'regalos'],
  [/\b(luz|agua|internet|arriendo|administracion|gas|celular|plan de datos)\b/,'vivienda'],
  [/\b(curso|libro|clase|taller|diplomado)\b/,'educacion']];
const MD_MOVE_SYN=[[/\b(camine|caminar|caminata|caminando)\b/,'Caminar'],[/\bpilates\b/,'Pilates'],[/\b(gym|gimnasio|pesas)\b/,'Gym'],[/\byoga\b/,'Yoga'],
  [/\b(baile|baile|baile\w*|bailar|baile)\b/,'Baile'],[/\b(bici|bicicleta|spinning|cicla)\b/,'Bici'],[/\b(corri|correr|trote|trotar)\b/,'Correr'],[/\b(nade|nadar|natacion|piscina)\b/,'Natación'],[/\bfuncional\b/,'Funcional']];
const MD_ME_SYN=[[/\b(lei|leer|leyendo|libro)\b/,'Leer'],[/\b(serie|series|pelicula|peli|netflix)\b/,'Series / pelis'],[/\b(medite|meditar|meditacion)\b/,'Meditar'],
  [/\b(cocine|cocinar|cocinando)\b/,'Cocinar'],[/\b(musica|cante|cantar|toque)\b/,'Música'],[/\b(escribi|escribir|journal)\b/,'Escribir'],
  [/\b(manualidad\w*|teji|tejer|pinte|pintar|dibuje|dibujar)\b/,'Manualidades'],[/\b(plantas|jardin|jardineria)\b/,'Plantas']];
const MD_PEOPLE_SYN=[[/\b(mama|mami|mamita|madre)\b/,'Mamá'],[/\b(papa|papi|padre)\b/,'Papá'],[/\b(hermano|hermana|hermanos|hermanas)\b/,'Hermanos'],
  [/\b(novio|novia|pareja|esposo|esposa|amor)\b/,'Pareja'],[/\b(amiga|amigas|amigo|amigos|parche)\b/,'Amigas'],[/\b(familia|primos|primas|tios|tias|abuela|abuelo)\b/,'Familia'],[/\b(ninas|hanna|amina|gatas)\b/,'Las niñas']];
function mdAmounts(seg){const out=[];const re=/\$?\s?(\d{1,3}(?:[.,]\d{3})+|\d+)(?:\s?(mil|k|lucas|barras))?(?!\s?(min|minutos|hora|horas|h\b|am|pm|a m|p m|de la))/g;let m;
  while((m=re.exec(seg))){let v=+m[1].replace(/[.,]/g,'');if(m[2])v*=1000;if(v>=1000)out.push(v)}return out}
function mdOrig(raw,desc){const W=String(raw).split(/\s+/),n=desc.split(' ').length;for(let i=0;i+n<=W.length;i++){const sl=W.slice(i,i+n).join(' ').replace(/[.,;:!?¿¡]+$/,'');if(mdNorm(sl)===desc)return sl}return desc}
function mdDetect(text,r){
  const S=[],t=mdNorm(text),O=DAYS().opts,sk=new Set(r.sk||[]);
  const sentences=t.split(/(?<!\d)[.](?!\d)|[;\n!?]+| y luego | despues | tambien /).map(s=>s.trim()).filter(Boolean);
  // gastos
  sentences.forEach(s=>{if(!/\b(gaste|pague|compre|me costo|me salio|invert\w*|gastamos|pagamos)\b/.test(s))return;
    const parts=s.split(/ y (?=\D*\d)/);
    parts.forEach(p=>{const am=mdAmounts(p);if(!am.length)return;const v=am[0];
      let desc='';for(const m of p.matchAll(/\b(?:en|de|del|al|para|por)\s+(?:el |la |los |las |un |una |mi |mis |unos |unas )?([a-zñ][a-z0-9ñ ]{1,40}?)(?=\s+y\s|\s+con\s|\s+porque|\s+que\s|$|\s+\d)/g)){const c=m[1].replace(/\b(pesos|mil|lucas)\b/g,'').trim();if(c&&!/^(hoy|ayer|la manana|la tarde|la noche)$/.test(c)){desc=c;break}}
      if(!desc){const vb=p.match(/\b(?:compre|pague)\s+(?:el |la |los |las |un |una |unos |unas |mi )?([a-zñ][a-zñ ]{2,30}?)(?=\s+(?:de|por|en|a)\s|\s+\d|$)/);if(vb)desc=vb[1].trim()}
      let cat='';for(const [re,c] of MD_GASTO_CAT)if(re.test(p)){cat=c;break}
      if(!cat&&typeof autoCat==='function')cat=autoCat(desc,'gasto',v);
      if(!desc)desc=cat&&cat!=='otros'?catOf(cat).name:'Gasto del día';
      const k='g:'+v+':'+desc;if(sk.has(k))return;
      S.push({k,kind:'gasto',v,desc:(d0=>d0.charAt(0).toUpperCase()+d0.slice(1))(mdOrig(text,desc)),cat:cat||'otros'})})});
  // movimiento
  const nm=t.match(/(\d+)\s?(min|minutos)\b/),nh=t.match(/\b(\d+|una|media)\s?(hora|horas)\b/);
  const mins=nm?+nm[1]:nh?(nh[1]==='media'?30:nh[1]==='una'?60:+nh[1]*60):30;
  const mv=new Set();MD_MOVE_SYN.forEach(([re,n])=>{if(re.test(t))mv.add(n)});O.move.forEach(n=>{if(new RegExp('\\b'+mdNorm(n).replace(/[^a-z0-9 ]/g,'')+'\\b').test(t))mv.add(n)});
  mv.forEach(n=>{const k='m:'+n;if(sk.has(k)||r.move.some(x=>x.t===n))return;S.push({k,kind:'move',t:n,min:mins})});
  // tiempo para mí
  const me=new Set();MD_ME_SYN.forEach(([re,n])=>{if(re.test(t))me.add(n)});
  me.forEach(n=>{const k='e:'+n;if(sk.has(k)||r.me.includes(n))return;S.push({k,kind:'me',t:n})});
  // personas
  const pp=new Set();MD_PEOPLE_SYN.forEach(([re,n])=>{if(re.test(t))pp.add(n)});O.people.forEach(n=>{const q=mdNorm(n).replace(/[^a-z0-9 ]/g,'');if(q.length>2&&new RegExp('\\b'+q+'\\b').test(t))pp.add(n)});
  pp.forEach(n=>{const k='p:'+n;if(sk.has(k)||r.people.includes(n))return;S.push({k,kind:'people',t:n})});
  return S;
}
function mdSugText(s){
  if(s.kind==='gasto')return `💸 Detecté un gasto de <b>${money(s.v)}</b> en <b>${esc(s.desc)}</b>. ¿Lo sumo a tus gastos como <b>${esc(catOf(s.cat).name)}</b>?`;
  if(s.kind==='move')return `🏃‍♀️ Hiciste <b>${esc(s.t)}</b> (${s.min} min). ¿Lo anoto en tu movimiento?`;
  if(s.kind==='me')return `🌸 Te diste un tiempo para ti: <b>${esc(s.t)}</b>. ¿Lo anoto?`;
  return `💞 Nombraste a <b>${esc(s.t)}</b>. ¿Lo marco en tus personas de hoy?`;
}
function mdApply(r,s){
  if(s.kind==='gasto'){F().tx.push({id:uid(),created:Date.now(),type:'gasto',date:r.id,amount:s.v,currency:'COP',category:s.cat,account:(F().accounts||[])[0]||'',desc:s.desc,pf:'personal',src:'diario'});toast('💸 Gasto sumado a Finanzas')}
  else if(s.kind==='move')r.move.push({id:uid(),t:s.t,min:s.min});
  else if(s.kind==='me'){if(!r.me.includes(s.t))r.me.push(s.t)}
  else if(!r.people.includes(s.t))r.people.push(s.t);
  r.sk.push(s.k);
}

/* ---------- descubrimientos ---------- */
const MD_DOW_PL=['domingos','lunes','martes','miércoles','jueves','viernes','sábados'];
const mdAvg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const mdF=n=>n.toFixed(1).replace('.',',');
function mdEntries(from,to){return DAYS().items.filter(r=>r.mood&&(!from||r.id>=from)&&(!to||r.id<=to)).sort((a,b)=>a.id.localeCompare(b.id))}
function mdSpent(d){return F().tx.filter(x=>x.date===d&&x.type==='gasto'&&!['transfer','pago_tc'].includes(x.category)).reduce((a,x)=>a+(+x.amount||0),0)}
function midiaDiscoveries(from,to){
  const E=mdEntries(from,to),out=[];if(E.length<7)return out;
  const all=mdAvg(E.map(r=>r.mood));
  const cmp=(yes,no,min=3)=>yes.length>=min&&no.length>=min?[mdAvg(yes.map(r=>r.mood)),mdAvg(no.map(r=>r.mood))]:null;
  // día de la semana
  const by={};E.forEach(r=>{const w=parseISO(r.id).getDay();(by[w]=by[w]||[]).push(r.mood)});
  const W=Object.entries(by).filter(([,v])=>v.length>=2).map(([w,v])=>[+w,mdAvg(v)]).sort((a,b)=>b[1]-a[1]);
  if(W.length>=3&&W[0][1]-W[W.length-1][1]>=0.5)out.push({e:'☀️',t:`Los <b>${MD_DOW_PL[W[0][0]]}</b> son tus días más lindos (ánimo ${mdF(W[0][1])}). Los <b>${MD_DOW_PL[W[W.length-1][0]]}</b> vienen más cuesta arriba (${mdF(W[W.length-1][1])}).`,w:W[0][1]-W[W.length-1][1]});
  let c;
  if((c=cmp(E.filter(r=>r.move.length),E.filter(r=>!r.move.length)))&&c[0]-c[1]>=0.3)out.push({e:'💪',t:`Los días que te mueves tu ánimo promedio es <b>${mdF(c[0])}</b>, contra ${mdF(c[1])} cuando no. Tu cuerpo te habla.`,w:c[0]-c[1]});
  const sl=E.filter(r=>r.sleep);if((c=cmp(sl.filter(r=>r.sleep>=7),sl.filter(r=>r.sleep<7)))&&Math.abs(c[0]-c[1])>=0.3)out.push(c[0]>c[1]?{e:'😴',t:`Cuando duermes 7 horas o más, tu ánimo sube a <b>${mdF(c[0])}</b> (${mdF(c[1])} cuando duermes menos). Dormir bien es parte de tu trabajo.`,w:c[0]-c[1]}:{e:'😴',t:`Curioso: los días que duermes menos de 7 horas tu ánimo es ${mdF(c[1])} y con más sueño ${mdF(c[0])}. Vale la pena mirar qué pasa esos días.`,w:0.2});
  if((c=cmp(E.filter(r=>r.me.length),E.filter(r=>!r.me.length)))&&c[0]-c[1]>=0.3)out.push({e:'🌸',t:`Los días que te das <b>tiempo para ti</b> tu ánimo es ${mdF(c[0])}, contra ${mdF(c[1])} cuando no. No es un lujo: te sostiene.`,w:c[0]-c[1]});
  const P={};E.forEach(r=>r.people.forEach(p=>{(P[p]=P[p]||[]).push(r.mood)}));
  Object.entries(P).filter(([,v])=>v.length>=3).map(([p,v])=>[p,mdAvg(v)]).filter(([,a])=>a-all>=0.4).sort((a,b)=>b[1]-a[1]).slice(0,2)
    .forEach(([p,a])=>out.push({e:'💞',t:`Los días que compartes con <b>${esc(p)}</b> tu ánimo sube a ${mdF(a)} (tu promedio es ${mdF(all)}).`,w:a-all}));
  const tk=E.map(r=>{const L=T().items.filter(x=>x.date===r.id);return {r,n:L.length,ok:L.length?L.filter(x=>x.done).length/L.length:0}}).filter(x=>x.n);
  if((c=cmp(tk.filter(x=>x.ok>=0.8).map(x=>x.r),tk.filter(x=>x.ok<0.8).map(x=>x.r)))&&Math.abs(c[0]-c[1])>=0.3)out.push(c[0]>c[1]?{e:'✅',t:`Cuando cumples casi todos tus pendientes tu ánimo es ${mdF(c[0])}, contra ${mdF(c[1])} cuando no. Planear menos cosas también cuenta.`,w:c[0]-c[1]}:{e:'✅',t:`Tu ánimo no depende de tachar todo: los días que no terminas tus pendientes estás en ${mdF(c[1])}, igual o mejor. Bien ahí.`,w:0.2});
  const low=E.filter(r=>r.mood<=2),hi=E.filter(r=>r.mood>=3);
  if(low.length>=3&&hi.length>=3){const a=mdAvg(low.map(r=>mdSpent(r.id))),b=mdAvg(hi.map(r=>mdSpent(r.id)));if(a>b*1.3&&a-b>20000)out.push({e:'💸',t:`Los días difíciles gastas en promedio <b>${money(Math.round(a))}</b>, más que los demás días (${money(Math.round(b))}). Puede ser una forma de consolarte; vale la pena notarlo con cariño.`,w:0.6})}
  if((c=cmp(E.filter(r=>r.grat.some(g=>g.trim())),E.filter(r=>!r.grat.some(g=>g.trim()))))&&c[0]-c[1]>=0.3)out.push({e:'🙏',t:`Los días que anotas tus gratitudes tu ánimo es ${mdF(c[0])}, contra ${mdF(c[1])}.`,w:c[0]-c[1]});
  return out.sort((a,b)=>b.w-a.w);
}

/* ---------- Inicio: tarjeta corta ---------- */
function midiaCardHTML(){
  const t=today(),r=mdGet(t),n=mdDone(r),D=midiaDiscoveries(addDays(t,-60),t)[0];
  return `<div class="panel md-card">
    <div class="md-card-top"><div><div class="md-kick">🌿 Mi día · ${mdDayLine(t)}</div><div class="md-q">¿Cómo te sientes hoy?</div></div>
      <button class="btn sm" id="mdOpen">${n?`${n}/6 · Completar`:'Llenar mi día'} ›</button></div>
    <div class="md-moods sm">${MD_MOODS.map((m,i)=>`<button data-mdmood="${i+1}" class="${r&&r.mood===i+1?'on':''}" title="${m[1]}"><span>${m[0]}</span><small>${m[1]}</small></button>`).join('')}</div>
    ${D?`<div class="md-disc-mini">${D.e} ${D.t}</div>`:''}
  </div>`;
}
function bindMidiaCard(el){
  const o=$('#mdOpen',el);if(o)o.onclick=()=>{ui.mdDay=today();ui.mdTab='hoy';setTab('midia')};
  $$('[data-mdmood]',el).forEach(b=>b.onclick=()=>{const r=mdRec(today()),v=+b.dataset.mdmood;r.mood=r.mood===v?0:v;r.upd=Date.now();save();
    $$('[data-mdmood]',el).forEach(x=>x.classList.toggle('on',+x.dataset.mdmood===r.mood));if(r.mood)toast(`${MD_MOODS[r.mood-1][0]} Anotado. ¿Completas tu día?`)});
}

/* ---------- la sección ---------- */
RENDER.midia=function(){
  const el=$('#sec-midia');if(!el)return;const tab=ui.mdTab||'hoy';
  el.innerHTML=`<div class="seg md-tabs">${[['hoy','🌿 Hoy'],['vida','✨ Mi vida'],['anio','🎯 Mi año']].map(([k,l])=>`<button data-mdt="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>
    <div id="mdBody"></div>`;
  $$('[data-mdt]',el).forEach(b=>b.onclick=()=>{ui.mdTab=b.dataset.mdt;saveUI();RENDER.midia()});
  ({hoy:mdHoy,vida:mdVida,anio:mdAnio})[tab]($('#mdBody',el));
};
function mdChips(group,sel,extra=''){
  return DAYS().opts[group].map(n=>`<button class="md-chip ${sel.includes(n)?'on':''}" data-mdc="${group}" data-v="${esc(n)}">${esc(n)}</button>`).join('')+
    `<button class="md-chip add" data-mdadd="${group}" title="Agregar otra opción">＋</button>${extra}`;
}
function mdHoy(box){
  const d=ui.mdDay||today(),t=today(),r=mdGet(d)||{mood:0,sleep:0,move:[],me:[],people:[],grat:['','',''],journal:'',sk:[]},n=mdDone(mdGet(d));
  const name=d===t?'Hoy':d===addDays(t,-1)?'Ayer':cap(fmtWeekday(d));
  const sug=(r.journal||'').trim()?mdDetect(r.journal,r):[];
  const mEnd=parseISO(addDays(d,1)).getDate()===1||parseISO(addDays(d,2)).getDate()===1,mk=d.slice(0,7),mref=DAYS().months.find(x=>x.id===mk);
  box.innerHTML=`
  <div class="md-head"><button class="btn icon sm" id="mdPrev">‹</button><div><h2>${name} · ${fmtLong(d).replace(/^[^,]+,\s*/,'')}</h2><div class="small muted">${mdDayLine(d)} · ${n}/6 listos</div></div><button class="btn icon sm" id="mdNext" ${d>=t?'disabled':''}>›</button>${d!==t?'<button class="btn sm" id="mdToday">Hoy</button>':''}</div>
  ${mEnd&&!(mref&&mref.text)?`<div class="md-note">🗓️ Se acaba el mes. <button class="link" id="mdGoMonth">Escribe tu reflexión del mes ›</button></div>`:''}
  <div class="md-grid">
    <div class="panel md-box md-wide"><h3>¿Cómo te sentiste?</h3>
      <div class="md-moods">${MD_MOODS.map((m,i)=>`<button data-mood="${i+1}" class="${r.mood===i+1?'on':''}"><span>${m[0]}</span><small>${m[1]}</small></button>`).join('')}</div></div>
    <div class="panel md-box"><h3>😴 Sueño</h3><div class="md-chips">${[4,5,6,7,8,9,10].map(h=>`<button class="md-chip ${r.sleep===h?'on':''}" data-sleep="${h}">${h===10?'10+':h} h</button>`).join('')}</div></div>
    <div class="panel md-box"><h3>🏃‍♀️ Movimiento</h3><div class="md-chips">${mdChips('move',r.move.map(x=>x.t))}</div>
      ${r.move.length?`<div class="md-mins">${r.move.map(x=>`<div class="md-min"><span>${esc(x.t)}</span><input type="number" inputmode="numeric" min="0" step="5" value="${x.min||''}" data-mvmin="${x.id}"> min<button data-mvdel="${x.id}" title="Quitar">✕</button></div>`).join('')}</div>`:''}</div>
    <div class="panel md-box"><h3>🌸 Tiempo para mí</h3><div class="md-chips">${mdChips('me',r.me)}</div></div>
    <div class="panel md-box"><h3>💞 Con quién compartí</h3><div class="md-chips">${mdChips('people',r.people)}</div></div>
    <div class="panel md-box md-wide"><h3>🙏 Hoy agradezco</h3>${[0,1,2].map(i=>`<div class="md-grat"><span>${i+1}.</span><input type="text" data-grat="${i}" value="${esc(r.grat[i]||'')}" placeholder="${['Algo que me hizo sonreír…','Alguien que me hizo bien…','Algo de mí que celebro…'][i]}"></div>`).join('')}</div>
    <div class="panel md-box md-wide"><div class="md-jh"><h3>📖 Querido diario</h3><span class="small muted">Escribe libre o dicta</span>${VSR?`<button class="vz-inl md-mic" id="mdMic" type="button" title="Dictar">${ic('mic')}</button>`:''}</div>
      <textarea id="mdJ" rows="5" placeholder="Ej: Hoy gasté 8.500 en el súper, fui a pilates 45 minutos y almorcé con mi mamá…">${esc(r.journal||'')}</textarea>
      <div class="small muted" style="margin-top:6px">DanniOS lee lo que escribes y te pregunta si quieres sumar gastos, movimiento, tiempo para ti o personas.</div>
      <div id="mdSug">${sug.map((s,i)=>`<div class="md-sug"><div>${mdSugText(s)}</div><div class="md-sug-b"><button class="btn sm primary" data-sok="${i}">Sí, súmalo</button><button class="btn sm" data-sno="${i}">No</button></div></div>`).join('')}</div></div>
  </div>`;
  const go=v=>{ui.mdDay=v;mdHoy(box)};
  $('#mdPrev').onclick=()=>go(addDays(d,-1));$('#mdNext').onclick=()=>d<t&&go(addDays(d,1));if($('#mdToday'))$('#mdToday').onclick=()=>go(t);
  if($('#mdGoMonth'))$('#mdGoMonth').onclick=()=>{ui.mdTab='anio';RENDER.midia()};
  const R=()=>{const x=mdRec(d);x.upd=Date.now();return x};
  $$('[data-mood]',box).forEach(b=>b.onclick=()=>{const x=R(),v=+b.dataset.mood;x.mood=x.mood===v?0:v;save();mdHoy(box)});
  $$('[data-sleep]',box).forEach(b=>b.onclick=()=>{const x=R(),v=+b.dataset.sleep;x.sleep=x.sleep===v?0:v;save();mdHoy(box)});
  $$('[data-mdc]',box).forEach(b=>b.onclick=()=>{const x=R(),g=b.dataset.mdc,v=b.dataset.v;
    if(g==='move'){const i=x.move.findIndex(m=>m.t===v);if(i>=0)x.move.splice(i,1);else x.move.push({id:uid(),t:v,min:30})}
    else{const i=x[g].indexOf(v);if(i>=0)x[g].splice(i,1);else x[g].push(v)}save();mdHoy(box)});
  $$('[data-mdadd]',box).forEach(b=>b.onclick=()=>{const g=b.dataset.mdadd,v=(prompt({move:'¿Qué otro movimiento quieres agregar?',me:'¿Qué otra cosa haces para ti?',people:'¿A quién quieres agregar?'}[g])||'').trim();
    if(!v)return;const O=DAYS().opts[g];if(!O.includes(v))O.push(v);const x=R();if(g==='move'){if(!x.move.some(m=>m.t===v))x.move.push({id:uid(),t:v,min:30})}else if(!x[g].includes(v))x[g].push(v);save();mdHoy(box)});
  $$('[data-mvmin]',box).forEach(i=>i.onchange=()=>{const x=R(),m=x.move.find(y=>y.id===i.dataset.mvmin);if(m){m.min=Math.max(0,+i.value||0);save()}});
  $$('[data-mvdel]',box).forEach(b=>b.onclick=()=>{const x=R();x.move=x.move.filter(y=>y.id!==b.dataset.mvdel);save();mdHoy(box)});
  $$('[data-grat]',box).forEach(i=>i.oninput=()=>{const x=R();x.grat[+i.dataset.grat]=i.value;clearTimeout(window._mdg);window._mdg=setTimeout(save,500)});
  const J=$('#mdJ');let jt;
  const sugRefresh=()=>{const x=mdGet(d);const S=x&&(x.journal||'').trim()?mdDetect(x.journal,x):[];$('#mdSug').innerHTML=S.map((s,i)=>`<div class="md-sug"><div>${mdSugText(s)}</div><div class="md-sug-b"><button class="btn sm primary" data-sok="${i}">Sí, súmalo</button><button class="btn sm" data-sno="${i}">No</button></div></div>`).join('');bindSug(S)};
  const bindSug=S=>{$$('[data-sok]',box).forEach(b=>b.onclick=()=>{const x=R();mdApply(x,S[+b.dataset.sok]);save();mdHoy(box)});
    $$('[data-sno]',box).forEach(b=>b.onclick=()=>{const x=R();x.sk.push(S[+b.dataset.sno].k);save();sugRefresh()})};
  bindSug(sug);
  let lastJ=J.value;J.oninput=()=>{const x=R();x.journal=J.value;clearTimeout(jt);jt=setTimeout(()=>{save();if(J.value!==lastJ){lastJ=J.value;sugRefresh()}},900)};
  J.onblur=()=>{clearTimeout(jt);save();if(J.value!==lastJ){lastJ=J.value;setTimeout(sugRefresh,180)}};
  const mic=$('#mdMic');if(mic)mic.onclick=()=>mdDictate(J,mic);
}
let mdRecog=null;
function mdDictate(J,btn){
  if(mdRecog){mdRecog.stop();return}
  try{const r=new VSR();r.lang='es-CO';r.continuous=true;r.interimResults=false;
    r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){J.value=(J.value.trim()+' '+e.results[i][0].transcript.trim()).trim();J.dispatchEvent(new Event('input'))}};
    r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){toast('Usa el 🎤 del teclado para dictar aquí');J.focus()}};
    r.onend=()=>{mdRecog=null;btn.classList.remove('rec');J.dispatchEvent(new Event('blur'))};
    mdRecog=r;btn.classList.add('rec');r.start();toast('🎙️ Te escucho… toca el micrófono para terminar')}catch(_){toast('Usa el 🎤 del teclado para dictar aquí');J.focus()}
}
function mdVida(box){
  const t=today(),rg=ui.mdRange||'30',from=rg==='mes'?t.slice(0,8)+'01':rg==='30'?addDays(t,-29):'';
  const items=DAYS().items.filter(r=>mdHas(r)&&(!from||r.id>=from)&&r.id<=t),E=items.filter(r=>r.mood);
  const mood=mdAvg(E.map(r=>r.mood)),sl=items.filter(r=>r.sleep),mv=items.reduce((a,r)=>a+r.move.reduce((b,m)=>b+(+m.min||0),0),0),meD=items.filter(r=>r.me.length).length;
  const tx=F().tx.filter(x=>(!from||x.date>=from)&&x.date<=t&&!['transfer','pago_tc'].includes(x.category)),inc=tx.filter(x=>x.type==='ingreso').reduce((a,x)=>a+(+x.amount||0),0),exp=tx.filter(x=>x.type==='gasto').reduce((a,x)=>a+(+x.amount||0),0);
  const cnt=(f)=>{const c={};items.forEach(r=>f(r).forEach(k=>c[k]=(c[k]||0)+1));return Object.entries(c).sort((a,b)=>b[1]-a[1])};
  const mvBy={};items.forEach(r=>r.move.forEach(m=>mvBy[m.t]=(mvBy[m.t]||0)+(+m.min||0)));const mvL=Object.entries(mvBy).sort((a,b)=>b[1]-a[1]),mvMax=mvL.length?mvL[0][1]:1;
  const days=rg==='todo'?Math.min(90,Math.max(14,E.length?daysBetween(E[0].id,t)+1:14)):(rg==='mes'?daysBetween(from,t)+1:30);
  const series=[...Array(days)].map((_,i)=>{const d=addDays(t,i-days+1),r=mdGet(d);return {d,m:r&&r.mood||0}});
  const D=midiaDiscoveries(from||'',t);
  const top=(L,emp)=>L.length?L.slice(0,4).map(([k,v])=>`<div class="md-top"><span>${esc(k)}</span><b>${v} ${v===1?'día':'días'}</b></div>`).join(''):`<div class="small muted">${emp}</div>`;
  box.innerHTML=`
  <div class="md-vh"><h2>Lo que tus días <em>dicen de ti</em></h2><div class="seg">${[['mes','Este mes'],['30','Últimos 30 días'],['todo','Todo']].map(([k,l])=>`<button data-rg="${k}" class="${rg===k?'on':''}">${l}</button>`).join('')}</div></div>
  <div class="md-stats">
    <div class="md-st"><b>${items.length}</b><small>días anotados</small></div>
    <div class="md-st"><b>${E.length?MD_MOODS[Math.round(mood)-1][0]+' '+mdF(mood):'—'}</b><small>ánimo promedio</small></div>
    <div class="md-st"><b>${sl.length?mdF(mdAvg(sl.map(r=>r.sleep)))+' h':'—'}</b><small>sueño promedio</small></div>
    <div class="md-st"><b>${mv}</b><small>min de movimiento</small></div>
    <div class="md-st"><b>${meD}</b><small>días con tiempo para ti</small></div>
    <div class="md-st"><b class="${inc-exp<0?'neg':''}">${money(inc-exp)}</b><small>balance (ingresos − gastos)</small></div>
  </div>
  <div class="panel"><h3 class="md-h3">Tu ánimo día a día</h3>
    <div class="md-chart">${series.map(s=>`<div class="md-bar" title="${fmtShort(s.d)}${s.m?' · '+MD_MOODS[s.m-1][1]:''}"><i style="height:${s.m?s.m*20:4}%;${s.m?`background:var(--md${s.m})`:'opacity:.25'}"></i></div>`).join('')}</div>
    <div class="md-chart-l small muted"><span>${fmtShort(series[0].d)}</span><span>${MD_MOODS.map(m=>m[0]).join(' ')}</span><span>hoy</span></div></div>
  <div class="panel md-disc"><h3 class="md-h3">✨ Descubrimientos <span class="small muted">patrones de tu vida</span></h3>
    ${D.length?D.map(x=>`<div class="md-d"><span>${x.e}</span><div>${x.t}</div></div>`).join(''):`<div class="small muted">${E.length<7?`Cuando anotes tu ánimo al menos 7 días (llevas ${E.length}), aquí aparecerán tus patrones: qué días te sientes mejor, qué te sube el ánimo y qué te lo baja.`:'Todavía no aparece un patrón claro. Sigue anotando: entre más días, más precisos.'}</div>`}</div>
  <div class="md-three">
    <div class="panel"><h3 class="md-h3">🏃‍♀️ Tu movimiento</h3>${mvL.length?mvL.slice(0,6).map(([k,v])=>`<div class="md-mvr"><span>${esc(k)}</span><div><i style="width:${Math.max(6,v/mvMax*100)}%"></i></div><b>${v} min</b></div>`).join(''):'<div class="small muted">Aún no registras movimiento.</div>'}</div>
    <div class="panel"><h3 class="md-h3">🌸 Lo que haces para ti</h3>${top(cnt(r=>r.me),'Aún no registras tiempo para ti.')}</div>
    <div class="panel"><h3 class="md-h3">💞 Con quién compartes</h3>${top(cnt(r=>r.people),'Aún no registras personas.')}</div>
  </div>`;
  $$('[data-rg]',box).forEach(b=>b.onclick=()=>{ui.mdRange=b.dataset.rg;saveUI();mdVida(box)});
}
function mdAnio(box){
  const t=today(),y=t.slice(0,4),G=DAYS().goals.filter(g=>g.y===y),mk=t.slice(0,7),M=DAYS().months.slice().sort((a,b)=>b.id.localeCompare(a.id)),cur=DAYS().months.find(x=>x.id===mk);
  const gr=DAYS().items.filter(r=>r.id.startsWith(y)).reduce((a,r)=>a+r.grat.filter(g=>g.trim()).length,0);
  const mName=k=>{const d=parseISO(k+'-01');return cap(d.toLocaleDateString('es-CO',{month:'long',year:'numeric'}))};
  box.innerHTML=`
  <div class="panel"><h3 class="md-h3">🎯 Mis 3 objetivos de ${y}</h3><div class="small muted" style="margin-bottom:10px">Pocos y claros. Vuelve a ellos cada mes.</div>
    ${[0,1,2].map(i=>{const g=G[i]||{};return `<div class="md-goal ${g.done?'done':''}"><button class="check" data-gdone="${i}" ${g.text?'':'disabled'} title="Marcar como cumplido">✓</button><input type="text" data-goal="${i}" value="${esc(g.text||'')}" placeholder="${['Ej: Cuidar mi descanso y dormir 7 horas','Ej: Hacer crecer Wë Wellnëss','Ej: Ahorrar el 10% de lo que gano'][i]}"></div>`}).join('')}</div>
  <div class="panel"><h3 class="md-h3">🗓️ Reflexión de ${mName(mk)}</h3>
    <div class="small muted" style="margin-bottom:8px">¿Qué aprendiste este mes? ¿De qué te sientes orgullosa? ¿Qué quieres soltar y qué quieres llevar al próximo mes?</div>
    <textarea id="mdMonth" rows="5" placeholder="Escribe con calma…">${esc(cur&&cur.text||'')}</textarea>
    <div class="small muted" style="margin-top:8px">🙏 Llevas <b>${gr}</b> ${gr===1?'gratitud anotada':'gratitudes anotadas'} en ${y}.</div></div>
  ${M.filter(x=>x.id!==mk&&x.text).length?`<div class="panel"><h3 class="md-h3">📚 Meses anteriores</h3>${M.filter(x=>x.id!==mk&&x.text).map(x=>`<details class="md-past"><summary>${mName(x.id)}</summary><div>${esc(x.text).replace(/\n/g,'<br>')}</div></details>`).join('')}</div>`:''}`;
  $$('[data-goal]',box).forEach(i=>i.onchange=()=>{const k=+i.dataset.goal;let L=DAYS().goals.filter(g=>g.y===y);let g=L[k];
    if(!g){g={id:uid(),y,text:'',done:false};DAYS().goals.push(g)}g.text=i.value.trim();save();mdAnio(box)});
  $$('[data-gdone]',box).forEach(b=>b.onclick=()=>{const g=DAYS().goals.filter(x=>x.y===y)[+b.dataset.gdone];if(g){g.done=!g.done;save();mdAnio(box);if(g.done)toast('🎉 ¡Objetivo cumplido!')}});
  const ta=$('#mdMonth');ta.oninput=()=>{let m=DAYS().months.find(x=>x.id===mk);if(!m){m={id:mk,text:''};DAYS().months.push(m)}m.text=ta.value;m.upd=Date.now();clearTimeout(window._mdm);window._mdm=setTimeout(save,600)};
}

/* ---------- para el informe semanal ---------- */
function midiaWeekHTML(a,b){
  const I=DAYS().items.filter(r=>r.id>=a&&r.id<=b&&mdHas(r));if(!I.length)return '';
  const E=I.filter(r=>r.mood),mv=I.reduce((s,r)=>s+r.move.reduce((x,m)=>x+(+m.min||0),0),0),sl=I.filter(r=>r.sleep),g=I.reduce((s,r)=>s+r.grat.filter(x=>x.trim()).length,0);
  const D=midiaDiscoveries(addDays(b,-60),b).slice(0,2);
  return `<div class="subhead">🌿 Mi día esta semana</div>
    <div class="md-stats wk"><div class="md-st"><b>${I.length}/7</b><small>días anotados</small></div><div class="md-st"><b>${E.length?MD_MOODS[Math.round(mdAvg(E.map(r=>r.mood)))-1][0]+' '+mdF(mdAvg(E.map(r=>r.mood))):'—'}</b><small>ánimo promedio</small></div>
      <div class="md-st"><b>${sl.length?mdF(mdAvg(sl.map(r=>r.sleep)))+' h':'—'}</b><small>sueño promedio</small></div><div class="md-st"><b>${mv}</b><small>min de movimiento</small></div><div class="md-st"><b>${g}</b><small>gratitudes</small></div></div>
    ${D.length?`<div class="md-disc wk">${D.map(x=>`<div class="md-d"><span>${x.e}</span><div>${x.t}</div></div>`).join('')}</div>`:''}`;
}
