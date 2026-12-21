
/* =========================================================
   RECORDATORIOS (notificaciones del computador)
   Funcionan mientras DanniOS esté abierto en Chrome (puede estar en una pestaña de fondo).
   ========================================================= */
const SENTKEY='dannios_notified';
const notifPerm=()=>'Notification' in window?Notification.permission:'unsupported';
async function askNotifPermission(){
  if(!('Notification' in window))return 'unsupported';
  try{return await Notification.requestPermission()}catch(e){return 'denied'}
}
function getSent(){try{return JSON.parse(localStorage.getItem(SENTKEY)||'{}')}catch(e){return{}}}
function markSent(k){const s=getSent(),lim=Date.now()-20*864e5;for(const x in s)if(s[x]<lim)delete s[x];s[k]=Date.now();try{localStorage.setItem(SENTKEY,JSON.stringify(s))}catch(e){}}
function sendNotif(title,body,tag,go){
  // con el ayudante del Mac activo, el aviso del sistema lo manda el Mac (así no llega repetido)
  if(notifPerm()==='granted'&&!(state.settings.notif.mac&&macHelperOK()&&tag!=='test')){
    try{const n=new Notification(title,{body,tag,renotify:true});n.onclick=()=>{window.focus();if(go)go();n.close()}}catch(e){}
  }
  const el=toast(`🔔 <b>${esc(title)}</b><div style="margin-top:3px;opacity:.85">${esc(body)}</div>`,'',15000);
  if(go){el.style.cursor='pointer';el.onclick=()=>{go();el.remove()}}
  if(document.hidden){const o=document.title;document.title='🔔 '+title;const r=()=>{document.title=o;document.removeEventListener('visibilitychange',r)};document.addEventListener('visibilitychange',r)}
}
const minsOf=hm=>{const [h,m]=String(hm||'08:00').split(':').map(Number);return h*60+(m||0)};
function remindable(e){return !e.done&&!state.settings.notif.off.includes(e.src)}
function checkReminders(){
  if(!started||!isUnlocked())return;
  const S=state.settings.notif;if(!S.on)return;
  const now=new Date(),t=today(),tm=addDays(t,1),nowM=now.getHours()*60+now.getMinutes(),sent=getSent();
  const evs=eventsBetween(t,tm).filter(remindable);
  // 1) resumen del día
  if(nowM>=minsOf(S.hour)&&!sent['sum|'+t]){
    const todays=evs.filter(e=>e.date===t&&e.src!=='tarea'),pend=T().items.filter(x=>x.date===t&&!x.done).length;
    if(todays.length||pend){
      const parts=todays.slice(0,4).map(e=>`${e.time?fmtTime(e.time)+' ':''}${e.title}`);
      sendNotif(`Tu día · ${fmtLong(t)}`,`${todays.length?parts.join(' · ')+(todays.length>4?` y ${todays.length-4} más`:''):''}${pend?`${todays.length?' — ':''}${pend} pendiente${pend>1?'s':''} para hoy`:''}`,'sum',()=>setTab('inicio'));
    }
    markSent('sum|'+t);
  }
  // 2) un día antes (citas, las niñas, sesiones, marcas, empresas…)
  if(S.dayBefore&&nowM>=minsOf(S.hour)&&!sent['prev|'+tm]){
    const tmr=evs.filter(e=>e.date===tm&&!['tarea','contenido','psico'].includes(e.src));
    if(tmr.length)sendNotif(`Mañana tienes ${tmr.length} ${tmr.length===1?'cosa':'cosas'} importante${tmr.length>1?'s':''}`,tmr.slice(0,4).map(e=>`${e.time?fmtTime(e.time)+' ':''}${e.title}`).join(' · '),'prev',()=>{ui.calMonth=tm.slice(0,7);ui.calDay=tm;setTab('calendario')});
    markSent('prev|'+tm);
  }
  // 4) "No olvides": lo que sigue pendiente (también si te perdiste el aviso a la hora exacta)
  if(NUDGE().on){const H=nudgeTimes();H.forEach((h,j)=>{const k=`nudge|${t}|${h}`,next=j<H.length-1?minsOf(H[j+1]):24*60;
    if(nowM>=minsOf(h)&&nowM<next&&!sent[k]){const L=nudgeItems(t);if(L.length)sendNotif(`No olvides ✿ · ${L.length} pendiente${L.length>1?'s':''}`,nudgeText(L),'nudge',()=>{ui.taskDay=t;setTab('pendientes')});markSent(k)}})}
  // 3) X minutos antes de lo que tiene hora
  evs.filter(e=>e.date===t&&e.time).forEach(e=>{
    const diff=minsOf(e.time)-nowM,k=`pre|${e.src}|${e.date}|${e.time}|${e.title}`;
    if(diff<=+S.before&&diff>=-10&&!sent[k]){
      sendNotif(`${SRC[e.src].l}: ${e.title}`,`${diff>1?`En ${diff} minutos`:'Ahora'} · ${fmtTime(e.time)}${e.sub?' · '+String(e.sub).slice(0,60):''}`,k,e.go);markSent(k);
    }
  });
}
/* campana del encabezado */
function bellItems(){const t=today();return eventsBetween(t,addDays(t,1)).filter(e=>!e.done)}
function openBell(){
  const box=$('#bellBox');if(box.classList.contains('open')){box.classList.remove('open');return}
  const t=today(),L=bellItems(),pend=T().items.filter(x=>x.date===t&&!x.done&&!x.time).length;
  const grp=(d,lbl)=>{const g=L.filter(e=>e.date===d);return g.length?`<div class="subhead" style="margin:8px 10px 4px">${lbl}</div>${g.map((e,i)=>`<button data-bi="${L.indexOf(e)}"><i class="dot" style="--c:${evColor(e)}"></i><span style="flex:1;min-width:0">${esc(e.title)}</span><span class="tag">${e.time?fmtTime(e.time):SRC[e.src].l}</span></button>`).join('')}`:''};
  box.innerHTML=(L.length?grp(t,'Hoy')+grp(addDays(t,1),'Mañana'):'<div class="empty">Nada para hoy ni mañana 🌿</div>')+(pend?`<div class="small muted" style="padding:6px 10px">+ ${pend} pendientes sin hora para hoy</div>`:'')+
    `<div style="border-top:1px solid var(--line);margin-top:6px;padding:8px 10px 4px;display:flex;justify-content:space-between;align-items:center"><span class="small muted">${notifStatusText()}</span><button class="link small" id="bellCfg">Configurar</button></div>`;
  box.classList.add('open');
  $$('[data-bi]',box).forEach(b=>b.onclick=()=>{box.classList.remove('open');L[+b.dataset.bi].go()});
  $('#bellCfg').onclick=()=>{box.classList.remove('open');setTab('ajustes');setTimeout(()=>{const p=$('#notifPanel');if(p)p.scrollIntoView({behavior:'smooth'})},80)};
}
function notifStatusText(){
  if(!state.settings.notif.on)return 'Recordatorios apagados';
  const p=notifPerm();return p==='granted'?'🔔 Avisos en tu computador activos':p==='unsupported'?'Avisos dentro de DanniOS':'Avisos solo dentro de DanniOS';
}
function notifPanelHTML(){
  const S=state.settings.notif,W=state.settings.weekly,p=notifPerm();
  return `<div class="panel" id="notifPanel">
    <h3>🔔 Recordatorios y reporte semanal</h3>
    <label class="check-line"><input type="checkbox" id="nOn" ${S.on?'checked':''}> Avisarme de las cosas con fecha (citas, las niñas, sesiones, marcas, empresas, eventos y tareas con hora)</label>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0">
      ${p==='granted'?'<span class="pill" style="--c:#16a34a">Notificaciones del computador permitidas ✓</span>':p==='denied'?'<span class="pill" style="--c:#ef4444">Chrome tiene bloqueadas las notificaciones</span>':p==='unsupported'?'<span class="pill">Este navegador no permite notificaciones</span>':'<button class="btn primary sm" id="nAsk">Permitir notificaciones en el computador</button>'}
      <button class="btn sm" id="nTest">Probar un aviso</button></div>
    ${p==='denied'?`<p class="small muted" style="margin-top:0">Para activarlas: haz clic en el ícono a la izquierda de la barra de direcciones de Chrome → Notificaciones → Permitir, y recarga DanniOS.</p>`:''}
    <div class="grid3">
      <label class="field">Avisar antes de lo que tiene hora<select id="nBefore">${opts([[10,'10 minutos'],[15,'15 minutos'],[30,'30 minutos'],[60,'1 hora'],[120,'2 horas']],S.before)}</select></label>
      <label class="field">Resumen del día a las<input type="time" id="nHour" value="${S.hour}"></label>
      <label class="field">&nbsp;<span class="check-line"><input type="checkbox" id="nPrev" ${S.dayBefore?'checked':''}> Avisarme el día anterior</span></label>
    </div>
    <div class="subhead">No olvides</div>
    <label class="check-line"><input type="checkbox" id="nNud" ${NUDGE().on?'checked':''}> Recordarme lo que sigue pendiente (tareas sin hacer, atrasadas y notas para recordar), aunque me haya perdido el aviso a su hora</label>
    <label class="field" style="max-width:360px;margin-top:8px">¿Cuántas veces al día?<select id="nNudSet">${opts([['dos','2 veces (12 m. y 6 p. m.)'],['tres','3 veces (11 a. m., 3 p. m. y 7 p. m.)'],['cuatro','4 veces (9 a. m., 12 m., 3 p. m. y 6 p. m.)'],['seis','Cada 2 horas (9 a. m. a 7 p. m.)']],NUDGE().set)}</select></label>
    <div class="subhead">Avisarme de</div>
    <div class="fchips">${Object.entries(SRC).map(([k,s])=>`<button class="fchip ${S.off.includes(k)?'':'on'}" data-nsrc="${k}" style="--c:${s.c}"><i class="dot" style="--c:${s.c}"></i>${s.l}</button>`).join('')}</div>
    ${macAvisosHTML()}
    <div class="subhead">Reporte semanal</div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><label class="check-line"><input type="checkbox" id="wOn" ${W.on?'checked':''}> Prepararlo cada <b>viernes</b> a las</label><input type="time" id="wHour" value="${W.hour}" style="padding:6px 9px"></div>
    <p class="small muted" style="margin-bottom:0">💡 Los avisos llegan mientras DanniOS esté abierto en Chrome, aunque sea en otra pestaña o con la ventana minimizada. Te recomiendo <b>fijar la pestaña</b> (clic derecho sobre la pestaña → Fijar). En el Mac, revisa también que Chrome tenga permiso en <i>Configuración del Sistema → Notificaciones → Google Chrome</i>.</p>
  </div>`;
}
function bindNotifPanel(){
  const S=state.settings.notif,W=state.settings.weekly,re=()=>{save();RENDER.ajustes()};
  $('#nOn').onchange=e=>{S.on=e.target.checked;re()};
  if($('#nAsk'))$('#nAsk').onclick=async()=>{const r=await askNotifPermission();toast(r==='granted'?'✅ Listo, te avisaré en el computador':'Chrome no dio el permiso. Los avisos seguirán apareciendo dentro de DanniOS.',r==='granted'?'':'bad');RENDER.ajustes()};
  $('#nTest').onclick=()=>sendNotif('Así se verán tus recordatorios','Ejemplo: Cita de Ginecología en 30 minutos · 9:30 a. m.','test');
  $('#nBefore').onchange=e=>{S.before=+e.target.value;save()};
  $('#nHour').onchange=e=>{S.hour=e.target.value||'08:00';save()};
  $('#nPrev').onchange=e=>{S.dayBefore=e.target.checked;save()};
  $$('[data-nsrc]').forEach(b=>b.onclick=()=>{const k=b.dataset.nsrc;S.off=S.off.includes(k)?S.off.filter(x=>x!==k):[...S.off,k];re()});
  $('#wOn').onchange=e=>{W.on=e.target.checked;save()};
  bindMacAvisos();
  $('#nNud').onchange=e=>{NUDGE().on=e.target.checked;save()};
  $('#nNudSet').onchange=e=>{NUDGE().set=e.target.value;save()};
  $('#wHour').onchange=e=>{W.hour=e.target.value||'17:00';save()};
}