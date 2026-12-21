
/* =========================================================
   EMPRESAS (profesional)
   ========================================================= */
const CO_STATUS={'Activa':'#16a34a','En pausa':'#f59e0b','Finalizada':'#94a3b8','Prospecto':'#60a5fa'};
const ACT_TYPES={'Taller':'#7a5af0','Charla / capacitación':'#2f6bff','Asesoría individual':'#14b8a6','Intervención grupal':'#ec4899','Evaluación / batería':'#f59e0b','Pausa activa':'#22c55e','Reunión':'#64748b','Informe':'#b45309','Otro':'#94a3b8'};
const ACT_ST={'Programada':'#f59e0b','Realizada':'#16a34a','Cancelada':'#94a3b8'};
const BILL=['Por facturar','Facturado','Pagado'];
const BILL_COL={'Por facturar':'#ec4899','Facturado':'#f59e0b','Pagado':'#16a34a'};
const CO=()=>state.companies;
const coOf=id=>CO().list.find(c=>c.id===id)||{name:'(empresa)',color:'#94a3b8'};
/* estado de facturación (compatible con versiones anteriores que solo tenían "billed") */
const billOf=a=>a.billing||(a.txId?'Pagado':a.billed?'Facturado':'Por facturar');
const actVal=a=>a.status==='Cancelada'?0:(+a.value||0);
const rateNum=r=>{const n=parseAmount(String(r||''));return n&&n>0?n:0};
const fmtRate=r=>{const s=String(r||'').trim();return /^[\d.,\s$]+$/.test(s)&&rateNum(s)?money(rateNum(s)):s};
function moneySummary(acts){
  const live=acts.filter(a=>a.status!=='Cancelada'&&+a.value>0),sum=f=>live.filter(f).reduce((s,a)=>s+actVal(a),0);
  return{total:sum(()=>true),toBill:sum(a=>billOf(a)==='Por facturar'),toBillDone:sum(a=>billOf(a)==='Por facturar'&&a.status==='Realizada'),toBillProg:sum(a=>billOf(a)==='Por facturar'&&a.status==='Programada'),
    toCollect:sum(a=>billOf(a)==='Facturado'),paid:sum(a=>billOf(a)==='Pagado'),paidYear:sum(a=>billOf(a)==='Pagado'&&(a.paidDate||a.date).slice(0,4)===today().slice(0,4))};
}

RENDER.empresas=function(){
  const el=$('#sec-empresas'),L=CO().list,t=today(),ym=t.slice(0,7);
  const allActs=L.flatMap(c=>(c.acts||[]).map(a=>({...a,co:c})));
  const monthDone=allActs.filter(a=>a.status==='Realizada'&&a.date.slice(0,7)===ym);
  const hours=monthDone.reduce((a,x)=>a+(+x.hours||0),0),people=monthDone.reduce((a,x)=>a+(+x.people||0),0);
  const M=moneySummary(allActs);
  const nextA=allActs.filter(a=>a.status==='Programada'&&a.date>=t).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))[0];
  if(!ui.company||!L.find(c=>c.id===ui.company))ui.company=(L.find(c=>c.status==='Activa')||L[0]||{}).id||null;
  const c=L.find(x=>x.id===ui.company);
  el.innerHTML=`
  <div class="stats">
    <div class="stat" style="--c:#7a5af0"><div class="lbl">Este mes</div><div class="val">${monthDone.length} <small style="font-size:14px;font-weight:600">actividades</small></div><div class="sub">${hours} h · ${people} personas${nextA?` · Próxima: ${fmtShort(nextA.date)}`:''}</div></div>
    <div class="stat" style="--c:#ec4899"><div class="lbl">Por facturar</div><div class="val">${money(M.toBill)}</div><div class="sub">${money(M.toBillDone)} ya realizado · ${money(M.toBillProg)} programado</div></div>
    <div class="stat" style="--c:#f59e0b"><div class="lbl">Por cobrar</div><div class="val">${money(M.toCollect)}</div><div class="sub">Facturado, pendiente de pago</div></div>
    <div class="stat" style="--c:#16a34a"><div class="lbl">Cobrado en ${t.slice(0,4)}</div><div class="val">${money(M.paidYear)}</div><div class="sub">Valor total registrado: ${money(M.total)}</div></div>
  </div>
  <div class="pt-layout">
    <div class="panel" style="padding:14px">
      <div style="display:flex;gap:8px;margin-bottom:10px;align-items:center"><b style="flex:1;padding-left:4px">Empresas</b><button class="btn primary icon" id="coAdd" title="Nueva empresa">${ic('plus')}</button></div>
      ${L.slice().sort((a,b)=>(a.status==='Activa'?0:1)-(b.status==='Activa'?0:1)||a.name.localeCompare(b.name)).map(x=>{const pt=(x.tasks||[]).filter(k=>!k.done).length,na=(x.acts||[]).filter(a=>a.status==='Programada').length,xm=moneySummary(x.acts||[]);
        return `<button class="pt-item ${x.id===ui.company?'sel':''}" data-co="${x.id}"><span class="ini" style="--c:${x.color}">${esc(initials(x.name))}</span>
        <span style="min-width:0;flex:1"><span style="display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.name)}</span><span class="small muted">${esc(x.status)}${na?` · ${na} programada${na>1?'s':''}`:''}${xm.toBill+xm.toCollect?` · ${compact(xm.toBill+xm.toCollect)} pendiente`:''}</span></span>
        ${pt?`<span class="pill" style="--c:#f59e0b">${pt}</span>`:''}</button>`}).join('')||'<div class="empty">Agrega las empresas que atiendes con el botón +</div>'}
    </div>
    <div>${c?companyDetail(c):'<div class="panel empty" style="padding:60px 20px">Crea una empresa para registrar tus actividades, horas, facturación y archivos.</div>'}</div>
  </div>`;
  $('#coAdd').onclick=()=>editCompany(null);
  $$('[data-co]',el).forEach(b=>b.onclick=()=>{ui.company=b.dataset.co;RENDER.empresas()});
  if(c)bindCompany(c);
};
function actRow(a){
  const b=billOf(a);
  return `<div class="row-item" data-act="${a.id}">${datebox(a.date)}<div class="row-main"><div class="t">${esc(a.title||a.type)}</div>
    <div class="s"><span class="pill" style="--c:${ACT_TYPES[a.type]||'#94a3b8'}">${esc(a.type)}</span>${a.time?`<span>${fmtTime(a.time)}</span>`:''}${+a.hours?`<span>${a.hours} h</span>`:''}${+a.people?`<span>${a.people} personas</span>`:''}${(a.files||[]).length?`<span>${ic('clip')} ${a.files.length}</span>`:''}</div>
    ${+a.value&&a.status!=='Cancelada'?`<div class="s" style="margin-top:6px"><b style="color:var(--text)">${money(a.value)}</b><button class="pill bill-btn" data-bill="${a.id}" style="--c:${BILL_COL[b]}" title="${b==='Pagado'?'Pagado':'Clic para pasar a: '+BILL[BILL.indexOf(b)+1]}">${b==='Pagado'?'✓ Pagado':b}${b!=='Pagado'?' →':''}</button>${a.invoice?`<span>N.º ${esc(a.invoice)}</span>`:''}</div>`:''}</div>
    ${a.status==='Programada'?`<button class="btn sm" data-adone="${a.id}" title="Marcar como realizada">✓</button>`:`<span class="pill" style="--c:${ACT_ST[a.status]}">${a.status}</span>`}</div>`;
}
function companyDetail(c){
  const t=today(),acts=(c.acts||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)),prog=acts.filter(a=>a.status==='Programada').reverse(),past=acts.filter(a=>a.status!=='Programada');
  const yr=t.slice(0,4),yd=past.filter(a=>a.status==='Realizada'&&a.date.slice(0,4)===yr),M=moneySummary(acts);
  const tasks=(c.tasks||[]).slice().sort((a,b)=>a.done-b.done||(a.due||'9').localeCompare(b.due||'9'));
  const actFiles=acts.filter(a=>(a.files||[]).some(id=>state.files[id]));
  return `<div class="panel">
    <div class="panel-head" style="align-items:flex-start"><span class="ini" style="--c:${c.color};width:52px;height:52px;font-size:18px">${esc(initials(c.name))}</span>
      <div style="margin-right:auto;min-width:0"><h3 style="margin:0;font-size:19px">${esc(c.name)}</h3><div class="small muted" style="margin-top:3px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill" style="--c:${CO_STATUS[c.status]}">${c.status}</span>${c.service?`<span>${esc(c.service)}</span>`:''}</div></div>
      <button class="btn sm" id="coEdit">${ic('edit')} Editar</button><button class="btn primary sm" id="actAdd">${ic('plus')} Actividad</button></div>
    <div class="info-grid">
      <div><span>Contacto</span><b>${esc(c.contact)||'—'}${c.role?` · ${esc(c.role)}`:''}</b></div>
      <div><span>Teléfono / correo</span><b>${esc([c.phone,c.email].filter(Boolean).join(' · '))||'—'}</b></div>
      <div><span>Tarifa</span><b>${esc(fmtRate(c.rate))||'—'}</b></div>
      <div><span>En ${yr}</span><b>${yd.length} realizada${yd.length===1?'':'s'} · ${yd.reduce((a,x)=>a+(+x.hours||0),0)} h${prog.length?` · ${prog.length} programada${prog.length>1?'s':''}`:''}</b></div>
    </div>
    <div class="money-row">
      <div><span>Valor total</span><b>${money(M.total)}</b></div>
      <div style="--c:${BILL_COL['Por facturar']}"><span>Por facturar</span><b>${money(M.toBill)}</b></div>
      <div style="--c:${BILL_COL['Facturado']}"><span>Por cobrar</span><b>${money(M.toCollect)}</b></div>
      <div style="--c:${BILL_COL['Pagado']}"><span>Cobrado</span><b>${money(M.paid)}</b></div>
    </div>
    <div class="two" style="margin-top:6px">
      <div><div class="subhead" style="margin-top:0">Programadas</div>${prog.map(actRow).join('')||'<div class="small muted">Nada programado.</div>'}</div>
      <div><div class="subhead" style="margin-top:0">Pendientes con esta empresa</div>
        <div class="addrow" style="display:flex;gap:6px;margin-bottom:8px"><input type="text" id="ctT" placeholder="Ej: Enviar informe" style="flex:1"><input type="date" id="ctD" style="width:140px;padding:6px 8px"><button class="btn sm" id="ctA">${ic('plus')}</button></div>
        ${tasks.map(k=>`<div class="task ${k.done?'done':''}" style="padding:9px 11px;margin-bottom:6px"><button class="check" data-ctk="${k.id}">✓</button><div class="task-main"><div class="task-text">${esc(k.text)}</div>${k.due?`<div class="task-meta"><span style="${!k.done&&k.due<t?'color:var(--bad);font-weight:600':''}">${fmtShort(k.due)} · ${relDays(k.due)}</span></div>`:''}</div><div class="task-actions"><button data-ctx="${k.id}">✕</button></div></div>`).join('')||'<div class="small muted">Sin pendientes 🎉</div>'}</div>
    </div>
    <div class="subhead">Historial de actividades</div>${past.map(actRow).join('')||'<div class="small muted">Aún no hay actividades realizadas.</div>'}
    <div class="subhead">📁 Archivos y documentos</div>
    <div class="two" style="margin-top:0">
      <div><div class="small muted" style="margin-bottom:6px">De la empresa (contrato, propuesta, cotizaciones…)</div>
        ${filesHTML(c.files,true)}
        <label class="btn sm" style="margin-top:8px">${ic('clip')} Adjuntar archivos<input type="file" id="coFiles" multiple hidden></label></div>
      <div><div class="small muted" style="margin-bottom:6px">De cada actividad (listas de asistencia, presentaciones, informes…)</div>
        ${actFiles.map(a=>`<div style="margin-bottom:10px"><div class="small" style="font-weight:600;margin-bottom:4px">${fmtShort(a.date)} · ${esc(a.title||a.type)}</div>${filesHTML(a.files,false)}</div>`).join('')||'<div class="small muted">Adjunta archivos dentro de cada actividad (botón ✎ o al crearla).</div>'}</div>
    </div>
    ${c.notes?`<div class="subhead">Notas</div><div style="white-space:pre-wrap">${esc(c.notes)}</div>`:''}
  </div>`;
}
function bindCompany(c){
  const el=$('#sec-empresas');
  $('#coEdit').onclick=()=>editCompany(c.id);$('#actAdd').onclick=()=>editAct(c.id,null);
  $$('[data-act]',el).forEach(r=>r.onclick=e=>{if(!e.target.closest('button'))editAct(c.id,r.dataset.act)});
  $$('[data-adone]',el).forEach(b=>b.onclick=()=>{const a=c.acts.find(x=>x.id===b.dataset.adone);a.status='Realizada';save();RENDER.empresas();toast('Actividad realizada. Ábrela para anotar horas, participantes o adjuntar la lista de asistencia.')});
  $$('[data-bill]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();const a=c.acts.find(x=>x.id===b.dataset.bill),cur=billOf(a);if(cur==='Pagado')return editAct(c.id,a.id);setBilling(c,a,BILL[BILL.indexOf(cur)+1])});
  const add=()=>{const v=val('ctT');if(!v)return;c.tasks=c.tasks||[];c.tasks.push({id:uid(),text:v,due:val('ctD'),done:false});save();RENDER.empresas();$('#ctT').focus()};
  $('#ctA').onclick=add;$('#ctT').onkeydown=e=>{if(e.key==='Enter')add()};
  $$('[data-ctk]',el).forEach(b=>b.onclick=()=>{const k=c.tasks.find(x=>x.id===b.dataset.ctk);k.done=!k.done;save();RENDER.empresas()});
  $$('[data-ctx]',el).forEach(b=>b.onclick=()=>{if(confirm('¿Eliminar este pendiente?')){c.tasks=c.tasks.filter(x=>x.id!==b.dataset.ctx);save();RENDER.empresas()}});
  // archivos de la empresa
  bindFileButtons(el,async id=>{if(!(c.files||[]).includes(id))return;if(!confirm('¿Quitar este archivo?'))return;c.files=c.files.filter(x=>x!==id);await removeFiles([id]);RENDER.empresas()});
  $('#coFiles').onchange=async e=>{const ids=await addFiles([...e.target.files]);c.files=(c.files||[]).concat(ids);save();RENDER.empresas();if(ids.length)toast(`📁 ${ids.length} archivo${ids.length>1?'s':''} guardado${ids.length>1?'s':''} en ${esc(c.name)}`)};
}
function setBilling(c,a,next){
  a.billing=next;
  if(next==='Facturado'&&!a.billedDate)a.billedDate=today();
  if(next==='Pagado'){if(!a.paidDate)a.paidDate=today();if(!a.txId&&+a.value>0)offerCompanyIncome(c,a)}
  save();RENDER.empresas();
}
function offerCompanyIncome(c,a){
  const el=toast(`🎉 ¡Pagado! ¿Registro ${money(a.value)} de ${esc(c.name)} como ingreso en Finanzas?<div style="display:flex;gap:6px;margin-top:8px"><button class="btn sm" data-ok>Sí, registrar</button><button class="btn sm ghost" data-no style="color:inherit">No</button></div>`,'',12000);
  $('[data-no]',el).onclick=()=>el.remove();
  $('[data-ok]',el).onclick=()=>{const tx={id:uid(),created:Date.now(),type:'ingreso',date:a.paidDate||today(),amount:+a.value,currency:'COP',category:'empresas',account:F().accounts.find(x=>/bancolombia/i.test(x))||F().accounts[0],desc:`Servicios ${c.name}`,note:a.title||a.type};
    tx.pf='we';F().tx.push(tx);a.txId=tx.id;save();el.remove();toast('💰 Ingreso registrado en Finanzas')};
}
function editCompany(id){
  const L=CO().list,isNew=!id,c=isNew?{name:'',status:'Activa',service:'',contact:'',role:'',phone:'',email:'',rate:'',notes:'',color:PALETTE[L.length%PALETTE.length],acts:[],tasks:[],files:[]}:L.find(x=>x.id===id);
  openModal(isNew?'Nueva empresa':c.name,`
    <div class="grid2"><label class="field">Empresa<input type="text" id="eN" value="${esc(c.name)}"></label><label class="field">Estado<select id="eS">${opts(Object.keys(CO_STATUS),c.status)}</select></label></div>
    <label class="field">Servicio que les prestas<input type="text" id="eSv" value="${esc(c.service)}" placeholder="Ej: Programa de bienestar, riesgo psicosocial, talleres…"></label>
    <div class="grid2"><label class="field">Persona de contacto<input type="text" id="eC" value="${esc(c.contact)}"></label><label class="field">Cargo<input type="text" id="eR" value="${esc(c.role)}" placeholder="Ej: Talento humano"></label>
      <label class="field">Teléfono<input type="text" id="eP" value="${esc(c.phone)}"></label><label class="field">Correo<input type="text" id="eE" value="${esc(c.email)}"></label>
      <label class="field">Tarifa por actividad (COP)<input type="text" id="eT" value="${esc(c.rate)}" placeholder="Ej: 250000"></label><label class="field">Color<input type="color" id="eCo" value="${c.color}" style="width:100%"></label></div>
    <label class="field">Notas<textarea id="eNo">${esc(c.notes)}</textarea></label>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="eDel">Eliminar</button>'}</div><button class="btn" id="eX">Cancelar</button><button class="btn primary" id="eOk">Guardar</button></div>`,()=>{
    $('#eX').onclick=()=>closeModal();
    $('#eOk').onclick=()=>{const v={name:val('eN'),status:val('eS'),service:val('eSv'),contact:val('eC'),role:val('eR'),phone:val('eP'),email:val('eE'),rate:val('eT'),color:$('#eCo').value,notes:$('#eNo').value};
      if(!v.name)return toast('Escribe el nombre de la empresa','bad');if(isNew){const n={id:uid(),acts:[],tasks:[],files:[],...v};L.push(n);ui.company=n.id}else Object.assign(c,v);save();closeModal(true);render()};
    if(!isNew)$('#eDel').onclick=async()=>{if(!confirm(`¿Eliminar ${c.name} y todo su historial y archivos?`))return;for(const a of c.acts||[])await removeFiles(a.files);await removeFiles(c.files);CO().list=L.filter(x=>x!==c);ui.company=null;save();closeModal(true);render()};
  });
}
function editAct(cid,id){
  const c=CO().list.find(x=>x.id===cid);c.acts=c.acts||[];
  const isNew=!id,a=isNew?{type:'Taller',title:'',date:today(),time:'',hours:'',people:'',status:'Programada',value:rateNum(c.rate)||'',billing:'Por facturar',invoice:'',notes:'',files:[]}:c.acts.find(x=>x.id===id);
  let att;
  openModal(isNew?`Nueva actividad · ${c.name}`:`Actividad · ${c.name}`,`
    <div class="grid2"><label class="field">Tipo<select id="aT">${opts(Object.keys(ACT_TYPES),a.type)}</select></label><label class="field">Estado<select id="aS">${opts(Object.keys(ACT_ST),a.status)}</select></label></div>
    <label class="field">Tema / título<input type="text" id="aN" value="${esc(a.title)}" placeholder="Ej: Manejo del estrés para líderes"></label>
    <div class="grid3"><label class="field">Fecha<input type="date" id="aD" value="${a.date}"></label><label class="field">Hora<input type="time" id="aH" value="${a.time||''}"></label><label class="field">Horas<input type="number" step="0.5" min="0" id="aHr" value="${a.hours||''}"></label>
      <label class="field">Participantes<input type="number" min="0" id="aP" value="${a.people||''}"></label></div>
    <div class="subhead" style="margin:4px 0 0">💰 Valor y facturación</div>
    <div class="grid3"><label class="field">Valor (COP)<input type="number" min="0" id="aV" value="${a.value||''}" placeholder="${rateNum(c.rate)?'Tarifa: '+money(rateNum(c.rate)):''}"></label>
      <label class="field">Facturación<select id="aB">${opts(BILL,billOf(a))}</select></label>
      <label class="field">N.º factura / cuenta de cobro<input type="text" id="aI" value="${esc(a.invoice||'')}"></label></div>
    <label class="field">Notas (temas tratados, acuerdos, observaciones)<textarea id="aNo">${esc(a.notes)}</textarea></label>
    <div class="field">Archivos (listas de asistencia, presentaciones, informes, fotos…)<div id="aF"></div></div>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="aDel">Eliminar</button>'}</div><button class="btn" id="aX">Cancelar</button><button class="btn primary" id="aOk">Guardar</button></div>`,()=>{
    att=attachEditor($('#aF'),a.files);
    $('#aX').onclick=()=>closeModal();
    $('#aOk').onclick=async()=>{const v={type:val('aT'),status:val('aS'),title:val('aN'),date:val('aD')||today(),time:val('aH'),hours:+val('aHr')||0,people:+val('aP')||0,value:+val('aV')||0,invoice:val('aI'),notes:$('#aNo').value,files:att.ids};
      const nb=val('aB'),prevB=isNew?'Por facturar':billOf(a);
      await att.commit();let rec=a;if(isNew){rec={id:uid(),billing:'Por facturar',...v};c.acts.push(rec)}else Object.assign(a,v);
      delete rec.billed;closeModal(true);
      if(nb!==prevB)setBilling(c,rec,nb);else{rec.billing=nb;save();render()}};
    if(!isNew)$('#aDel').onclick=async()=>{if(!confirm('¿Eliminar esta actividad?'))return;await removeFiles(a.files);c.acts=c.acts.filter(x=>x!==a);save();closeModal(true);render()};
  },true,()=>att&&att.rollback());
}