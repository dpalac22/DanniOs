
/* =========================================================
   PENDIENTES RECURRENTES (se repiten solos)
   Cada regla crea sus tareas en la lista diaria y en el calendario.
   ========================================================= */
const RECS=()=>{if(!Array.isArray(T().recurring))T().recurring=[];return T().recurring};
const recOf=id=>RECS().find(r=>r.id===id);
const DOW_S=['dom','lun','mar','mié','jue','vie','sáb'],DOW_L=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MON_S=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function recOccurs(r,d){
  if(!r||r.paused||d<r.start||(r.end&&d>r.end)||(r.skip||[]).includes(d))return false;
  const D=parseISO(d),S=parseISO(r.start),n=Math.max(1,+r.every||1),dow=D.getDay();
  if(r.freq==='daily')return daysBetween(r.start,d)%n===0;
  if(r.freq==='weekdays')return dow>=1&&dow<=5;
  if(r.freq==='weekly'){const days=(r.days&&r.days.length)?r.days:[S.getDay()];if(!days.includes(dow))return false;
    const wk=x=>{const t=parseISO(x);t.setDate(t.getDate()-((t.getDay()+6)%7));return t};return Math.round((wk(d)-wk(r.start))/(7*864e5))%n===0}
  const md=+r.mday||S.getDate(),last=new Date(D.getFullYear(),D.getMonth()+1,0).getDate();
  if(r.freq==='monthly'){const mdiff=(D.getFullYear()-S.getFullYear())*12+D.getMonth()-S.getMonth();return mdiff%n===0&&D.getDate()===Math.min(md,last)}
  if(r.freq==='yearly')return D.getMonth()===S.getMonth()&&D.getDate()===Math.min(S.getDate(),last);
  return false;
}
function recLabel(r){
  const n=Math.max(1,+r.every||1),S=parseISO(r.start);
  if(r.freq==='daily')return n===1?'Todos los días':`Cada ${n} días`;
  if(r.freq==='weekdays')return 'De lunes a viernes';
  if(r.freq==='weekly'){const days=((r.days&&r.days.length)?r.days:[S.getDay()]).slice().sort((a,b)=>((a+6)%7)-((b+6)%7));
    const txt=days.length===1?'cada '+DOW_L[days[0]]:days.map(x=>DOW_S[x]).join(', ');return n===1?(days.length===1?cap(txt):'Cada semana: '+txt):`Cada ${n} semanas: ${days.map(x=>DOW_S[x]).join(', ')}`}
  if(r.freq==='monthly'){const md=+r.mday||S.getDate();return (n===1?'Cada mes':`Cada ${n} meses`)+`, el día ${md}`}
  if(r.freq==='yearly')return `Cada año, el ${S.getDate()} de ${MON_S[S.getMonth()]}`;
  return '';
}
function recNext(r,from){let d=from||today();for(let i=0;i<800;i++,d=addDays(d,1)){if(r.end&&d>r.end)return null;if(recOccurs(r,d))return d}return null}
/* crea las tareas de cada regla (desde hoy, nunca hacia atrás) */
function recurEnsure(a,b){
  const R=RECS();if(!R.length)return 0;
  const t=today(),from=a&&a>t?a:t,to=!b?addDays(from,45):b<addDays(t,400)?b:addDays(t,400);if(to<from)return 0;
  const have=new Set(T().items.filter(x=>x.recId).map(x=>x.recId+'|'+x.recDate));let n=0;
  R.forEach(r=>{if(r.paused)return;let d=from<r.start?r.start:from;const end=r.end&&r.end<to?r.end:to;
    for(;d<=end;d=addDays(d,1))if(recOccurs(r,d)&&!have.has(r.id+'|'+d)){
      T().items.push({id:uid(),text:r.text,date:d,time:r.time||'',area:r.area||'',...(r.pf&&!r.area?{pf:r.pf}:{}),notes:r.notes||'',prio:!!r.prio,done:false,doneAt:null,created:Date.now(),recId:r.id,recDate:d});have.add(r.id+'|'+d);n++}});
  if(n)save();return n;
}
/* borra las tareas futuras sin hacer de una regla (para regenerarlas o al eliminarla) */
function recClearFuture(r,from){const f=from||today();T().items=T().items.filter(x=>!(x.recId===r.id&&!x.done&&(x.recDate||x.date)>=f&&!x.edited))}
function recTag(x){const r=x.recId&&recOf(x.recId);return r?`<span class="rtag" title="Tarea recurrente">🔁 ${esc(recLabel(r))}</span>`:''}

/* ---------- editor de la repetición ---------- */
function editRecur(r,prefill){
  const isNew=!r;const base=r||{text:'',area:T().lastArea??'personal',time:'',notes:'',freq:'weekly',every:1,days:[parseISO(ui.taskDay||today()).getDay()],start:ui.taskDay&&ui.taskDay>today()?ui.taskDay:today(),end:'',...(prefill||{})};
  const w={...base,days:[...(base.days||[])]};
  openModal(isNew?'🔁 Nuevo pendiente recurrente':'🔁 Editar pendiente recurrente',`
    <label class="field">Pendiente<input type="text" id="rT" value="${esc(w.text)}" placeholder="Ej: Sacar a pasear a las niñas"></label>
    <div class="field">Área<div class="area-pick" style="margin:0">${[...AREAS(),NO_AREA].map(a=>`<button type="button" class="area-chip ${(w.area||'')===a.id?'on':''}" data-ra="${a.id}" style="--ac:${a.color}">${a.emoji} ${esc(a.name)}</button>`).join('')}</div></div>
    <div class="grid2"><label class="field">Se repite<select id="rF">
        <option value="daily">Diariamente</option><option value="weekdays">De lunes a viernes</option><option value="weekly">Semanalmente (eliges los días)</option><option value="monthly">Mensualmente</option><option value="yearly">Cada año</option></select></label>
      <label class="field" id="rEvW">Cada<div style="display:flex;gap:8px;align-items:center"><input type="number" id="rE" min="1" max="30" value="${w.every||1}" style="width:80px"><span id="rEu" class="small muted"></span></div></label></div>
    <div class="field" id="rDW">Días de la semana<div class="dow-pick">${[1,2,3,4,5,6,0].map(i=>`<button type="button" class="dow ${w.days.includes(i)?'on':''}" data-rd="${i}">${DOW_S[i]}</button>`).join('')}</div></div>
    <label class="field" id="rMW">Día del mes<input type="number" id="rM" min="1" max="31" value="${w.mday||parseISO(w.start).getDate()}" style="width:90px"></label>
    <div class="grid2"><label class="field">Empieza<input type="date" id="rS" value="${w.start}"></label><label class="field">Hora (opcional)<input type="time" id="rH" value="${w.time||''}"></label></div>
    <div class="grid2"><label class="field">Termina<select id="rEndT"><option value="">Nunca</option><option value="d" ${w.end?'selected':''}>En una fecha</option></select></label>
      <label class="field" id="rEndW">Último día<input type="date" id="rEnd" value="${w.end||''}"></label></div>
    <label class="field">📝 Notas para recordar<textarea id="rN" placeholder="Opcional: algo importante que debas tener presente cada vez">${esc(w.notes||'')}</textarea></label>
    <label class="check-line"><input type="checkbox" id="rP" ${w.prio?'checked':''}> ⭐ Marcarla como prioridad cada vez que aparezca</label>
    <div class="rec-preview" id="rPrev"></div>
    <div class="modal-foot">${isNew?'':'<button class="btn ghost" id="rDel" style="color:var(--bad)">Eliminar repetición</button><button class="btn ghost" id="rPause">'+(r.paused?'▶ Reanudar':'⏸ Pausar')+'</button>'}<span class="spacer"></span><button class="btn" id="rX">Cancelar</button><button class="btn primary" id="rOk">${isNew?'Crear':'Guardar'}</button></div>`,()=>{
    $('#rF').value=w.freq;
    const read=()=>{w.text=val('rT');w.freq=$('#rF').value;w.every=Math.max(1,+$('#rE').value||1);w.mday=Math.min(31,Math.max(1,+$('#rM').value||1));w.start=$('#rS').value||today();w.time=$('#rH').value;
      w.end=$('#rEndT').value==='d'?$('#rEnd').value:'';w.notes=$('#rN').value;w.prio=$('#rP').checked};
    const draw=()=>{read();const f=w.freq;$('#rDW').style.display=f==='weekly'?'':'none';$('#rMW').style.display=f==='monthly'?'':'none';
      $('#rEvW').style.display=['daily','weekly','monthly'].includes(f)?'':'none';$('#rEu').textContent=f==='daily'?'día(s)':f==='weekly'?'semana(s)':'mes(es)';
      $('#rEndW').style.display=$('#rEndT').value==='d'?'':'none';
      const tmp={...w,id:'x',skip:[]},nx=[];let d=w.start>today()?w.start:today();for(let i=0;i<400&&nx.length<6;i++,d=addDays(d,1))if(recOccurs(tmp,d))nx.push(d);
      $('#rPrev').innerHTML=`<b>🔁 ${esc(recLabel(tmp))}</b><div class="small muted" style="margin-top:4px">Próximas veces: ${nx.length?nx.map(x=>`<span class="rp-d">${cap(fmtWeekday(x))} ${fmtShort(x)}</span>`).join(' '):'ninguna con estas opciones'}</div>`};
    $$('[data-ra]').forEach(b=>b.onclick=()=>{w.area=b.dataset.ra;$$('[data-ra]').forEach(y=>y.classList.toggle('on',y===b))});
    $$('[data-rd]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rd;w.days=w.days.includes(i)?w.days.filter(x=>x!==i):[...w.days,i];b.classList.toggle('on',w.days.includes(i));draw()});
    ['rF','rE','rM','rS','rH','rEndT','rEnd'].forEach(id=>{$('#'+id).oninput=draw;$('#'+id).onchange=draw});
    draw();setTimeout(()=>!w.text&&$('#rT').focus(),50);
    $('#rX').onclick=()=>closeModal();
    if($('#rPause'))$('#rPause').onclick=()=>{r.paused=!r.paused;if(r.paused)recClearFuture(r,addDays(today(),1));else recurEnsure();save();closeModal(true);renderTasks();toast(r.paused?'⏸ Repetición en pausa (lo ya hecho se conserva)':'▶ Repetición reanudada')};
    if($('#rDel'))$('#rDel').onclick=()=>{if(!confirm(`¿Eliminar la repetición "${r.text}"? Se quitan las próximas veces que aún no has hecho; lo que ya hiciste se conserva.`))return;
      recClearFuture(r);T().items.forEach(x=>{if(x.recId===r.id){delete x.recId;delete x.recDate}});T().recurring=RECS().filter(y=>y!==r);save();closeModal(true);renderTasks();toast('Repetición eliminada')};
    $('#rOk').onclick=()=>{read();if(!w.text.trim())return toast('Escribe el pendiente','bad');if(w.end&&w.end<w.start)return toast('La fecha final es antes del inicio','bad');
      const clean={text:w.text.trim(),area:w.area||'',time:w.time,notes:w.notes,prio:!!w.prio,freq:w.freq,every:w.every,days:w.freq==='weekly'?(w.days.length?w.days:[parseISO(w.start).getDay()]):[],mday:w.freq==='monthly'?w.mday:null,start:w.start,end:w.end};
      if(!clean.area)clean.pf=(r&&r.pf)||newPf();else clean.pf=undefined;let rr=r;if(isNew){rr={id:uid(),created:Date.now(),skip:[],...clean};RECS().push(rr);T().lastArea=rr.area}else{recClearFuture(r);Object.assign(r,clean)}
      // si hoy ya hay una hecha de esta regla, no la duplica (queda marcada)
      recurEnsure();save();closeModal(true);renderTasks();
      const nx=recNext(rr);toast(`🔁 ${esc(recLabel(rr))}${nx?` · próxima: ${relDays(nx)}`:''}`)};
  });
}

/* ---------- borrar una vez o la serie ---------- */
function recDeleteAsk(x){
  const r=recOf(x.recId);if(!r){T().items=T().items.filter(y=>y!==x);save();return renderTasks()}
  openModal('Eliminar pendiente recurrente',`<p style="margin-top:0">"<b>${esc(x.text)}</b>" se repite: <b>${esc(recLabel(r))}</b>.</p>
    <div style="display:flex;flex-direction:column;gap:8px"><button class="btn" id="rdOne">Solo esta vez (${fmtShort(x.date)})</button><button class="btn" id="rdAll" style="color:var(--bad)">Esta y todas las siguientes</button></div>
    <div class="modal-foot"><span class="spacer"></span><button class="btn ghost" id="rdX">Cancelar</button></div>`,()=>{
    $('#rdX').onclick=()=>closeModal();
    $('#rdOne').onclick=()=>{r.skip=r.skip||[];r.skip.push(x.recDate||x.date);T().items=T().items.filter(y=>y!==x);save();closeModal(true);renderTasks();toast('Quitada solo esta vez')};
    $('#rdAll').onclick=()=>{const f=x.recDate||x.date;T().items=T().items.filter(y=>!(y.recId===r.id&&!y.done&&(y.recDate||y.date)>=f));
      r.end=addDays(f,-1);if(r.end<r.start){T().items.forEach(y=>{if(y.recId===r.id){delete y.recId;delete y.recDate}});T().recurring=RECS().filter(y=>y!==r)}
      save();closeModal(true);renderTasks();toast('Repetición terminada')};
  });
}

/* ---------- panel lateral ---------- */
function recPanelHTML(){
  const R=RECS().filter(r=>pfMatch(r.pf&&!r.area?[r.pf]:areaPfs(areaOf(r.area))));
  return `<div class="panel rec-panel"><div class="panel-head"><h3>🔁 Recurrentes</h3><button class="link small" id="recNew">+ Nueva</button></div>
    ${R.length?R.slice().sort((a,b)=>(a.paused-b.paused)||String(recNext(a)||'9').localeCompare(String(recNext(b)||'9'))).map(r=>{const a=areaOf(r.area),nx=recNext(r);
      return `<button class="rec-row ${r.paused?'paused':''}" data-rec="${r.id}" style="--ac:${a.color}"><span class="rec-e">${a.emoji}</span><span class="rec-m"><b>${esc(r.text)}</b><span class="small muted">${esc(recLabel(r))}${r.time?' · '+fmtTime(r.time):''}</span></span>
        <span class="rec-n small">${r.paused?'⏸ En pausa':nx?(nx===today()?'<b>Hoy</b>':cap(relDays(nx))):'Terminó'}</span></button>`}).join('')
      :'<p class="small muted" style="margin:0">Pendientes que se repiten solos: pagar la administración cada mes, sacar a las niñas cada día, grabar contenido los martes… Aparecen en tu lista diaria y en el calendario.</p>'}
  </div>`;
}
function wireRecPanel(el){
  if($('#recNew',el))$('#recNew',el).onclick=()=>editRecur(null);
  $$('[data-rec]',el).forEach(b=>b.onclick=()=>editRecur(recOf(b.dataset.rec)));
}