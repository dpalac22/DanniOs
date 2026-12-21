/* =========================================================
   AVISOS CON DANNIOS CERRADO
   DanniOS deja en tu carpeta de respaldos el archivo «DanniOS-avisos.json»
   con los avisos de los próximos 30 días. El ayudante que instala la app
   DanniOS del Mac lo revisa cada minuto y te avisa, aunque Chrome esté cerrado.
   Todo ocurre dentro de tu Mac.
   ========================================================= */
const pad2=n=>String(n).padStart(2,'0');
const localStamp=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
const atOf=(day,hm,deltaMin=0)=>{const [h,m]=String(hm||'08:00').split(':').map(Number);const d=parseISO(day);d.setHours(h,(m||0)+deltaMin,0,0);return d};
let macTestPending=null;
/* ---------- "No olvides": lo que sigue pendiente, a varias horas del día ---------- */
const NUDGE_SETS={tres:['11:00','15:00','19:00'],cuatro:['09:00','12:00','15:00','18:00'],dos:['12:00','18:00'],seis:['09:00','11:00','13:00','15:00','17:00','19:00']};
const NUDGE=()=>{const S=state.settings.notif;if(!S.nudge)S.nudge={on:true,set:'tres'};return S.nudge};
const nudgeTimes=()=>NUDGE_SETS[NUDGE().set]||NUDGE_SETS.tres;
/* pendientes sin terminar hasta el día d (incluye los atrasados de días anteriores y las notas "para recordar") */
function nudgeItems(d){
  const P=T().items.filter(x=>!x.done&&!x.missed&&x.date&&x.date<=d).sort((a,b)=>(b.prio?1:0)-(a.prio?1:0)||a.date.localeCompare(b.date)||(a.time||'99').localeCompare(b.time||'99'));
  const N=(state.notes.items||[]).filter(n=>!n.done&&n.remind&&n.remind<=d);
  return P.map(x=>`${x.prio?'⭐ ':''}${x.text}${x.date<d?` (desde el ${fmtShort(x.date)})`:x.time?` · ${fmtTime(x.time)}`:''}`).concat(N.map(n=>'📝 '+n.text.split('\n')[0].slice(0,60)));
}
function nudgeText(L){return L.slice(0,4).join(' · ')+(L.length>4?` y ${L.length-4} más`:'')}

function buildMacQueue(){
  const S=state.settings.notif,W=state.settings.weekly,gen=new Date();
  const base={v:1,app:'DanniOS',generated:localStamp(gen),on:!!(S.on&&S.mac),items:[]};
  if(macTestPending&&Date.now()-macTestPending<15*6e4)base.items.push({key:'test|'+macTestPending,at:localStamp(new Date(macTestPending)),until:localStamp(new Date(macTestPending+15*6e4)),title:'DanniOS ✿',body:'¡Funciona! Así te llegarán los avisos, aunque DanniOS esté cerrado.'});
  if(!base.on)return base;
  return withPf('all',()=>{
    const t=today(),end=addDays(t,31),now=Date.now(),I=base.items;
    const evs=eventsBetween(t,end).filter(remindable);
    const sent=getSent(),push=(key,at,until,title,body)=>{if(until.getTime()<now||sent[key])return;I.push({key,at:localStamp(at),until:localStamp(until),title:String(title).slice(0,120),body:String(body||'').slice(0,240)})};
    for(let i=0;i<=30;i++){
      const d=addDays(t,i),dn=addDays(d,1);
      // 1) resumen del día
      const todays=evs.filter(e=>e.date===d&&e.src!=='tarea'),pend=T().items.filter(x=>x.date===d&&!x.done).length;
      if(todays.length||pend){
        const parts=todays.slice(0,4).map(e=>`${e.time?fmtTime(e.time)+' ':''}${e.title}`);
        push('sum|'+d,atOf(d,S.hour),atOf(d,'23:59'),`Tu día · ${fmtLong(d)}`,`${todays.length?parts.join(' · ')+(todays.length>4?` y ${todays.length-4} más`:''):''}${pend?`${todays.length?' — ':''}${pend} pendiente${pend>1?'s':''} para hoy`:''}`);
      }
      // 2) el día anterior
      if(S.dayBefore){const tmr=evs.filter(e=>e.date===dn&&!['tarea','contenido','psico'].includes(e.src));
        if(tmr.length)push('prev|'+dn,atOf(d,S.hour),atOf(d,'23:59'),`Mañana tienes ${tmr.length} ${tmr.length===1?'cosa':'cosas'} importante${tmr.length>1?'s':''}`,tmr.slice(0,4).map(e=>`${e.time?fmtTime(e.time)+' ':''}${e.title}`).join(' · '))}
    }
    // 3) X minutos antes de lo que tiene hora
    evs.filter(e=>e.time).forEach(e=>{
      const k=`pre|${e.src}|${e.date}|${e.time}|${e.title}`,pf=Array.isArray(e.pf)?e.pf[0]:e.pf;
      push(k,atOf(e.date,e.time,-(+S.before||30)),atOf(e.date,e.time,10),e.src==='tarea'?`Pendiente: ${e.title}`:`${pf?pfOf(pf).emoji+' ':''}${SRC[e.src].l}: ${e.title}`,`${fmtTime(e.time)}${S.before>=60?` (en ${S.before/60} h)`:` (en ${S.before} min)`}${e.sub?' · '+String(e.sub).slice(0,60):''}`);
    });
    // 4) "No olvides": lo pendiente a varias horas del día; si el Mac estaba dormido, llega al despertar
    if(NUDGE().on){const H=nudgeTimes();for(let i=0;i<=30;i++){const d=addDays(t,i),L=nudgeItems(d);if(!L.length)continue;
      H.forEach((h,j)=>push(`nudge|${d}|${h}`,atOf(d,h),j<H.length-1?atOf(d,H[j+1],-1):atOf(d,'23:59'),`No olvides ✿ · ${L.length} pendiente${L.length>1?'s':''}`,nudgeText(L)))}}
    // 5) reporte de los viernes
    if(W.on)for(let i=0;i<=30;i++){const d=addDays(t,i);if(parseISO(d).getDay()===5)push('weekly|'+d,atOf(d,W.hour),atOf(d,'23:59'),'Tu reporte semanal está listo ✿','Abre DanniOS para ver cómo te fue esta semana y tus recomendaciones.')}
    I.sort((a,b)=>a.at.localeCompare(b.at));base.items=I.slice(0,800);
    return base;
  });
}
async function writeMacQueue(){
  if(!macDir||macPerm!=='granted')return false;
  try{await writeFile(macDir,'DanniOS-avisos.json',JSON.stringify(buildMacQueue(),null,1));state.meta.lastMacQueue=new Date().toISOString();return true}catch(e){return false}
}
let macHelperSeen=0;
async function readMacHelper(){
  if(!macDir||macPerm!=='granted')return 0;
  try{const f=await (await macDir.getFileHandle('DanniOS-ayudante.json')).getFile();const j=JSON.parse(await f.text()||'{}');macHelperSeen=Math.max(+j.t||0,0)||f.lastModified||0}catch(e){}
  return macHelperSeen;
}
const macHelperOK=()=>macHelperSeen>0&&Date.now()-macHelperSeen<5*60e3;
function macStatHTML(){
  if(macHelperOK()){const m=Math.max(0,Math.round((Date.now()-macHelperSeen)/60e3));
    return `<p class="small" style="margin:6px 0;color:var(--good)">✅ <b>El ayudante del Mac está funcionando</b> (revisó tus avisos ${m<1?'hace menos de un minuto':m===1?'hace 1 minuto':'hace '+m+' minutos'}).</p>`}
  return `<div class="small" style="margin:6px 0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--warn) 12%,transparent);line-height:1.6">
    ⚠️ <b>Todavía no veo al ayudante del Mac.</b> Mientras tanto, Chrome te sigue avisando con DanniOS abierto.<br>
    Revisa estas dos cosas:<br>
    1. Abre una vez la app <b>DanniOS 1.5</b> del Mac (la de Aplicaciones), y si el Mac pide permisos pulsa <b>Permitir</b>.<br>
    2. La carpeta del respaldo (<b>«${esc(macDir?macDir.name:'')}»</b>) <b>no puede estar</b> en Documentos, Escritorio, Descargas ni iCloud: macOS no deja que el ayudante lea esas carpetas. Pulsa <b>Cambiar carpeta</b>, luego <b>Comando ⌘ + Mayúscula ⇧ + H</b> (tu carpeta de inicio, la de la casita), crea una carpeta llamada <b>DanniOS</b> y selecciónala.
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn primary sm" id="nMacPick">📁 Cambiar carpeta</button><button class="btn sm" id="nMacChk">🔄 Volver a revisar</button></div></div>`;
}
function macAvisosHTML(){
  const S=state.settings.notif,ready=macDir&&macPerm==='granted';
  return `<div class="subhead">Avisos con DanniOS cerrado (Mac)</div>
    <label class="check-line"><input type="checkbox" id="nMac" ${S.mac?'checked':''} ${ready?'':'disabled'}> Que mi Mac me avise aunque DanniOS y Chrome estén cerrados</label>
    ${ready?`<p class="small muted" style="margin:6px 0">Necesita la app <b>DanniOS</b> del Mac (versión 1.5 o más nueva): al abrirla una vez, instala un pequeño ayudante que revisa tus avisos cada minuto. ${S.mac&&state.meta.lastMacQueue?`Avisos actualizados ${new Date(state.meta.lastMacQueue).toLocaleString('es-CO',{dateStyle:'medium',timeStyle:'short'})}.`:''}</p>
      ${S.mac?`<div id="nMacStat">${macStatHTML()}</div><button class="btn sm" id="nMacTest">Probar un aviso del Mac</button>`:''}`
    :!fsOK?`<p class="small muted" style="margin:6px 0">Para esto abre DanniOS con la app <b>DanniOS</b> del Mac o en <b>Google Chrome</b>: este navegador no permite guardar en una carpeta.</p>`
    :macDir?`<p class="small muted" style="margin:6px 0">Tu respaldo automático en la carpeta <b>«${esc(macDir.name)}»</b> está en pausa. Reactívalo para poder encender estos avisos.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary sm" id="nMacRe">🔓 Reactivar respaldo y avisos</button><button class="btn sm" id="nMacPick">📁 Elegir carpeta otra vez</button></div>`
    :`<p class="small muted" style="margin:6px 0">Los avisos viajan por la carpeta de <b>respaldo automático</b>. Al pulsar el botón, presiona <b>Comando ⌘ + Mayúscula ⇧ + H</b> (tu carpeta de inicio, la de la casita), crea una carpeta llamada <b>DanniOS</b> y selecciónala. No uses Documentos, Escritorio, Descargas ni iCloud: macOS no deja que el ayudante lea esas carpetas.</p>
      <button class="btn primary sm" id="nMacPick">📁 Elegir carpeta y activar avisos</button>`}`;
}
function bindMacAvisos(){
  const S=state.settings.notif;
  const after=async()=>{if(macDir&&macPerm==='granted'){S.mac=true;save();await writeMacQueue();render();toast('🔔 Listo: respaldo automático y avisos del Mac activados. Si aún no lo has hecho, abre la app DanniOS del Mac (1.5) una vez para instalar el ayudante.')}};
  if($('#nMacPick'))$('#nMacPick').onclick=async()=>{await chooseMacFolder();await after()};
  if($('#nMacRe'))$('#nMacRe').onclick=async()=>{await reactivateMac();await after()};
  const stat=()=>{const el=$('#nMacStat');if(el){el.innerHTML=macStatHTML();const p=$('#nMacPick',el)||el.querySelector('#nMacPick');if(p)p.onclick=async()=>{await chooseMacFolder();await after()};const c=el.querySelector('#nMacChk');if(c)c.onclick=async()=>{await writeMacQueue();await readMacHelper();stat();toast(macHelperOK()?'✅ El ayudante del Mac está funcionando':'Todavía no lo veo. Espera un minuto y vuelve a revisar.')}}};
  if(S.mac)readMacHelper().then(stat);
  if($('#nMac'))$('#nMac').onchange=async e=>{S.mac=e.target.checked;save();await writeMacQueue();RENDER.ajustes();toast(S.mac?'🔔 Listo. Si aún no lo has hecho, abre la app DanniOS del Mac (1.5) una vez para instalar el ayudante.':'Avisos con DanniOS cerrado: apagados')};
  if($('#nMacTest'))$('#nMacTest').onclick=async()=>{macTestPending=Date.now();const ok=await writeMacQueue();toast(ok?'Listo: en menos de un minuto debería llegarte un aviso de DanniOS. Puedes cerrar Chrome para comprobarlo.':'No pude escribir en la carpeta de respaldos. Revisa el respaldo automático en tu Mac.',ok?'':'bad',9000)};
}
