
/* =========================================================
   LAS NIÑAS (Hannä y Amina)
   ========================================================= */
const PET_TYPES={'Chequeo veterinario':'#2f6bff','Vacuna':'#16a34a','Desparasitación':'#14b8a6','Medicamento':'#a855f7','Examen':'#ef4444','Cirugía / procedimiento':'#f43f5e','Baño / peluquería':'#0ea5e9','Otro':'#94a3b8'};
const petOf=id=>state.pets.list.find(p=>p.id===id)||{id,name:'(sin nombre)',color:'#94a3b8',emoji:'🐾'};
function petAge(b){if(!b)return'';const d=parseISO(b),n=new Date();let m=(n.getFullYear()-d.getFullYear())*12+n.getMonth()-d.getMonth();if(n.getDate()<d.getDate())m--;if(m<0)return'';return m<12?`${m} ${m===1?'mes':'meses'}`:`${Math.floor(m/12)} ${Math.floor(m/12)===1?'año':'años'}${m%12?` y ${m%12} m`:''}`}
const petAv=p=>p.photo?`<img src="${p.photo}" alt="">`:(p.emoji||'🐾');

RENDER.ninas=function(){
  const el=$('#sec-ninas'),S=state.pets,t=today(),sel=ui.pet;
  const recs=S.records.filter(r=>(sel==='all'||r.petId===sel)&&(!ui.petType||r.type===ui.petType));
  const pend=recs.filter(r=>r.status==='Pendiente').sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'));
  const done=recs.filter(r=>r.status!=='Pendiente').sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const meds=S.meds.filter(m=>sel==='all'||m.petId===sel);
  const medsActive=meds.filter(m=>m.active),medsOld=meds.filter(m=>!m.active);
  const rec=r=>{const p=petOf(r.petId);return `<div class="row-item" data-rec="${r.id}">${datebox(r.date)}<div class="row-main">
    <div class="t">${sel==='all'?`<span style="color:${p.color}">${esc(p.name)}</span> · `:''}${esc(r.title||r.type)}</div>
    <div class="s"><span class="pill" style="--c:${PET_TYPES[r.type]||'#94a3b8'}">${esc(r.type)}</span>${r.time?`<span>${fmtTime(r.time)}</span>`:''}${r.vet?`<span>${esc(r.vet)}</span>`:''}${r.cost?`<span>${money(r.cost)}</span>`:''}${(r.files||[]).length?`<span>${ic('clip')} ${r.files.length}</span>`:''}</div></div>
    ${r.status==='Pendiente'?`<span class="pill" style="--c:${r.date&&r.date<t?'#ef4444':'#f59e0b'}">${r.date?relDays(r.date):'Pendiente'}</span><button class="btn sm" data-rdone="${r.id}" title="Marcar como realizado">✓</button>`:`<span class="pill" style="--c:#16a34a">Realizado</span>`}</div>`};
  const med=m=>{const p=petOf(m.petId);return `<div class="row-item" data-med="${m.id}"><div class="datebox" style="display:grid;place-items:center;color:${PET_TYPES.Medicamento}">${ic('pill')}</div><div class="row-main">
    <div class="t">${sel==='all'?`<span style="color:${p.color}">${esc(p.name)}</span> · `:''}${esc(m.name)}</div>
    <div class="s">${m.dose?`<span>${esc(m.dose)}</span>`:''}${m.freq?`<span>· ${esc(m.freq)}</span>`:''}${m.start?`<span>· desde ${fmtShort(m.start)}</span>`:''}${m.end?`<span>hasta ${fmtShort(m.end)}${m.active&&m.end<t?' (¿terminó?)':''}</span>`:''}</div></div>
    ${m.active?`<button class="btn sm" data-mend="${m.id}">Terminar</button>`:'<span class="pill">Terminado</span>'}</div>`};
  el.innerHTML=`
  <div class="pets">
    ${S.list.map(p=>{const nx=S.records.filter(r=>r.petId===p.id&&r.status==='Pendiente'&&r.date).sort((a,b)=>a.date.localeCompare(b.date))[0];
      const am=S.meds.filter(m=>m.petId===p.id&&m.active).length;
      return `<div class="panel pet ${sel===p.id?'sel':''}" data-pet="${p.id}" style="--c:${p.color}"><div class="pav">${petAv(p)}</div>
      <div style="min-width:0;flex:1"><div style="display:flex;align-items:center;gap:6px"><h3>${esc(p.name)}</h3><button class="btn ghost sm" data-pedit="${p.id}" title="Editar perfil">${ic('edit')}</button></div>
        <div class="small muted">${[p.species,p.breed,petAge(p.birth),p.weight?p.weight+' kg':''].filter(Boolean).map(esc).join(' · ')||'Toca ✎ para completar su perfil'}</div>
        <div class="small" style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">${nx?`<span class="pill" style="--c:#2f6bff">Próximo: ${esc(nx.title||nx.type)} · ${relDays(nx.date)}</span>`:''}${am?`<span class="pill" style="--c:#a855f7">${am} medicamento(s) activo(s)</span>`:''}</div></div></div>`}).join('')}
  </div>
  <div class="toolbar">
    <div class="seg"><button data-sel="all" class="${sel==='all'?'on':''}">Las dos</button>${S.list.map(p=>`<button data-sel="${p.id}" class="${sel===p.id?'on':''}">${esc(p.name)}</button>`).join('')}</div>
    <select id="pType" style="padding:7px 10px"><option value="">Todos los tipos</option>${opts(Object.keys(PET_TYPES),ui.petType)}</select>
    <div class="spacer"></div>
    <button class="btn ghost sm" id="addPet">${ic('plus')} Mascota</button>
    <button class="btn" id="addMed">${ic('pill')} Medicamento</button>
    <button class="btn primary" id="addRec">${ic('plus')} Registro</button>
  </div>
  <div class="two" style="margin-top:0">
    <div class="panel"><div class="panel-head"><h3>📋 Próximos y pendientes</h3><span class="small muted">${pend.length}</span></div>
      ${pend.map(rec).join('')||'<div class="empty">Nada pendiente. Registra el próximo chequeo, vacuna o desparasitación.</div>'}
      <div class="subhead">Historial</div>
      ${done.slice(0,30).map(rec).join('')||'<div class="empty">Aún no hay registros.</div>'}
    </div>
    <div class="panel"><div class="panel-head"><h3>💊 Medicamentos</h3><span class="small muted">${medsActive.length} activos</span></div>
      ${medsActive.map(med).join('')||'<div class="empty">Ningún medicamento activo.</div>'}
      ${medsOld.length?`<div class="subhead">Anteriores</div>${medsOld.map(med).join('')}`:''}
    </div>
  </div>`;
  $$('[data-pet]',el).forEach(c=>c.onclick=e=>{if(e.target.closest('[data-pedit]'))return;ui.pet=ui.pet===c.dataset.pet?'all':c.dataset.pet;RENDER.ninas()});
  $$('[data-pedit]',el).forEach(b=>b.onclick=()=>editPet(b.dataset.pedit));
  $$('[data-sel]',el).forEach(b=>b.onclick=()=>{ui.pet=b.dataset.sel;RENDER.ninas()});
  $('#pType').onchange=e=>{ui.petType=e.target.value;RENDER.ninas()};
  $('#addPet').onclick=()=>editPet(null);$('#addMed').onclick=()=>editMed(null);$('#addRec').onclick=()=>editPetRecord(null);
  $$('[data-rec]',el).forEach(r=>r.onclick=e=>{if(!e.target.closest('button'))editPetRecord(r.dataset.rec)});
  $$('[data-med]',el).forEach(r=>r.onclick=e=>{if(!e.target.closest('button'))editMed(r.dataset.med)});
  $$('[data-rdone]',el).forEach(b=>b.onclick=()=>{const r=S.records.find(x=>x.id===b.dataset.rdone);r.status='Realizado';if(!r.date||r.date>today())r.date=today();save();RENDER.ninas();toast('¡Listo! Si tiene un próximo control, ábrelo y anota la fecha.')});
  $$('[data-mend]',el).forEach(b=>b.onclick=()=>{const m=S.meds.find(x=>x.id===b.dataset.mend);m.active=false;if(!m.end)m.end=today();save();RENDER.ninas()});
};
function editPet(id){
  const L=state.pets.list,isNew=!id,p=isNew?{name:'',species:'',breed:'',birth:'',weight:'',photo:'',color:PALETTE[L.length%PALETTE.length],emoji:'🐾',notes:''}:L.find(x=>x.id===id);
  let photo=p.photo;
  openModal(isNew?'Nueva mascota':`Perfil de ${p.name}`,`
    <div style="display:flex;gap:16px;align-items:center"><div class="pet" style="--c:${p.color}"><div class="pav" id="nPv">${petAv(p)}</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn sm">Subir foto<input type="file" id="nPh" accept="image/*" hidden></label><button class="btn ghost sm" id="nRm">Quitar foto</button></div></div>
    <div class="grid2"><label class="field">Nombre<input type="text" id="nN" value="${esc(p.name)}"></label>
      <label class="field">Especie<select id="nS">${opts(['','Perrita','Gatita','Otra'].map(v=>[v,v||'—']),p.species)}</select></label>
      <label class="field">Raza<input type="text" id="nB" value="${esc(p.breed)}"></label>
      <label class="field">Fecha de nacimiento (aprox.)<input type="date" id="nD" value="${p.birth||''}"></label>
      <label class="field">Peso (kg)<input type="number" step="0.1" id="nW" value="${esc(p.weight)}"></label>
      <label class="field">Color de identificación<input type="color" id="nC" value="${p.color}" style="width:100%"></label></div>
    <label class="field">Notas (alergias, comida, microchip, veterinaria de confianza…)<textarea id="nT">${esc(p.notes)}</textarea></label>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="nDel">Eliminar</button>'}</div><button class="btn" id="nX">Cancelar</button><button class="btn primary" id="nOk">Guardar</button></div>`,()=>{
    $('#nPh').onchange=async e=>{const f=e.target.files[0];if(!f)return;photo=await resizeImage(f,360);$('#nPv').innerHTML=`<img src="${photo}" alt="">`};
    $('#nRm').onclick=()=>{photo='';$('#nPv').innerHTML='🐾'};
    $('#nX').onclick=()=>closeModal();
    $('#nOk').onclick=()=>{const v={name:val('nN'),species:val('nS'),breed:val('nB'),birth:val('nD'),weight:val('nW'),color:$('#nC').value,notes:$('#nT').value,photo};
      if(!v.name)return toast('Escribe su nombre','bad');if(isNew)L.push({id:uid(),emoji:'🐾',...v});else Object.assign(p,v);save();closeModal(true);render()};
    if(!isNew)$('#nDel').onclick=()=>{if(!confirm(`¿Eliminar a ${p.name} y todos sus registros?`))return;state.pets.list=L.filter(x=>x!==p);state.pets.records=state.pets.records.filter(r=>r.petId!==p.id);state.pets.meds=state.pets.meds.filter(r=>r.petId!==p.id);ui.pet='all';save();closeModal(true);render()};
  });
}
function editPetRecord(id){
  const R=state.pets.records,isNew=!id,x=isNew?{petId:ui.pet!=='all'?ui.pet:(state.pets.list[0]||{}).id,type:'Chequeo veterinario',title:'',date:today(),time:'',status:'Pendiente',vet:'',cost:'',notes:'',files:[]}:R.find(r=>r.id===id);
  let att;
  openModal(isNew?'Nuevo registro':'Registro',`
    <div class="grid2"><label class="field">Mascota<select id="rP">${opts(state.pets.list.map(p=>[p.id,p.name]),x.petId)}</select></label>
      <label class="field">Tipo<select id="rT">${opts(Object.keys(PET_TYPES),x.type)}</select></label></div>
    <label class="field">Detalle<input type="text" id="rN" value="${esc(x.title)}" placeholder="Ej: Vacuna triple felina, control de peso…"></label>
    <div class="grid3"><label class="field">Fecha<input type="date" id="rD" value="${x.date||''}"></label><label class="field">Hora<input type="time" id="rH" value="${x.time||''}"></label>
      <label class="field">Estado<select id="rS">${opts(['Pendiente','Realizado'],x.status)}</select></label></div>
    <div class="grid2"><label class="field">Veterinaria / lugar<input type="text" id="rV" value="${esc(x.vet)}"></label><label class="field">Costo (COP)<input type="number" id="rC" min="0" value="${x.cost||''}"></label></div>
    ${isNew||!x.txId?`<label class="check-line"><input type="checkbox" id="rFin"> Registrar el costo como gasto en Finanzas (categoría "Las niñas")</label>`:'<div class="small muted">Este costo ya está registrado en Finanzas.</div>'}
    <label class="field">Notas / indicaciones<textarea id="rNt">${esc(x.notes)}</textarea></label>
    <div class="field">Archivos (resultados, fórmulas, carné de vacunas)<div id="rF"></div></div>
    <label class="field">Próximo control (opcional: crea un recordatorio pendiente)<input type="date" id="rNx"></label>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="rDel">Eliminar</button>'}</div><button class="btn" id="rX">Cancelar</button><button class="btn primary" id="rOk">Guardar</button></div>`,()=>{
    att=attachEditor($('#rF'),x.files);
    $('#rX').onclick=()=>closeModal();
    $('#rOk').onclick=async()=>{const v={petId:val('rP'),type:val('rT'),title:val('rN'),date:val('rD'),time:val('rH'),status:val('rS'),vet:val('rV'),cost:+val('rC')||0,notes:$('#rNt').value,files:att.ids};
      await att.commit();let rec=x;if(isNew){rec={id:uid(),...v};R.push(rec)}else Object.assign(x,v);
      if($('#rFin')&&$('#rFin').checked&&v.cost>0){const tx={id:uid(),created:Date.now(),type:'gasto',date:v.date||today(),amount:v.cost,currency:'COP',category:'mascotas',account:state.finance.accounts[0],desc:`${petOf(v.petId).name}: ${v.title||v.type}`};state.finance.tx.push(tx);rec.txId=tx.id;toast('💰 Gasto registrado en Finanzas (cuenta '+esc(tx.account)+'). Puedes cambiar la cuenta allá.')}
      const nx=val('rNx');if(nx)R.push({id:uid(),petId:v.petId,type:v.type,title:v.title,date:nx,time:'',status:'Pendiente',vet:v.vet,cost:0,notes:'',files:[]});
      save();closeModal(true);render()};
    if(!isNew)$('#rDel').onclick=async()=>{if(!confirm('¿Eliminar este registro?'))return;await removeFiles(x.files);state.pets.records=R.filter(r=>r!==x);save();closeModal(true);render()};
  },false,()=>att&&att.rollback());
}
function editMed(id){
  const M=state.pets.meds,isNew=!id,x=isNew?{petId:ui.pet!=='all'?ui.pet:(state.pets.list[0]||{}).id,name:'',dose:'',freq:'',start:today(),end:'',active:true,notes:''}:M.find(m=>m.id===id);
  openModal(isNew?'Nuevo medicamento':'Medicamento',`
    <div class="grid2"><label class="field">Mascota<select id="mP">${opts(state.pets.list.map(p=>[p.id,p.name]),x.petId)}</select></label>
      <label class="field">Medicamento<input type="text" id="mN" value="${esc(x.name)}"></label>
      <label class="field">Dosis<input type="text" id="mDo" value="${esc(x.dose)}" placeholder="Ej: ½ tableta"></label>
      <label class="field">Frecuencia<input type="text" id="mF" value="${esc(x.freq)}" placeholder="Ej: cada 12 horas"></label>
      <label class="field">Desde<input type="date" id="mS" value="${x.start||''}"></label><label class="field">Hasta (opcional)<input type="date" id="mE" value="${x.end||''}"></label></div>
    <label class="check-line"><input type="checkbox" id="mA" ${x.active?'checked':''}> Lo está tomando actualmente</label>
    <label class="field">Notas<textarea id="mT">${esc(x.notes)}</textarea></label>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="mDel">Eliminar</button>'}</div><button class="btn" id="mX">Cancelar</button><button class="btn primary" id="mOk">Guardar</button></div>`,()=>{
    $('#mX').onclick=()=>closeModal();
    $('#mOk').onclick=()=>{const v={petId:val('mP'),name:val('mN'),dose:val('mDo'),freq:val('mF'),start:val('mS'),end:val('mE'),active:$('#mA').checked,notes:$('#mT').value};
      if(!v.name)return toast('Escribe el nombre del medicamento','bad');if(isNew)M.push({id:uid(),...v});else Object.assign(x,v);save();closeModal(true);render()};
    if(!isNew)$('#mDel').onclick=()=>{if(confirm('¿Eliminar este medicamento?')){state.pets.meds=M.filter(m=>m!==x);save();closeModal(true);render()}};
  });
}