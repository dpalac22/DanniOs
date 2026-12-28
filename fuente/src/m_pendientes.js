
/* =========================================================
   PENDIENTES (divididos por áreas)
   ========================================================= */
const T=()=>state.tasks;
const DEFAULT_AREAS=[
  {id:'goto',name:'Go-To',color:'#f97316',emoji:'🚀'},
  {id:'wewellness',name:'Wë Wellnëss',color:'#7a5af0',emoji:'🌿'},
  {id:'personal',name:'Personal',color:'#ec4899',emoji:'💗'},
  {id:'casa',name:'Casa',color:'#14b8a6',emoji:'🏠'},
  {id:'ninas',name:'Niñas',color:'#f59e0b',emoji:'🐾'},
  {id:'redes',name:'Redes Sociales',color:'#3b82f6',emoji:'📱'},
];
const AREAS=()=>{if(!Array.isArray(T().areas)||!T().areas.length)T().areas=DEFAULT_AREAS.map(a=>({...a}));return T().areas};
const NO_AREA={id:'',name:'Sin área',color:'#94a3b8',emoji:'📌'};
const areaOf=id=>AREAS().find(a=>a.id===id)||NO_AREA;
function carryOver(){
  const t=today();recurEnsure(t,addDays(t,14));if(linkedSync())save();
  if(!T().autoCarry)return 0;let n=0;
  T().items.forEach(x=>{if(!x.done&&!x.missed&&x.date<t){
    // una recurrente que ya tiene su vez de hoy no se duplica: queda como "no se hizo" en su día
    if(x.recId&&T().items.some(y=>y!==x&&y.recId===x.recId&&y.date===t)){x.missed=true;return}
    if(!x.origDate)x.origDate=x.date;x.date=t;n++}});
  if(n)save();return n;
}
function areaSelectHTML(x){return `<select class="area-sel" data-area title="Cambiar área" style="--c:${areaOf(x.area).color}"><option value="">📌 Sin área</option>${AREAS().map(a=>`<option value="${a.id}" ${a.id===x.area?'selected':''}>${a.emoji} ${esc(a.name)}</option>`).join('')}</select>`}
/* preferencias de la vista (secciones abiertas/cerradas, modo calma) */
const TVKEY='dannios_taskview';
const TV=(()=>{let v={};try{v=JSON.parse(localStorage.getItem(TVKEY)||'{}')}catch(e){}v.closed=v.closed||{};return v})();
const saveTV=()=>{try{localStorage.setItem(TVKEY,JSON.stringify(TV))}catch(e){}};
const MOMENTS=[{id:'manana',ic:'🌅',t:'Mañana',test:h=>h&&h<'12:00'},{id:'tarde',ic:'☀️',t:'Tarde',test:h=>h&&h>='12:00'&&h<'18:00'},{id:'noche',ic:'🌙',t:'Noche',test:h=>h&&h>='18:00'},{id:'libre',ic:'🗂️',t:'Cuando puedas',test:h=>!h}];
const momentOf=x=>MOMENTS.find(m=>m.test(x.time||'')).id;
function areaTagHTML(x){const a=areaOf(x.area),L=areasIn();if(x.area&&!L.some(o=>o.id===x.area))L.push(a);return `<select class="atag2" data-area title="Área (toca para cambiarla)" style="--ac:${a.color}">${[...L,NO_AREA].map(o=>`<option value="${o.id}" ${o.id===(x.area||'')?'selected':''}>${o.emoji} ${esc(o.name)}</option>`).join('')}</select>`}
function renderTasks(){
  recurEnsure(ui.taskDay,addDays(ui.taskDay>today()?ui.taskDay:today(),14));if(linkedSync())save();
  const el=$('#sec-pendientes'),d=ui.taskDay,t=today(),cc=T().carryColor,A=areasIn(),fa=ui.taskArea!=null&&(ui.taskArea===''||A.some(a=>a.id===ui.taskArea))?ui.taskArea:null;
  const order=(a,b)=>(a.time||'99').localeCompare(b.time||'99')||(a.created||0)-(b.created||0);
  const all=T().items.filter(x=>x.date===d&&taskIn(x)).sort(order);
  const list=fa===null?all:all.filter(x=>(x.area||'')===fa);
  const nDone=all.filter(x=>x.done).length,nPend=all.length-nDone,pct=all.length?Math.round(nDone/all.length*100):0;
  const overdue=T().items.filter(x=>!x.done&&!x.missed&&x.date<t&&taskIn(x));
  const carried=all.filter(x=>!x.done&&x.origDate&&x.origDate!==x.date);
  const sel0=T().lastArea??'personal',sel=sel0===''||A.some(a=>a.id===sel0)?sel0:((A[0]||{}).id||''),selA=areaOf(sel);
  const strip=[...Array(7)].map((_,i)=>addDays(d<t||d>addDays(t,6)?d:t,i));
  const dayName=d===t?'Hoy':d===addDays(t,1)?'Mañana':d===addDays(t,-1)?'Ayer':cap(fmtWeekday(d));
  const fmtT=h=>h?fmtTime(h).replace(/\s?([ap])\.\s?m\./,' $1. m.'):'';
  if(TV.calm)return renderCalm(el,all,d,t);
  const row=x=>{const ar=areaOf(x.area),isC=x.origDate&&x.origDate!==x.date,dd=isC?daysBetween(x.origDate,x.date):0;
    return `<div class="trow ${x.done?'done':''} ${isC?'carried':''} ${x.prio?'prio':''}" data-id="${x.id}" style="--ac:${ar.color};--cc:${cc}">
      <button class="check" data-toggle title="${x.done?'Marcar como pendiente':'Marcar como hecha'}">✓</button>
      <button class="pstar ${x.prio?'on':''}" data-prio title="${x.prio?'Quitar de prioridades':'Marcar como prioridad del día'}">${x.prio?'★':'☆'}</button>
      ${areaTagHTML(x)}${curPf()==='all'?`<span class="trow-pf">${pfChips(taskPfs(x))}</span>`:''}
      <div class="trow-main"><div class="task-text">${esc(x.text)}</div>
        ${(isC||x.recId||x.lk||(x.missed&&!x.done))?`<div class="task-meta">${linkBadge(x)}${recTag(x)}${x.missed&&!x.done?'<span class="mtag">No se hizo ese día</span>':''}${isC?`<span class="ctag">↪ Viene del ${fmtShort(x.origDate)} (${dd} ${dd===1?'día':'días'})</span>`:''}</div>`:''}
        ${x.notes?`<div class="tnote" data-notes title="Toca para ver o editar la nota">📝 ${esc(x.notes)}</div>`:''}</div>
      <span class="trow-time">${x.recId&&x.time?'🔁 ':''}${fmtT(x.time)}</span>
      <div class="task-actions"><button data-notes title="${x.notes?'Ver o editar la nota':'Agregar una nota'}" class="${x.notes?'has':''}">📝</button>${x.done?'':'<button data-tom title="Pasar al día siguiente">→</button>'}<button data-edit title="Editar">✎</button><button data-del title="Eliminar">✕</button></div></div>`};
  const PR=list.filter(x=>x.prio&&!x.done),prDone=list.filter(x=>x.prio&&x.done).length;
  const prioHTML=PR.length?`<section class="mom prio-sec ${TV.closed.prio?'closed':''}" data-mom="prio">
      <button class="mom-head" data-fold="prio" aria-expanded="${!TV.closed.prio}"><span class="mom-ic">⭐</span><h3>Prioridades del día</h3><span class="mom-n">${PR.length} por hacer${prDone?` · ${prDone} ya lista${prDone===1?'':'s'} ✓`:''}</span>
        ${TV.closed.prio?`<span class="mom-dots">${PR.map(x=>`<i style="--c:${areaOf(x.area).color}"></i>`).join('')}</span>`:''}<span class="mom-line"></span><span class="mom-chev">⌄</span></button>
      <div class="mom-body">${PR.map(row).join('')}</div></section>`:'';
  const sections=prioHTML+MOMENTS.map(m=>{const I=list.filter(x=>!x.done&&!x.prio&&momentOf(x)===m.id);if(!I.length)return '';
    const P=I.filter(x=>!x.done).length,closed=!!TV.closed[m.id],ar=[...new Set(I.filter(x=>!x.done).map(x=>x.area||''))];
    return `<section class="mom ${closed?'closed':''}" data-mom="${m.id}">
      <button class="mom-head" data-fold="${m.id}" title="${closed?'Abrir':'Cerrar'} esta sección" aria-expanded="${!closed}">
        <span class="mom-ic">${m.ic}</span><h3>${m.t}</h3><span class="mom-n">${P} pendiente${P===1?'':'s'}</span>
        ${closed?`<span class="mom-dots">${ar.map(a=>`<i style="--c:${areaOf(a).color}" title="${esc(areaOf(a).name)}"></i>`).join('')}</span>`:''}
        <span class="mom-line"></span><span class="mom-chev">⌄</span></button>
      <div class="mom-body">${I.map(row).join('')}</div></section>`}).join('')+(()=>{const DN=list.filter(x=>x.done).sort((a,b)=>(b.doneAt||0)-(a.doneAt||0));if(!DN.length)return '';
    const closed=TV.closed.done!==false;
    return `<section class="mom done-sec ${closed?'closed':''}" data-mom="done">
      <button class="mom-head" data-fold="done" title="${closed?'Ver':'Ocultar'} las tareas completadas" aria-expanded="${!closed}"><span class="mom-ic">✅</span><h3>Completadas</h3><span class="mom-n">${DN.length} ${DN.length===1?'tarea hecha':'tareas hechas'}${closed?' · toca para verlas':''}</span>
        <span class="mom-line"></span><span class="mom-chev">⌄</span></button>
      <div class="mom-body">${DN.map(row).join('')}</div></section>`})();
  el.innerHTML=`
  <div class="pd-top">
    <div class="pd-ring" style="--p:${pct}"><div>${nDone}/${all.length}</div></div>
    <div class="pd-title"><div class="pd-nav"><button class="btn icon sm" id="dPrev" title="Día anterior">‹</button><h2>${dayName} · ${fmtLong(d).replace(/^[^,]+,\s*/,'')}</h2><button class="btn icon sm" id="dNext" title="Día siguiente">›</button>${d!==t?'<button class="btn sm" id="dToday">Hoy</button>':''}</div>
      <div class="muted pd-sub">${!all.length?'Nada programado para este día.':nPend?`Te ${nPend===1?'falta':'faltan'} ${nPend} ${nPend===1?'cosa':'cosas'}${nDone?` · llevas ${nDone} 💪`:''}`:'¡Terminaste todo! 🎉'}${(()=>{const p=all.filter(x=>x.prio);return p.length?` · ⭐ ${p.filter(x=>x.done).length} de ${p.length} prioridades`:''})()}</div></div>
    <div class="pd-btns"><button class="btn calm-btn" id="calmOn">🌿 Modo calma</button><button class="btn icon" id="recBtn" title="Pendientes recurrentes">🔁</button><button class="btn icon" id="pdCfg" title="Ajustes de pendientes">${ic('settings')}</button></div>
  </div>
  <div class="pd-week">${strip.map(x=>{const items=T().items.filter(y=>y.date===x&&taskIn(y)),P=items.filter(y=>!y.done);
    return `<button data-day="${x}" class="${x===d?'on':''}"><span>${x===t?'Hoy':cap(fmtWeekday(x))}</span><b>${parseISO(x).getDate()}</b><span class="ddots">${P.slice(0,6).map(y=>`<i style="--c:${areaOf(y.area).color}"></i>`).join('')}</span></button>`}).join('')}
    <label class="pd-pick" title="Ir a otra fecha">${ic('calendar')}<input type="date" id="dPick" value="${d}"></label></div>
  <div class="pd-add">
    <input type="text" id="tText" placeholder="¿Qué tienes que hacer? (Enter para añadir)">
    <select id="tArea" class="pd-opt" title="Área" style="--ac:${selA.color}">${[...A,NO_AREA].map(a=>`<option value="${a.id}" ${a.id===sel?'selected':''}>${a.emoji} ${esc(a.name)}</option>`).join('')}</select>
    <label class="pd-opt pd-time" title="Hora (opcional)"><input type="time" id="tTime" required><span>🕒 Hora</span></label>
    <select id="tRep" class="pd-opt" title="¿Se repite?"><option value="">🔁 No</option><option value="daily">🔁 Todos los días</option><option value="weekdays">🔁 Lunes a viernes</option><option value="weekly">🔁 Cada ${DOW_L[parseISO(d).getDay()]}</option><option value="monthly">🔁 Cada mes (día ${parseISO(d).getDate()})</option><option value="custom">🔁 Personalizar…</option></select>
    <button class="pd-opt pd-tg ${ui.newPrio?'on':''}" id="tPrio" type="button" title="Marcar como prioridad del día">${ui.newPrio?'★ Prioridad':'☆ Prioridad'}</button>
    <button class="pd-opt pd-tg ${ui.newNote?'on':''}" id="tNoteBtn" type="button" title="Agregar una nota">📝 Nota</button>
    <button class="btn primary" id="tAdd">Añadir</button>
    ${ui.newNote?`<textarea id="tNote" class="pd-note-in" placeholder="📝 Nota para recordar (opcional): un dato, un teléfono, qué llevar…" rows="2"></textarea>`:''}
  </div>
  <div class="pd-under"><button class="link small" id="tLog">✓ o regístrala como ya hecha</button></div>
  ${(!T().autoCarry&&overdue.length)?`<div class="pd-note">⏰ <span>Tienes <b>${overdue.length}</b> ${overdue.length===1?'tarea atrasada':'tareas atrasadas'} sin hacer.</span><button class="btn sm" id="bringAll">Traerlas a hoy</button></div>`:''}
  ${carried.length?`<div class="pd-note" style="--cc:${cc}">↪ <span><b>${carried.length}</b> ${carried.length===1?'pendiente viene':'pendientes vienen'} de días anteriores (marcados con su fecha).</span></div>`:''}
  <div class="pd-filter"><button class="lg2 ${fa===null?'on':''}" data-fa="__all">Todas <b>${nPend}</b></button>${[...A,...(all.some(x=>!x.area)?[NO_AREA]:[])].map(a=>{const n=all.filter(x=>(x.area||'')===a.id&&!x.done).length,tot=all.filter(x=>(x.area||'')===a.id).length;
      return `<button class="lg2 ${fa===a.id?'on':''} ${tot?'':'zero'}" data-fa="${a.id}" style="--ac:${a.color}">${a.emoji} ${esc(a.name)} <b>${tot&&!n?'✓':n}</b></button>`}).join('')}</div>
  ${fa!==null?`<div class="small muted" style="margin:2px 0 8px 4px">Viendo solo ${areaOf(fa).emoji} <b>${esc(areaOf(fa).name)}</b> · <button class="link small" data-fa="__all">ver todas</button></div>`:''}
  <div class="pd-list">${list.length&&!list.some(x=>!x.done)?`<div class="pd-alldone">🎉 <b>¡Terminaste todo${fa===null?' por hoy':' en esta área'}!</b> Lo que hiciste está abajo, en Completadas.</div>`:''}${sections||`<div class="empty" style="padding:40px">${all.length?'No hay pendientes de esta área este día.':'No hay nada para este día. Escribe arriba tu primer pendiente ✨'}</div>`}</div>
  ${MOMENTS.some(m=>list.some(x=>momentOf(x)===m.id))?`<div class="pd-foot"><button class="link small" id="foldAll">${MOMENTS.every(m=>TV.closed[m.id])?'Abrir todas las secciones':'Cerrar todas las secciones'}</button></div>`:''}`;
  const go=v=>{ui.taskDay=v;renderTasks()};
  $('#dPrev').onclick=()=>go(addDays(d,-1));$('#dNext').onclick=()=>go(addDays(d,1));if($('#dToday'))$('#dToday').onclick=()=>go(today());
  $('#dPick').onchange=e=>e.target.value&&go(e.target.value);
  $$('[data-day]',el).forEach(b=>b.onclick=()=>go(b.dataset.day));
  $('#calmOn').onclick=()=>{TV.calm=true;TV.skip=[];saveTV();renderTasks()};
  $('#recBtn').onclick=openRecList;$('#pdCfg').onclick=taskSettings;
  if($('#bringAll'))$('#bringAll').onclick=()=>{overdue.forEach(x=>{if(!x.origDate)x.origDate=x.date;x.date=today()});save();go(today())};
  $$('[data-fold]',el).forEach(b=>b.onclick=()=>{const k=b.dataset.fold;TV.closed[k]=k==='done'?TV.closed.done===false:!TV.closed[k];saveTV();b.closest('.mom').classList.toggle('closed',TV.closed[k]);renderTasks()});
  if($('#foldAll'))$('#foldAll').onclick=()=>{const close=!MOMENTS.every(m=>TV.closed[m.id]);MOMENTS.forEach(m=>TV.closed[m.id]=close);saveTV();renderTasks()};
  $$('[data-fa]',el).forEach(b=>b.onclick=()=>{ui.taskArea=b.dataset.fa==='__all'||ui.taskArea===b.dataset.fa?null:b.dataset.fa;renderTasks()});
  $('#tArea').onchange=e=>{T().lastArea=e.target.value;save();e.target.style.setProperty('--ac',areaOf(e.target.value).color)};
  $('#tRep').onchange=e=>{if(e.target.value==='custom'){e.target.value='';editRecur(null,{text:$('#tText').value.trim(),area:$('#tArea').value,time:$('#tTime').value,start:d>today()?d:today()})}};
  const add=(isDone)=>{const v=$('#tText').value.trim();if(!v)return $('#tText').focus();
    const rep=$('#tRep').value,area=$('#tArea').value;T().lastArea=area;
    if(rep&&!isDone){const st=d>today()?d:today(),r={id:uid(),created:Date.now(),skip:[],text:v,area,...(area?{}:{pf:newPf()}),time:$('#tTime').value,notes:$('#tNote')?$('#tNote').value.trim():'',prio:!!ui.newPrio,freq:rep,every:1,days:rep==='weekly'?[parseISO(d).getDay()]:[],mday:rep==='monthly'?parseISO(d).getDate():null,start:st,end:''};
      RECS().push(r);recurEnsure();save();renderTasks();const nx=recNext(r);toast(`🔁 Creada: ${esc(recLabel(r))}${nx?` · próxima: ${relDays(nx)}`:''}`);$('#tText').focus();return}
    const x={id:uid(),text:v,date:d,time:$('#tTime').value,area,...(area?{}:{pf:newPf()}),done:isDone,doneAt:isDone?Date.now():null,created:Date.now(),notes:$('#tNote')?$('#tNote').value.trim():'',prio:!!ui.newPrio};
    T().items.push(x);const m=x.prio?'prio':momentOf(x);if(TV.closed[m]){TV.closed[m]=false;saveTV()}
    if(x.prio)toast('⭐ Agregada a tus prioridades del día');ui.newPrio=false;ui.newNote=false;
    save();renderTasks();$('#tText').focus()};
  $('#tText').onkeydown=e=>{if(e.key==='Enter')add(false)};
  $('#tPrio').onclick=()=>{ui.newPrio=!ui.newPrio;const b=$('#tPrio');b.classList.toggle('on',ui.newPrio);b.textContent=ui.newPrio?'★ Prioridad':'☆ Prioridad'};
  $('#tNoteBtn').onclick=()=>{const v=$('#tText').value,h=$('#tTime').value;ui.newNote=!ui.newNote;renderTasks();$('#tText').value=v;$('#tTime').value=h;(ui.newNote?$('#tNote'):$('#tText')).focus()};
  $('#tAdd').onclick=()=>add(false);$('#tLog').onclick=()=>add(true);
  $$('.trow',el).forEach(r=>wireTaskRow(r));
}
function wireTaskRow(r,after){
  const x=T().items.find(y=>y.id===r.dataset.id);if(!x)return;const re=after||renderTasks;
  $('[data-toggle]',r).onclick=()=>{x.done=!x.done;x.doneAt=x.done?Date.now():null;if(x.lk)linkDoneToSource(x);
    if(!x.done&&x.date<today()&&T().autoCarry){if(!x.origDate)x.origDate=x.date;x.date=today()}
    save();re();if(x.done)toast('✅ ¡Hecha! La pasé a Completadas, al final de la lista')};
  const as=$('[data-area]',r);if(as){as.onclick=e=>e.stopPropagation();as.onchange=()=>{x.area=as.value;if(x.area)delete x.pf;else if(!x.pf)x.pf=newPf();if(x.lk)x.lkAreaSet=true;save();re();toast(`Movida a ${areaOf(x.area).emoji} ${esc(areaOf(x.area).name)}`)}}
  if($('[data-tom]',r))$('[data-tom]',r).onclick=()=>{if(!x.origDate)x.origDate=x.date;x.date=addDays(x.date,1);save();re();toast('Pasada al '+fmtShort(x.date))};
  if($('[data-lkopen]',r))$('[data-lkopen]',r).onclick=()=>openLinkSource(x);
  $('[data-del]',r).onclick=()=>{if(x.recId&&recOf(x.recId))return recDeleteAsk(x);
    if(x.lk){const S=LINK_SRC[x.lk.s];if(confirm(`¿Quitar "${x.text}" de tus pendientes?\n\nEl registro sigue guardado en ${S?S.l:'su sección'}; solo deja de aparecer aquí.`)){T().unlinked=T().unlinked||{};T().unlinked[linkKey(x.lk.s,x.lk.id)]=true;T().items=T().items.filter(y=>y!==x);save();re()}return}
    if(confirm('¿Eliminar esta tarea?')){T().items=T().items.filter(y=>y!==x);save();re()}};
  $('[data-edit]',r).onclick=()=>editTask(x);
  if($('[data-prio]',r))$('[data-prio]',r).onclick=()=>{x.prio=!x.prio;if(x.recId)x.edited=true;save();re();toast(x.prio?'⭐ Ahora es prioridad del día':'Quitada de prioridades')};
  $$('[data-notes]',r).forEach(b=>b.onclick=()=>quickNote(x,re));
}
/* nota rápida de una tarea */
function quickNote(x,after){
  const a=areaOf(x.area);
  openModal('📝 Nota de la tarea',`<div class="qn-head" style="--ac:${a.color}"><span class="atag2" style="--ac:${a.color};width:auto;display:inline-block">${a.emoji} ${esc(a.name)}</span> <b>${esc(x.text)}</b></div>
    <textarea id="qnT" rows="6" placeholder="Escribe aquí lo que necesitas recordar: un dato, un teléfono, qué llevar, qué decir…">${esc(x.notes||'')}</textarea>
    ${x.recId&&recOf(x.recId)?'<label class="check-line"><input type="checkbox" id="qnAll"> Usar esta nota también en las próximas veces que se repita</label>':''}
    <div class="modal-foot">${x.notes?'<button class="btn ghost" id="qnDel" style="color:var(--bad)">Borrar nota</button>':''}<span class="spacer"></span><button class="btn" id="qnX">Cancelar</button><button class="btn primary" id="qnOk">Guardar nota</button></div>`,()=>{
    const ta=$('#qnT');ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);
    const done=v=>{x.notes=v;if($('#qnAll')&&$('#qnAll').checked){const r=recOf(x.recId);r.notes=v;T().items.forEach(y=>{if(y.recId===r.id&&!y.done&&(y.recDate||y.date)>(x.recDate||x.date)&&!y.edited)y.notes=v})}else if(x.recId)x.edited=true;
      save();closeModal(true);(after||renderTasks)()};
    $('#qnX').onclick=()=>closeModal();$('#qnOk').onclick=()=>done(ta.value.trim());
    if($('#qnDel'))$('#qnDel').onclick=()=>done('');
    ta.onkeydown=e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey))done(ta.value.trim())};
  });
}
/* ---------- 🌿 modo calma: una cosa a la vez ---------- */
function renderCalm(el,all,d,t){
  const skip=TV.skip||[],P=all.filter(x=>!x.done).sort((a,b)=>(b.prio?1:0)-(a.prio?1:0));
  const q=[...P.filter(x=>!skip.includes(x.id)),...skip.map(id=>P.find(x=>x.id===id)).filter(Boolean)];
  const cur=q[0],next=q.slice(1,4),nDone=all.length-P.length,pct=all.length?Math.round(nDone/all.length*100):0;
  const mo=x=>MOMENTS.find(m=>m.id===momentOf(x));
  el.innerHTML=`
  <div class="pd-top calm">
    <div class="pd-title"><h2 class="calm-h">${d===t?'Hoy':cap(fmtWeekday(d))}, ${fmtLong(d).replace(/^[^,]+,\s*/,'')} <span class="calm-badge">🌿 Modo calma</span></h2>
      <div class="muted pd-sub">Llevas ${nDone} de ${all.length} · paso a paso</div><div class="calm-prog"><i style="width:${pct}%"></i></div></div>
    <div class="pd-btns"><button class="btn calm-btn" id="calmOff">Ver todo el día</button></div>
  </div>
  ${cur?(()=>{const a=areaOf(cur.area),m=mo(cur);return `<div class="calm-card" data-id="${cur.id}" style="--ac:${a.color}">
      <div class="calm-k">Ahora · ${cur.prio?'⭐ Prioridad':`${m.ic} ${m.t}`}</div>
      <div class="calm-area">${a.emoji} ${esc(a.name)}</div>
      <h2 class="calm-t">${esc(cur.text)}</h2>
      <div class="calm-meta">${cur.time?`🕒 ${fmtTime(cur.time)}`:''}${cur.lk?`<span>${LINK_SRC[cur.lk.s].e} ${esc(LINK_SRC[cur.lk.s].l)}${cur.lkInfo?' · 📍 '+esc(cur.lkInfo):''}</span>`:''}${recTag(cur)}${cur.origDate&&cur.origDate!==cur.date?`<span class="ctag" style="--cc:${T().carryColor}">↪ Viene del ${fmtShort(cur.origDate)}</span>`:''}</div>
      ${cur.notes?`<div class="calm-notes" data-notes>📝 ${esc(cur.notes)}</div>`:`<button class="link small" data-notes style="margin-bottom:16px">📝 Agregar una nota</button>`}
      <div class="calm-btns"><button class="btn primary big" id="cDone">✓ Listo</button><button class="btn big" id="cLater">Después</button><button class="btn big" id="cTom">→ Mañana</button></div></div>`})()
    :`<div class="calm-card done"><div style="font-size:46px">🎉</div><h2 class="calm-t">${all.length?'¡Terminaste todo por hoy!':'No hay nada pendiente para este día'}</h2><p class="muted">Respira, descansa, lo hiciste muy bien.</p></div>`}
  ${next.length?`<div class="calm-lbl">Lo que sigue</div><div class="calm-next">${next.map(x=>{const a=areaOf(x.area);return `<div class="calm-q" style="--ac:${a.color}"><small>${x.prio?'⭐ ':''}${a.emoji} ${esc(a.name)}${x.time?' · '+fmtTime(x.time):''}</small>${esc(x.text)}${x.notes?' <span title="Tiene nota">📝</span>':''}</div>`}).join('')}</div>`:''}
  ${P.length>4?`<p class="small muted" style="margin:12px 4px 0">y ${P.length-4} más · <button class="link small" id="calmOff2">ver la lista completa</button></p>`:''}`;
  const off=()=>{TV.calm=false;TV.skip=[];saveTV();renderTasks()};
  $('#calmOff').onclick=off;if($('#calmOff2'))$('#calmOff2').onclick=off;
  if(cur){
    $('#cDone').onclick=()=>{cur.done=true;cur.doneAt=Date.now();if(cur.lk)linkDoneToSource(cur);TV.skip=skip.filter(i=>i!==cur.id);saveTV();save();renderTasks();toast('✓ ¡Hecho! '+(q.length>1?'Sigue la próxima 🌿':''))};
    $('#cLater').onclick=()=>{TV.skip=[...skip.filter(i=>i!==cur.id),cur.id];saveTV();renderTasks()};
    $$('[data-notes]',el).forEach(b=>b.onclick=()=>quickNote(cur));
    $('#cTom').onclick=()=>{if(!cur.origDate)cur.origDate=cur.date;cur.date=addDays(cur.date,1);TV.skip=skip.filter(i=>i!==cur.id);saveTV();save();renderTasks();toast('Pasada a mañana')};
  }
}
/* ---------- ajustes y recurrentes en ventanas ---------- */
function taskSettings(){
  openModal('Ajustes de pendientes',`
    <label class="check-line"><input type="checkbox" id="sAuto" ${T().autoCarry?'checked':''}> Trasladar solas al día siguiente las tareas que no hice</label>
    <label class="field">Color para las tareas trasladadas<input type="color" id="sCol" value="${T().carryColor}" style="width:70px;height:40px;padding:2px"></label>
    <div class="field">Áreas<div><button class="btn" id="sAreas" type="button">Editar áreas (nombre, emoji, color)</button></div></div>
    ${linkSettingsHTML()}
    <p class="small muted">Las secciones del día se organizan por la hora del pendiente: 🌅 Mañana (antes de las 12), ☀️ Tarde (12 a 6 p. m.), 🌙 Noche (desde las 6 p. m.) y 🗂️ Cuando puedas (sin hora).</p>
    <div class="modal-foot"><span class="spacer"></span><button class="btn primary" id="sOk">Listo</button></div>`,()=>{
    $('#sAreas').onclick=()=>{closeModal(true);editAreas()};
    $('#sOk').onclick=()=>{const was=T().autoCarry;readLinkSettings();T().autoCarry=$('#sAuto').checked;T().carryColor=$('#sCol').value;save();closeModal(true);
      if(!was&&T().autoCarry){const n=carryOver();if(n)toast(`${n} tareas trasladadas a hoy`)}renderTasks()};
  });
}
function openRecList(){
  openModal('🔁 Pendientes recurrentes',`<div id="recWrap">${recPanelHTML()}</div><div class="modal-foot"><span class="spacer"></span><button class="btn" id="rlX">Cerrar</button></div>`,()=>{
    const w=$('#recWrap');wireRecPanel(w);$('#rlX').onclick=()=>closeModal();
    $$('[data-rec],#recNew',w).forEach(b=>{const f=b.onclick;b.onclick=()=>{closeModal(true);f()}});
  });
}
function editTask(x){
  openModal('Editar tarea',`${x.lk&&LINK_SRC[x.lk.s]?`<div class="rec-box"><span>🔗 Viene de <b>${LINK_SRC[x.lk.s].e} ${esc(LINK_SRC[x.lk.s].l)}</b>. Si cambias la fecha u hora allá, se actualiza aquí.</span><button type="button" class="btn sm" id="eLk">Abrir allá</button></div>`:''}
    <label class="field">Tarea<input type="text" id="eT" value="${esc(x.text)}"></label>
    <div class="field">Área<div class="area-pick" id="eA" style="margin:0">${[...AREAS(),NO_AREA].map(a=>`<button type="button" class="area-chip ${(x.area||'')===a.id?'on':''}" data-ea="${a.id}" style="--ac:${a.color}">${a.emoji} ${esc(a.name)}</button>`).join('')}</div></div>
    <div id="ePfBox" style="${x.area?'display:none':''}">${pfSelectHTML('ePf',taskPfs(x)[0],'Perfil (para tareas sin área)')}</div>
    <div class="grid2"><label class="field">Fecha<input type="date" id="eD" value="${x.date}"></label><label class="field">Hora (opcional)<input type="time" id="eH" value="${x.time||''}"></label></div>
    <label class="field">📝 Notas para recordar<textarea id="eN" rows="4" placeholder="Algo importante que debas tener presente">${esc(x.notes||'')}</textarea></label>
    <label class="check-line"><input type="checkbox" id="eP" ${x.prio?'checked':''}> ⭐ Es prioridad del día</label>
    ${x.origDate&&x.origDate!==x.date?'<label class="check-line"><input type="checkbox" id="eR"> Quitar marca de "trasladada"</label>':''}
    ${x.recId&&recOf(x.recId)?`<div class="rec-box"><span>🔁 Se repite: <b>${esc(recLabel(recOf(x.recId)))}</b></span><button type="button" class="btn sm" id="eRec">Editar repetición</button></div>
      <label class="check-line"><input type="checkbox" id="eAll"> Aplicar el nombre, área, hora y notas también a las próximas veces</label>`:`<button type="button" class="btn ghost sm" id="eMk" style="align-self:flex-start">🔁 Hacer que se repita</button>`}
    <div class="modal-foot"><button class="btn" id="eC">Cancelar</button><button class="btn primary" id="eS">Guardar</button></div>`,()=>{
    let area=x.area||'';
    $$('[data-ea]').forEach(b=>b.onclick=()=>{area=b.dataset.ea;$('#ePfBox').style.display=area?'none':'';$$('[data-ea]').forEach(y=>y.classList.toggle('on',y===b))});
    $('#eC').onclick=()=>closeModal();
    if($('#eLk'))$('#eLk').onclick=()=>{closeModal();openLinkSource(x)};
    if($('#eRec'))$('#eRec').onclick=()=>{closeModal();editRecur(recOf(x.recId))};
    if($('#eMk'))$('#eMk').onclick=()=>{const src=x;closeModal();
      editRecur(null,{text:src.text,area:src.area||'',time:src.time||'',notes:src.notes||'',start:src.date>today()?src.date:today(),days:[parseISO(src.date).getDay()],mday:parseISO(src.date).getDate()});
      // la tarea original pasa a ser la primera vez de la repetición si cae en un día que toca
      const chk=setInterval(()=>{if($('#rT'))return;clearInterval(chk);const r=RECS()[RECS().length-1];if(r&&r.text===src.text&&recOccurs(r,src.date)&&!src.recId){
        const dup=T().items.find(y=>y.recId===r.id&&y.recDate===src.date&&y!==src);if(dup)T().items=T().items.filter(y=>y!==dup);src.recId=r.id;src.recDate=src.date;save();renderTasks()}},300)};
    $('#eS').onclick=()=>{const v=$('#eT').value.trim();if(!v)return;
      if($('#eAll')&&$('#eAll').checked){const r=recOf(x.recId);Object.assign(r,{text:v,area,time:$('#eH').value,notes:$('#eN').value});
        T().items.forEach(y=>{if(y.recId===r.id&&!y.done&&(y.recDate||y.date)>(x.recDate||x.date)&&!y.edited)Object.assign(y,{text:v,area,time:r.time,notes:r.notes})})}
      else if(x.recId)x.edited=true;
      if(x.lk&&area!==(x.area||''))x.lkAreaSet=true;x.text=v;x.area=area;if(area)delete x.pf;else x.pf=$('#ePf').value;x.date=$('#eD').value||x.date;x.time=$('#eH').value;x.notes=$('#eN').value;x.prio=$('#eP').checked;
      if(($('#eR')&&$('#eR').checked)||x.origDate===x.date)delete x.origDate;save();closeModal(true);renderTasks()};
  });
}
function editAreas(){
  const L=AREAS().map(a=>({...a}));
  const draw=()=>{$('#arList').innerHTML=L.map((a,i)=>`<div class="rowline"><input type="text" data-ae="${i}" value="${esc(a.emoji)}" style="width:52px;text-align:center;flex:none;min-width:0"><input type="text" data-an="${i}" value="${esc(a.name)}"><input type="color" data-ac="${i}" value="${a.color}">
      <button type="button" class="btn ghost sm" data-au="${i}" ${i?'':'disabled'} title="Subir">↑</button><button type="button" class="btn ghost sm" data-ax="${i}" title="Eliminar">✕</button><span class="ar-pfs">${PROFILES().map(p=>`<button type="button" class="pfmini ${areaPfs(a).includes(p.id)?'on':''}" data-apf="${i}|${p.id}" style="--pc:${p.color}" title="${esc(p.name)}">${p.emoji}</button>`).join('')}</span></div>`).join('');
    $$('[data-ae]').forEach(e=>e.oninput=()=>L[+e.dataset.ae].emoji=e.value.trim()||'•');
    $$('[data-an]').forEach(e=>e.oninput=()=>L[+e.dataset.an].name=e.value);
    $$('[data-ac]').forEach(e=>e.oninput=()=>L[+e.dataset.ac].color=e.value);
    $$('[data-apf]').forEach(b=>b.onclick=()=>{const [i,p]=b.dataset.apf.split('|'),A=L[+i],cur=areaPfs(A).slice(),k=cur.indexOf(p);if(k>=0){if(cur.length===1)return toast('Cada área debe estar al menos en un perfil','bad');cur.splice(k,1)}else cur.push(p);A.pfs=cur;draw()});
    $$('[data-au]').forEach(b=>b.onclick=()=>{const i=+b.dataset.au;[L[i-1],L[i]]=[L[i],L[i-1]];draw()});
    $$('[data-ax]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ax,n=T().items.filter(x=>x.area===L[i].id).length;if(n&&!confirm(`"${L[i].name}" tiene ${n} tareas. Quedarán en "Sin área". ¿Eliminar?`))return;L.splice(i,1);draw()})};
  openModal('Áreas de tus pendientes',`<p class="small muted" style="margin:0">Cambia el emoji, el nombre o el color, ordénalas o agrega nuevas. Toca los íconos de la derecha para elegir en qué perfil aparece cada área (💗 Personal · 🌿 Wë Wellnëss · ✨ Danni Padu · 🚀 Go-To).</p><div id="arList"></div>
    <div class="rowline"><input type="text" id="arNew" placeholder="Nueva área (ej: Estudio)"><button type="button" class="btn sm" id="arAdd">Añadir</button></div>
    <div class="modal-foot"><button class="btn ghost" id="arReset">Restablecer</button><span class="spacer"></span><button class="btn" id="arX">Cancelar</button><button class="btn primary" id="arOk">Guardar</button></div>`,()=>{
    draw();
    $('#arAdd').onclick=()=>{const n=val('arNew');if(!n)return;L.push({id:uid(),name:n,color:PALETTE[L.length%PALETTE.length],emoji:'✨',pfs:[newPf()]});$('#arNew').value='';draw()};
    $('#arReset').onclick=()=>{L.splice(0,L.length,...DEFAULT_AREAS.map(a=>({...a,pfs:(AREA_PF_DEF[a.id]||['personal']).slice()})));draw()};
    $('#arX').onclick=()=>closeModal();
    $('#arOk').onclick=()=>{if(L.some(a=>!String(a.name).trim()))return toast('Cada área necesita un nombre','bad');
      const ids=new Set(L.map(a=>a.id));T().items.forEach(x=>{if(x.area&&!ids.has(x.area))x.area=''});if(T().lastArea&&!ids.has(T().lastArea))T().lastArea='';
      T().areas=L.map(a=>({...a,name:a.name.trim()}));save();closeModal(true);render();toast('Áreas guardadas')};
  });
}