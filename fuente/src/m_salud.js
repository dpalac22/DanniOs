
/* =========================================================
   CITAS Y SALUD (personal)
   ========================================================= */
const SPECIALTIES=['Medicina general','Ginecología','Odontología','Dermatología','Oftalmología','Optometría','Psiquiatría','Psicología','Nutrición','Endocrinología','Cardiología','Ortopedia','Fisioterapia','Otorrinolaringología','Gastroenterología','Medicina interna'];
const EXAMS=['Hemograma','Perfil lipídico','Glicemia','Hemoglobina glicosilada','TSH / tiroides','Vitamina D','Vitamina B12','Ferritina','Parcial de orina','Coprológico','Citología','Ecografía','Mamografía','Radiografía','Electrocardiograma','Prueba de embarazo'];
const datebox=d=>d?`<div class="datebox"><span>${parseISO(d).toLocaleDateString('es-CO',{month:'short'}).replace('.','')}</span><b>${+d.slice(8)}</b>${parseISO(d).getFullYear()!==new Date().getFullYear()?`<span>${parseISO(d).getFullYear()}</span>`:''}</div>`:`<div class="datebox"><b>—</b><span>sin fecha</span></div>`;
const ST_COL={Pendiente:'#f59e0b',Realizada:'#16a34a',Realizado:'#16a34a',Cancelada:'#94a3b8'};

RENDER.salud=function(){
  const el=$('#sec-salud'),P=state.personal,t=today();
  const apPend=P.appts.filter(a=>a.status==='Pendiente').sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'));
  const apDone=P.appts.filter(a=>a.status!=='Pendiente').sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const exPend=P.exams.filter(a=>a.status==='Pendiente').sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'));
  const exDone=P.exams.filter(a=>a.status==='Realizado').sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const nextA=apPend.find(a=>a.date>=t);
  const overdue=apPend.filter(a=>a.date&&a.date<t).length;
  const apList=ui.healthTab==='prox'?apPend:apDone, exList=ui.examTab==='pend'?exPend:exDone;
  const apRow=a=>`<div class="row-item" data-ap="${a.id}">${datebox(a.date)}<div class="row-main"><div class="t">${esc(a.specialty||'Cita médica')}${a.doctor?` · ${esc(a.doctor)}`:''}</div>
    <div class="s">${a.time?`<span>${ic('clock')} ${fmtTime(a.time)}</span>`:''}${a.place?`<span>${esc(a.place)}</span>`:''}${a.reason?`<span>· ${esc(a.reason)}</span>`:''}${(a.files||[]).length?`<span>${ic('clip')} ${a.files.length}</span>`:''}</div></div>
    <span class="pill" style="--c:${a.status==='Pendiente'&&a.date&&a.date<t?'#ef4444':ST_COL[a.status]}">${a.status==='Pendiente'&&a.date&&a.date<t?'¿Fuiste?':a.status}</span>
    ${a.status==='Pendiente'?`<button class="btn sm" data-apdone="${a.id}" title="Marcar como realizada">✓</button>`:''}</div>`;
  const exRow=x=>`<div class="row-item" data-ex="${x.id}">${datebox(x.date)}<div class="row-main"><div class="t">${esc(x.name)}</div>
    <div class="s">${x.orderedBy?`<span>Ordenado por: ${esc(x.orderedBy)}</span>`:''}${x.place?`<span>${esc(x.place)}</span>`:''}${(x.files||[]).length?`<span>${ic('clip')} ${x.files.length} resultado(s)</span>`:''}</div></div>
    <span class="pill" style="--c:${ST_COL[x.status]}">${x.status}</span>
    ${x.status==='Pendiente'?`<button class="btn sm" data-exdone="${x.id}" title="Marcar como realizado">✓</button>`:''}</div>`;
  el.innerHTML=`
  <div class="stats">
    <div class="stat" style="--c:#2f6bff"><div class="lbl">Próxima cita</div><div class="val" style="font-size:20px">${nextA?fmtDayShort(nextA.date):'—'}</div><div class="sub">${nextA?esc(nextA.specialty||'')+' · '+relDays(nextA.date):'Sin citas próximas'}</div></div>
    <div class="stat" style="--c:#f59e0b"><div class="lbl">Citas pendientes</div><div class="val">${apPend.length}</div><div class="sub">${overdue?`${overdue} con fecha pasada`:'Al día'}</div></div>
    <div class="stat" style="--c:#ef4444"><div class="lbl">Exámenes pendientes</div><div class="val">${exPend.length}</div><div class="sub">Por hacer o por recoger</div></div>
    <div class="stat" style="--c:#16a34a"><div class="lbl">Exámenes realizados</div><div class="val">${exDone.filter(x=>(x.date||'').slice(0,4)===t.slice(0,4)).length}</div><div class="sub">En ${t.slice(0,4)}</div></div>
  </div>
  <div class="two">
    <div class="panel">
      <div class="panel-head"><h3>🩺 Citas médicas</h3><div class="seg"><button data-ht="prox" class="${ui.healthTab==='prox'?'on':''}">Pendientes</button><button data-ht="hist" class="${ui.healthTab==='hist'?'on':''}">Historial</button></div><button class="btn primary sm" id="addAp">${ic('plus')} Cita</button></div>
      ${apList.map(apRow).join('')||`<div class="empty">${ui.healthTab==='prox'?'No tienes citas pendientes.':'Aún no hay citas en el historial.'}</div>`}
    </div>
    <div class="panel">
      <div class="panel-head"><h3>🧪 Exámenes</h3><div class="seg"><button data-et="pend" class="${ui.examTab==='pend'?'on':''}">Pendientes</button><button data-et="done" class="${ui.examTab==='done'?'on':''}">Realizados</button></div><button class="btn primary sm" id="addEx">${ic('plus')} Examen</button></div>
      ${exList.map(exRow).join('')||`<div class="empty">${ui.examTab==='pend'?'No tienes exámenes pendientes.':'Aún no hay exámenes realizados.'}</div>`}
      <p class="small muted" style="margin-bottom:0">💡 Puedes adjuntar el PDF o la foto del resultado dentro de cada examen.</p>
    </div>
  </div>`;
  $$('[data-ht]',el).forEach(b=>b.onclick=()=>{ui.healthTab=b.dataset.ht;RENDER.salud()});
  $$('[data-et]',el).forEach(b=>b.onclick=()=>{ui.examTab=b.dataset.et;RENDER.salud()});
  $('#addAp').onclick=()=>editAppt(null);$('#addEx').onclick=()=>editExam(null);
  $$('[data-ap]',el).forEach(r=>r.onclick=e=>{if(!e.target.closest('button'))editAppt(r.dataset.ap)});
  $$('[data-ex]',el).forEach(r=>r.onclick=e=>{if(!e.target.closest('button'))editExam(r.dataset.ex)});
  $$('[data-apdone]',el).forEach(b=>b.onclick=()=>{P.appts.find(a=>a.id===b.dataset.apdone).status='Realizada';save();RENDER.salud();toast('Cita marcada como realizada')});
  $$('[data-exdone]',el).forEach(b=>b.onclick=()=>{const x=P.exams.find(a=>a.id===b.dataset.exdone);x.status='Realizado';if(!x.date)x.date=today();save();RENDER.salud();toast('Examen marcado como realizado. Puedes adjuntar el resultado.')});
};
function editAppt(id){
  const A=state.personal.appts,isNew=!id,x=isNew?{date:today(),time:'',specialty:'',doctor:'',place:'',reason:'',status:'Pendiente',notes:'',files:[]}:A.find(a=>a.id===id);
  let att;
  openModal(isNew?'Nueva cita médica':'Cita médica',`
    <div class="grid3"><label class="field">Fecha<input type="date" id="aD" value="${x.date||''}"></label><label class="field">Hora<input type="time" id="aH" value="${x.time||''}"></label>
      <label class="field">Estado<select id="aS">${opts(['Pendiente','Realizada','Cancelada'],x.status)}</select></label></div>
    <div class="grid2"><label class="field">Especialidad<input type="text" id="aE" list="specList" value="${esc(x.specialty)}" placeholder="Ej: Ginecología"></label>
      <label class="field">Médico/a<input type="text" id="aM" value="${esc(x.doctor)}"></label></div>
    <datalist id="specList">${SPECIALTIES.map(s=>`<option value="${s}">`).join('')}</datalist>
    <div class="grid2"><label class="field">Lugar / EPS / clínica<input type="text" id="aL" value="${esc(x.place)}"></label><label class="field">Motivo<input type="text" id="aR" value="${esc(x.reason)}" placeholder="Ej: Control anual"></label></div>
    <label class="field">Notas e indicaciones del médico<textarea id="aN" placeholder="Fórmulas, recomendaciones, próximos pasos…">${esc(x.notes)}</textarea></label>
    <div class="field">Archivos (órdenes, fórmulas, incapacidades…)<div id="aF"></div></div>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="aDel">Eliminar</button>'}</div><button class="btn" id="aX">Cancelar</button><button class="btn primary" id="aOk">Guardar</button></div>`,()=>{
    att=attachEditor($('#aF'),x.files);
    $('#aX').onclick=()=>closeModal();
    $('#aOk').onclick=async()=>{const v={date:val('aD'),time:val('aH'),status:val('aS'),specialty:val('aE'),doctor:val('aM'),place:val('aL'),reason:val('aR'),notes:$('#aN').value,files:att.ids};
      if(!v.specialty&&!v.reason)return toast('Escribe la especialidad o el motivo','bad');
      await att.commit();if(isNew)A.push({id:uid(),...v});else Object.assign(x,v);save();closeModal(true);render()};
    if(!isNew)$('#aDel').onclick=async()=>{if(!confirm('¿Eliminar esta cita y sus archivos?'))return;await removeFiles(x.files);state.personal.appts=A.filter(a=>a!==x);save();closeModal(true);render()};
  },false,()=>att&&att.rollback());
}
function editExam(id){
  const E=state.personal.exams,isNew=!id,x=isNew?{name:'',date:'',time:'',orderedBy:'',place:'',status:'Pendiente',result:'',files:[]}:E.find(a=>a.id===id);
  let att;
  openModal(isNew?'Nuevo examen':'Examen',`
    <div class="grid2"><label class="field">Examen<input type="text" id="xN" list="exList" value="${esc(x.name)}" placeholder="Ej: Hemograma"></label>
      <label class="field">Estado<select id="xS">${opts(['Pendiente','Realizado'],x.status)}</select></label></div>
    <datalist id="exList">${EXAMS.map(s=>`<option value="${s}">`).join('')}</datalist>
    <div class="grid3"><label class="field">Fecha (programada o realizada)<input type="date" id="xD" value="${x.date||''}"></label><label class="field">Hora<input type="time" id="xH" value="${x.time||''}"></label>
      <label class="field">Ordenado por<input type="text" id="xO" value="${esc(x.orderedBy)}" placeholder="Médico o especialidad"></label></div>
    <label class="field">Laboratorio / lugar<input type="text" id="xL" value="${esc(x.place)}"></label>
    <label class="field">Resultado / observaciones<textarea id="xR">${esc(x.result)}</textarea></label>
    <div class="field">Resultados adjuntos (PDF, fotos)<div id="xF"></div></div>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="xDel">Eliminar</button>'}</div><button class="btn" id="xX">Cancelar</button><button class="btn primary" id="xOk">Guardar</button></div>`,()=>{
    att=attachEditor($('#xF'),x.files);
    $('#xX').onclick=()=>closeModal();
    $('#xOk').onclick=async()=>{const v={name:val('xN'),status:val('xS'),date:val('xD'),time:val('xH'),orderedBy:val('xO'),place:val('xL'),result:$('#xR').value,files:att.ids};
      if(!v.name)return toast('Escribe el nombre del examen','bad');
      await att.commit();if(isNew)E.push({id:uid(),...v});else Object.assign(x,v);save();closeModal(true);render()};
    if(!isNew)$('#xDel').onclick=async()=>{if(!confirm('¿Eliminar este examen y sus archivos?'))return;await removeFiles(x.files);state.personal.exams=E.filter(a=>a!==x);save();closeModal(true);render()};
  },false,()=>att&&att.rollback());
}