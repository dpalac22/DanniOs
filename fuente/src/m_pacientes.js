
/* =========================================================
   PACIENTES (profesional)
   ========================================================= */
const PT_STATUS={'Activo':'#16a34a','En pausa':'#f59e0b','Alta':'#2f6bff','Derivado':'#94a3b8'};
const lastUpd=p=>(p.updates||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0))[0];

RENDER.pacientes=function(){
  const el=$('#sec-pacientes'),L=state.patients.list,t=today(),we=addDays(mondayOf(t),6);
  const active=L.filter(p=>p.status==='Activo');
  const sessWeek=L.reduce((a,p)=>a+sessionDates(p,mondayOf(t),we).length,0);
  const pendT=L.reduce((a,p)=>a+(p.tasks||[]).filter(x=>!x.done).length,0);
  const stale=active.filter(p=>{const u=lastUpd(p);return !u||daysBetween(u.date,t)>14});
  const list=L.filter(p=>(!ui.ptStatus||p.status===ui.ptStatus)&&(!ui.ptQ||(p.name+' '+(p.code||'')+' '+(p.reason||'')).toLowerCase().includes(ui.ptQ.toLowerCase())))
    .sort((a,b)=>(a.nextDate||'9').localeCompare(b.nextDate||'9')||a.name.localeCompare(b.name));
  if(!ui.patient||!L.find(p=>p.id===ui.patient))ui.patient=(list[0]||{}).id||null;
  const p=L.find(x=>x.id===ui.patient);
  el.innerHTML=`
  <div class="stats">
    <div class="stat" style="--c:#16a34a"><div class="lbl">Pacientes activos</div><div class="val">${active.length}</div><div class="sub">${L.length} en total</div></div>
    <div class="stat" style="--c:#2f6bff"><div class="lbl">Sesiones esta semana</div><div class="val">${sessWeek}</div><div class="sub">Según próxima sesión y frecuencia</div></div>
    <div class="stat" style="--c:#f59e0b"><div class="lbl">Tareas pendientes</div><div class="val">${pendT}</div><div class="sub">Informes, llamadas, materiales…</div></div>
    <div class="stat" style="--c:#ef4444"><div class="lbl">Sin actualizar +14 días</div><div class="val">${stale.length}</div><div class="sub">${stale.slice(0,2).map(x=>esc(x.name)).join(', ')||'Todo al día'}</div></div>
  </div>
  <div class="pt-layout">
    <div class="panel" style="padding:14px">
      <div style="display:flex;gap:8px;margin-bottom:10px"><input type="search" id="ptQ" placeholder="Buscar paciente…" value="${esc(ui.ptQ)}" style="flex:1"><button class="btn primary icon" id="ptAdd" title="Nuevo paciente">${ic('plus')}</button></div>
      <div class="seg" style="margin-bottom:10px;display:flex"><button data-ps="Activo" class="${ui.ptStatus==='Activo'?'on':''}">Activos</button><button data-ps="En pausa" class="${ui.ptStatus==='En pausa'?'on':''}">En pausa</button><button data-ps="Alta" class="${ui.ptStatus==='Alta'?'on':''}">Alta</button><button data-ps="" class="${!ui.ptStatus?'on':''}">Todos</button></div>
      ${list.map(x=>{const u=lastUpd(x),pt=(x.tasks||[]).filter(k=>!k.done).length;return `<button class="pt-item ${x.id===ui.patient?'sel':''}" data-pt="${x.id}">
        <span class="ini" style="--c:${x.color||colorFor(x.name)}">${esc(initials(x.name))}</span>
        <span style="min-width:0;flex:1"><span style="display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.name)}</span>
        <span class="small muted">${x.nextDate&&x.status==='Activo'?'Próx. '+fmtShort(sessionDates(x,t,addDays(t,400))[0]||x.nextDate):''}${u?` · act. ${relDays(u.date)}`:' · sin actualizaciones'}</span></span>
        ${pt?`<span class="pill" style="--c:#f59e0b">${pt}</span>`:''}</button>`}).join('')||`<div class="empty">${L.length?'Sin resultados.':'Agrega tu primer paciente con el botón +'}</div>`}
      <p class="small muted" style="margin:12px 4px 0">🔒 Por confidencialidad puedes usar iniciales o un código en vez del nombre completo.</p>
    </div>
    <div>${p?patientDetail(p):'<div class="panel empty" style="padding:60px 20px">Selecciona o crea un paciente para ver su seguimiento.</div>'}</div>
  </div>`;
  $('#ptQ').oninput=e=>{ui.ptQ=e.target.value;clearTimeout(window._ptq);window._ptq=setTimeout(()=>{RENDER.pacientes();const f=$('#ptQ');f.focus();f.setSelectionRange(f.value.length,f.value.length)},300)};
  $('#ptAdd').onclick=()=>editPatient(null);
  $$('[data-ps]',el).forEach(b=>b.onclick=()=>{ui.ptStatus=b.dataset.ps;ui.patient=null;RENDER.pacientes()});
  $$('[data-pt]',el).forEach(b=>b.onclick=()=>{ui.patient=b.dataset.pt;RENDER.pacientes()});
  if(p)bindPatientDetail(p);
};
function patientDetail(p){
  const t=today(),u=lastUpd(p),hist=(p.updates||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0));
  const next=sessionDates(p,t,addDays(t,400))[0];
  const tasks=(p.tasks||[]).slice().sort((a,b)=>a.done-b.done||(a.due||'9').localeCompare(b.due||'9'));
  return `<div class="panel">
    <div class="panel-head" style="align-items:flex-start"><span class="ini" style="--c:${p.color||colorFor(p.name)};width:52px;height:52px;font-size:18px">${esc(initials(p.name))}</span>
      <div style="margin-right:auto;min-width:0"><h3 style="margin:0;font-size:19px">${esc(p.name)}</h3><div class="small muted" style="margin-top:3px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill" style="--c:${PT_STATUS[p.status]}">${p.status}</span>${p.code?`<span>${esc(p.code)}</span>`:''}${p.mode?`<span>· ${esc(p.mode)}</span>`:''}</div></div>
      <button class="btn sm" id="ptEdit">${ic('edit')} Editar</button></div>
    <div class="info-grid">
      <div><span>Motivo de consulta</span><b>${esc(p.reason)||'—'}</b></div>
      <div><span>Próxima sesión</span><b>${next?fmtDayShort(next)+(p.nextTime?' · '+fmtTime(p.nextTime):''):'—'}</b></div>
      <div><span>Frecuencia</span><b>${esc(p.freq)||'—'}</b></div>
      <div><span>Inicio del proceso</span><b>${p.start?fmtFull(p.start):'—'}</b></div>
      <div><span>Sesiones registradas</span><b>${(p.updates||[]).length}</b></div>
      ${p.contact?`<div><span>Contacto</span><b>${esc(p.contact)}</b></div>`:''}
    </div>
    <div class="subhead" style="margin-top:6px">Última actualización</div>
    ${u?`<div class="upd"><div class="when">${fmtLong(u.date)} · ${relDays(u.date)}</div><div class="txt">${esc(u.text)}</div></div>`:'<div class="empty" style="background:var(--card2);border-radius:14px">Aún no hay actualizaciones. Registra cómo fue la última sesión.</div>'}
    <div class="two" style="margin-top:16px">
      <div>
        <div class="subhead" style="margin-top:0">Nueva actualización</div>
        <textarea id="upT" placeholder="Cómo fue la sesión, avances, acuerdos, tareas para la casa…"></textarea>
        <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><input type="date" id="upD" value="${t}" style="padding:6px 9px">
          ${p.freq&&['Semanal','Quincenal','Mensual'].includes(p.freq)&&p.status==='Activo'?`<label class="check-line small"><input type="checkbox" id="upN" checked> Mover próxima sesión (${p.freq.toLowerCase()})</label>`:''}
          <button class="btn primary sm" id="upAdd" style="margin-left:auto">Guardar actualización</button></div>
      </div>
      <div>
        <div class="subhead" style="margin-top:0">Tareas pendientes de este paciente</div>
        <div class="addrow" style="display:flex;gap:6px;margin-bottom:8px"><input type="text" id="tkT" placeholder="Ej: Enviar informe" style="flex:1"><input type="date" id="tkD" style="width:140px;padding:6px 8px"><button class="btn sm" id="tkAdd">${ic('plus')}</button></div>
        ${tasks.map(k=>`<div class="task ${k.done?'done':''}" style="padding:9px 11px;margin-bottom:6px"><button class="check" data-tk="${k.id}">✓</button><div class="task-main"><div class="task-text">${esc(k.text)}</div>${k.due?`<div class="task-meta"><span style="${!k.done&&k.due<t?'color:var(--bad);font-weight:600':''}">${fmtShort(k.due)} · ${relDays(k.due)}</span></div>`:''}</div><div class="task-actions"><button data-tkdel="${k.id}">✕</button></div></div>`).join('')||'<div class="small muted">Sin tareas pendientes 🎉</div>'}
      </div>
    </div>
    ${hist.length>1?`<div class="subhead">Historial de actualizaciones</div><div class="hist">${hist.slice(1).map(h=>`<div class="h"><div class="when">${fmtFull(h.date)}<button class="btn ghost sm" data-uped="${h.id}">${ic('edit')}</button></div><div class="txt">${esc(h.text)}</div></div>`).join('')}</div>`:''}
    ${u?`<div style="margin-top:8px"><button class="btn ghost sm" data-uped="${u.id}">${ic('edit')} Editar la última actualización</button></div>`:''}
    ${p.notes?`<div class="subhead">Notas generales</div><div style="white-space:pre-wrap">${esc(p.notes)}</div>`:''}
  </div>`;
}
function bindPatientDetail(p){
  $('#ptEdit').onclick=()=>editPatient(p.id);
  $('#upAdd').onclick=()=>{const text=$('#upT').value.trim();if(!text)return toast('Escribe la actualización','bad');
    p.updates=p.updates||[];const d=val('upD')||today();p.updates.push({id:uid(),date:d,text,created:Date.now()});
    if($('#upN')&&$('#upN').checked){const nx=sessionDates(p,addDays(d,1),addDays(d,400))[0];if(nx)p.nextDate=nx}
    save();RENDER.pacientes();toast('✅ Actualización guardada')};
  const addTk=()=>{const text=val('tkT');if(!text)return;p.tasks=p.tasks||[];p.tasks.push({id:uid(),text,due:val('tkD'),done:false});save();RENDER.pacientes();$('#tkT').focus()};
  $('#tkAdd').onclick=addTk;$('#tkT').onkeydown=e=>{if(e.key==='Enter')addTk()};
  $$('[data-tk]').forEach(b=>b.onclick=()=>{const k=p.tasks.find(x=>x.id===b.dataset.tk);k.done=!k.done;save();RENDER.pacientes()});
  $$('[data-tkdel]').forEach(b=>b.onclick=()=>{if(confirm('¿Eliminar esta tarea?')){p.tasks=p.tasks.filter(x=>x.id!==b.dataset.tkdel);save();RENDER.pacientes()}});
  $$('[data-uped]').forEach(b=>b.onclick=()=>{const h=p.updates.find(x=>x.id===b.dataset.uped);
    openModal('Editar actualización',`<label class="field">Fecha<input type="date" id="uD" value="${h.date}"></label><label class="field">Texto<textarea id="uT" style="min-height:160px">${esc(h.text)}</textarea></label>
      <div class="modal-foot"><div class="left"><button class="btn danger" id="uDel">Eliminar</button></div><button class="btn" id="uX">Cancelar</button><button class="btn primary" id="uS">Guardar</button></div>`,()=>{
      $('#uX').onclick=()=>closeModal();
      $('#uS').onclick=()=>{h.date=val('uD')||h.date;h.text=$('#uT').value.trim()||h.text;save();closeModal(true);RENDER.pacientes()};
      $('#uDel').onclick=()=>{if(confirm('¿Eliminar esta actualización?')){p.updates=p.updates.filter(x=>x!==h);save();closeModal(true);RENDER.pacientes()}};
    })});
}
function editPatient(id){
  const L=state.patients.list,isNew=!id,p=isNew?{name:'',code:'',status:'Activo',reason:'',start:today(),freq:'Semanal',nextDate:'',nextTime:'',mode:'Presencial',contact:'',notes:'',color:'',updates:[],tasks:[]}:L.find(x=>x.id===id);
  openModal(isNew?'Nuevo paciente':'Editar paciente',`
    <div class="grid2"><label class="field">Nombre o iniciales<input type="text" id="pN" value="${esc(p.name)}"></label>
      <label class="field">Código / identificador (opcional)<input type="text" id="pCo" value="${esc(p.code)}" placeholder="Ej: P-014"></label>
      <label class="field">Estado<select id="pSt">${opts(Object.keys(PT_STATUS),p.status)}</select></label>
      <label class="field">Modalidad<select id="pMo">${opts(['Presencial','Virtual','Mixta'],p.mode)}</select></label></div>
    <label class="field">Motivo de consulta<input type="text" id="pR" value="${esc(p.reason)}"></label>
    <div class="grid2"><label class="field">Inicio del proceso<input type="date" id="pIn" value="${p.start||''}"></label>
      <label class="field">Frecuencia<select id="pF">${opts(['Semanal','Quincenal','Mensual','Ocasional'],p.freq)}</select></label>
      <label class="field">Próxima sesión<input type="date" id="pNx" value="${p.nextDate||''}"></label>
      <label class="field">Hora<input type="time" id="pHr" value="${p.nextTime||''}"></label></div>
    <label class="field">Contacto (opcional)<input type="text" id="pCt" value="${esc(p.contact)}" placeholder="Teléfono o correo"></label>
    <label class="field">Notas generales<textarea id="pNo" placeholder="Antecedentes relevantes, enfoque, acuerdos…">${esc(p.notes)}</textarea></label>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="pDel">Eliminar</button>'}</div><button class="btn" id="pX">Cancelar</button><button class="btn primary" id="pOk">Guardar</button></div>`,()=>{
    $('#pX').onclick=()=>closeModal();
    $('#pOk').onclick=()=>{const v={name:val('pN'),code:val('pCo'),status:val('pSt'),mode:val('pMo'),reason:val('pR'),start:val('pIn'),freq:val('pF'),nextDate:val('pNx'),nextTime:val('pHr'),contact:val('pCt'),notes:$('#pNo').value};
      if(!v.name)return toast('Escribe el nombre o las iniciales','bad');
      if(isNew){const n={id:uid(),updates:[],tasks:[],color:colorFor(v.name+Date.now()),...v};L.push(n);ui.patient=n.id;if(ui.ptStatus&&ui.ptStatus!==v.status)ui.ptStatus=''}else Object.assign(p,v);
      save();closeModal(true);render()};
    if(!isNew)$('#pDel').onclick=()=>{if(!confirm(`¿Eliminar a ${p.name} y todo su seguimiento? Esto no se puede deshacer (salvo desde un respaldo).`))return;state.patients.list=L.filter(x=>x!==p);ui.patient=null;save();closeModal(true);render()};
  });
}