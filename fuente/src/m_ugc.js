
/* =========================================================
   UGC Y MARCAS (profesional)
   ========================================================= */
const UGC_STAGES=[['Propuesta','#a78bfa'],['Negociación','#60a5fa'],['Producción','#f59e0b'],['Entregado','#ec4899'],['Pagado','#22c55e']];
const BRAND_ST={'Prospecto':'#94a3b8','En conversación':'#60a5fa','Activa':'#22c55e','En pausa':'#f59e0b'};
const U=()=>state.ugc;
const brandOf=id=>U().brands.find(b=>b.id===id)||{name:'(sin marca)',color:'#94a3b8'};
const ugcAmount=c=>+c.fee||0;

RENDER.ugc=function(){
  const el=$('#sec-ugc'),t=today(),C=U().collabs,y=t.slice(0,4);
  const paidY=C.filter(c=>c.stage==='Pagado'&&(c.paidDate||c.due||'').slice(0,4)===y).reduce((a,c)=>a+ugcAmount(c),0);
  const toCollect=C.filter(c=>c.stage==='Entregado').reduce((a,c)=>a+ugcAmount(c),0);
  const pipeline=C.filter(c=>['Propuesta','Negociación','Producción'].includes(c.stage)).reduce((a,c)=>a+ugcAmount(c),0);
  const next=C.filter(c=>c.due&&!['Entregado','Pagado'].includes(c.stage)).sort((a,b)=>a.due.localeCompare(b.due))[0];
  const tab=ui.ugcTab||'tablero';
  el.innerHTML=`
  <div class="stats">
    <div class="stat" style="--c:#22c55e"><div class="lbl">Cobrado en ${y}</div><div class="val">${money(paidY)}</div><div class="sub">${C.filter(c=>c.stage==='Pagado').length} colaboraciones pagadas</div></div>
    <div class="stat" style="--c:#ec4899"><div class="lbl">Por cobrar</div><div class="val">${money(toCollect)}</div><div class="sub">${C.filter(c=>c.stage==='Entregado').length} entregadas sin pago · muévelas a "Pagado" al recibir el dinero</div></div>
    <div class="stat" style="--c:#f59e0b"><div class="lbl">En curso</div><div class="val">${money(pipeline)}</div><div class="sub">Propuestas, negociación y producción</div></div>
    <div class="stat" style="--c:#7a5af0"><div class="lbl">Próxima entrega</div><div class="val" style="font-size:18px">${next?fmtDayShort(next.due):'—'}</div><div class="sub">${next?`${esc(brandOf(next.brandId).name)} · ${relDays(next.due)}`:'Sin entregas pendientes'}</div></div>
  </div>
  <div class="toolbar">
    <div class="seg"><button data-ut="tablero" class="${tab==='tablero'?'on':''}">Colaboraciones</button><button data-ut="marcas" class="${tab==='marcas'?'on':''}">Marcas</button><button data-ut="tarifas" class="${tab==='tarifas'?'on':''}">Mis tarifas</button></div>
    <div class="spacer"></div>
    ${tab==='marcas'?`<button class="btn primary" id="uAddB">${ic('plus')} Marca</button>`:tab==='tarifas'?`<button class="btn primary" id="uAddR">${ic('plus')} Tarifa</button>`:`<button class="btn" id="uAddB">${ic('plus')} Marca</button><button class="btn primary" id="uAddC">${ic('plus')} Colaboración</button>`}
  </div>
  ${tab==='tablero'?`<div class="kanban">${UGC_STAGES.map(([s,col])=>{const L=C.filter(c=>c.stage===s).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
    return `<div class="kcol"><div class="khead"><span class="dot" style="--c:${col}"></span><b>${s}</b><span class="small muted">${L.length}</span><span class="small muted" style="margin-left:auto">${L.length?compact(L.reduce((a,c)=>a+ugcAmount(c),0)):''}</span></div>
      <div class="kbody drop" data-stage="${s}">${L.map(c=>{const b=brandOf(c.brandId),dl=(c.items||[]),dn=dl.filter(i=>i.done).length,late=c.due&&c.due<t&&!['Entregado','Pagado'].includes(c.stage);
        return `<div class="kcard" draggable="true" data-col="${c.id}" style="--st:${b.color||col}">
          <div class="chips"><span class="chip net" style="--c:${b.color||col}">${esc(b.name)}</span>${c.platform?`<span class="chip">#${esc(c.platform)}</span>`:''}</div>
          <div class="card-title" style="margin-top:7px">${esc(c.title)}</div>
          ${dl.length?`<div class="small muted" style="margin-top:6px">Entregables ${dn}/${dl.length}</div><span class="pdots sm">${dl.map(i=>`<i class="${i.done?'on':''}" style="--c:${b.color||col}"></i>`).join('')}</span>`:''}
          ${c.invoice?`<div class="small muted" style="margin-top:4px">Cuenta de cobro N.º ${esc(c.invoice)}</div>`:''}
          <div class="kfoot"><span class="${late?'late':''}">${c.due?`${ic('clock')} ${fmtShort(c.due)}`:''}</span><b>${c.fee?money(c.fee):''}</b></div></div>`}).join('')||'<div class="empty small">Arrastra aquí</div>'}</div></div>`}).join('')}</div>`
  :tab==='marcas'?`<div class="res-grid">${U().brands.map(b=>{const cs=C.filter(c=>c.brandId===b.id),tot=cs.filter(c=>c.stage==='Pagado').reduce((a,c)=>a+ugcAmount(c),0);
    return `<div class="panel res" data-brand="${b.id}"><div style="display:flex;gap:12px;align-items:center"><span class="ini" style="--c:${b.color}">${esc(initials(b.name))}</span>
      <div style="min-width:0"><div style="font-weight:650">${esc(b.name)}</div><span class="pill" style="--c:${BRAND_ST[b.status]||'#94a3b8'}">${esc(b.status)}</span></div></div>
      <div class="small muted">${[b.contact,b.email,b.ig].filter(Boolean).map(esc).join(' · ')||'Sin datos de contacto'}</div>
      ${(b.files||[]).length?`<div class="small muted">${ic('clip')} ${b.files.length} archivo${b.files.length>1?'s':''}</div>`:''}
      <div class="small" style="margin-top:auto">${cs.length} colaboraci${cs.length===1?'ón':'ones'} · cobrado ${money(tot)}</div></div>`}).join('')||'<div class="empty">Agrega las marcas con las que hablas o quieres trabajar.</div>'}</div>`
  :`<div class="panel"><p class="small muted" style="margin-top:0">Tu lista de precios de referencia. Te ayuda a cotizar rápido y a ser coherente con todas las marcas.</p>
    ${U().rates.map((r,i)=>`<div class="rowline"><input type="text" data-rn="${i}" value="${esc(r.name)}" placeholder="Ej: Video UGC 30 s"><input type="number" data-rp="${i}" value="${r.price||''}" placeholder="Precio COP" style="width:150px"><input type="text" data-rd="${i}" value="${esc(r.note||'')}" placeholder="Incluye…" style="flex:1"><button class="btn ghost sm" data-rx="${i}">✕</button></div>`).join('')||'<div class="empty">Aún no tienes tarifas.</div>'}</div>`}`;
  $$('[data-ut]',el).forEach(b=>b.onclick=()=>{ui.ugcTab=b.dataset.ut;RENDER.ugc()});
  if($('#uAddB'))$('#uAddB').onclick=()=>editBrand(null);
  if($('#uAddC'))$('#uAddC').onclick=()=>editCollab(null);
  if($('#uAddR'))$('#uAddR').onclick=()=>{U().rates.push({name:'',price:0,note:''});save();RENDER.ugc()};
  $$('[data-brand]',el).forEach(c=>c.onclick=()=>editBrand(c.dataset.brand));
  $$('[data-col]',el).forEach(c=>{c.onclick=()=>editCollab(c.dataset.col);
    c.ondragstart=e=>{e.dataTransfer.setData('text/plain','ugc:'+c.dataset.col);setTimeout(()=>c.classList.add('dragging'),0)};c.ondragend=()=>c.classList.remove('dragging')});
  $$('.kbody',el).forEach(z=>{z.ondragover=e=>{e.preventDefault();z.classList.add('over')};z.ondragleave=e=>{if(!z.contains(e.relatedTarget))z.classList.remove('over')};
    z.ondrop=e=>{e.preventDefault();z.classList.remove('over');const [k,id]=(e.dataTransfer.getData('text/plain')||'').split(':');if(k!=='ugc')return;setStage(C.find(c=>c.id===id),z.dataset.stage)}});
  $$('[data-rn]',el).forEach(i=>i.onchange=()=>{U().rates[i.dataset.rn].name=i.value;save()});
  $$('[data-rp]',el).forEach(i=>i.onchange=()=>{U().rates[i.dataset.rp].price=+i.value||0;save()});
  $$('[data-rd]',el).forEach(i=>i.onchange=()=>{U().rates[i.dataset.rd].note=i.value;save()});
  $$('[data-rx]',el).forEach(b=>b.onclick=()=>{U().rates.splice(b.dataset.rx,1);save();RENDER.ugc()});
};
function setStage(c,stage){
  if(!c||c.stage===stage)return;c.stage=stage;
  if(stage==='Entregado'&&!c.deliveredDate)c.deliveredDate=today();
  if(stage==='Pagado'){if(!c.paidDate)c.paidDate=today();if(!c.txId&&ugcAmount(c)>0)askRegisterIncome(c)}
  save();RENDER.ugc();
}
function askRegisterIncome(c){
  const el=toast(`🎉 ¡Pagado! ¿Registro ${money(ugcAmount(c))} como ingreso en Finanzas?<div style="display:flex;gap:6px;margin-top:8px"><button class="btn sm" data-ok>Sí, registrar</button><button class="btn sm ghost" data-no style="color:inherit">No</button></div>`,'',12000);
  $('[data-no]',el).onclick=()=>el.remove();
  $('[data-ok]',el).onclick=()=>{const tx={id:uid(),created:Date.now(),type:'ingreso',date:c.paidDate||today(),amount:ugcAmount(c),currency:'COP',category:'marcas',account:F().accounts.find(a=>/bancolombia/i.test(a))||F().accounts[0],desc:`UGC ${brandOf(c.brandId).name}`,note:c.title};
    tx.pf='danni';F().tx.push(tx);c.txId=tx.id;save();el.remove();toast('💰 Ingreso registrado en Finanzas')};
}
function editBrand(id){
  const B=U().brands,isNew=!id,b=isNew?{name:'',status:'Prospecto',contact:'',email:'',ig:'',phone:'',notes:'',color:PALETTE[B.length%PALETTE.length]}:B.find(x=>x.id===id);
  let att;
  openModal(isNew?'Nueva marca':b.name,`
    <div class="grid2"><label class="field">Marca<input type="text" id="bN" value="${esc(b.name)}"></label><label class="field">Estado<select id="bS">${opts(Object.keys(BRAND_ST),b.status)}</select></label>
      <label class="field">Persona de contacto<input type="text" id="bC" value="${esc(b.contact)}"></label><label class="field">Correo<input type="text" id="bE" value="${esc(b.email)}"></label>
      <label class="field">Instagram / TikTok<input type="text" id="bI" value="${esc(b.ig)}" placeholder="@marca"></label><label class="field">Color<input type="color" id="bCo" value="${b.color}" style="width:100%"></label></div>
    <label class="field">Notas (qué buscan, tono, condiciones…)<textarea id="bNo">${esc(b.notes)}</textarea></label>
    <div class="field">Archivos de la marca (contrato marco, media kit, manual de marca…)<div id="bFi"></div></div>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="bDel">Eliminar</button>'}</div><button class="btn" id="bX">Cancelar</button><button class="btn primary" id="bOk">Guardar</button></div>`,()=>{
    att=attachEditor($('#bFi'),b.files);
    $('#bX').onclick=()=>closeModal();
    $('#bOk').onclick=async()=>{const v={name:val('bN'),status:val('bS'),contact:val('bC'),email:val('bE'),ig:val('bI'),color:$('#bCo').value,notes:$('#bNo').value,files:att.ids};
      if(!v.name)return toast('Escribe el nombre de la marca','bad');await att.commit();if(isNew)B.push({id:uid(),...v});else Object.assign(b,v);save();closeModal(true);render()};
    if(!isNew)$('#bDel').onclick=()=>{if(U().collabs.some(c=>c.brandId===b.id))return toast('Esta marca tiene colaboraciones; elimínalas primero','bad');if(confirm('¿Eliminar esta marca?')){removeFiles(b.files);U().brands=B.filter(x=>x!==b);save();closeModal(true);render()}};
  },true,()=>att&&att.rollback());
}
function editCollab(id){
  if(!U().brands.length){toast('Primero agrega una marca');return editBrand(null)}
  const C=U().collabs,isNew=!id,c=isNew?{title:'',brandId:U().brands[0].id,stage:'Propuesta',platform:'Instagram',fee:'',due:'',pubDate:'',rights:'',items:[],notes:'',files:[]}:C.find(x=>x.id===id);
  let att,items=(c.items||[]).map(i=>({...i}));
  const drawItems=()=>{$('#cIt').innerHTML=items.map((it,i)=>`<div class="rowline"><button class="check ${it.done?'on':''}" data-it="${i}" type="button">✓</button><input type="text" data-itn="${i}" value="${esc(it.text)}"><button class="btn ghost sm" data-itx="${i}" type="button">✕</button></div>`).join('')+`<div class="rowline"><input type="text" id="cItN" placeholder="Ej: 1 video vertical 30 s + 3 fotos"><button class="btn sm" id="cItA" type="button">Añadir</button></div>`;
    $$('[data-it]').forEach(b=>b.onclick=()=>{items[+b.dataset.it].done=!items[+b.dataset.it].done;drawItems()});
    $$('[data-itn]').forEach(i=>i.onchange=()=>{items[+i.dataset.itn].text=i.value});
    $$('[data-itx]').forEach(b=>b.onclick=()=>{items.splice(+b.dataset.itx,1);drawItems()});
    const add=()=>{const v=val('cItN');if(v){items.push({text:v,done:false});drawItems();$('#cItN').focus()}};$('#cItA').onclick=add;$('#cItN').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}}};
  openModal(isNew?'Nueva colaboración':'Colaboración',`
    <label class="field">Proyecto<input type="text" id="cT" value="${esc(c.title)}" placeholder="Ej: Campaña lanzamiento sérum"></label>
    <div class="grid3"><label class="field">Marca<select id="cB">${opts(U().brands.map(b=>[b.id,b.name]),c.brandId)}</select></label>
      <label class="field">Etapa<select id="cS">${opts(UGC_STAGES.map(s=>s[0]),c.stage)}</select></label>
      <label class="field">Plataforma<select id="cP">${opts(['Instagram','TikTok','YouTube','Threads','Solo para la marca (UGC)','Varias'],c.platform)}</select></label>
      <label class="field">Valor (COP)<input type="number" id="cF" value="${c.fee||''}"></label>
      <label class="field">Fecha de entrega<input type="date" id="cD" value="${c.due||''}"></label>
      <label class="field">Fecha de publicación<input type="date" id="cPu" value="${c.pubDate||''}"></label></div>
    <div class="grid2"><label class="field">Derechos de uso / condiciones<input type="text" id="cR" value="${esc(c.rights)}" placeholder="Ej: 3 meses en pauta, sin exclusividad"></label>
      <label class="field">N.º cuenta de cobro / factura<input type="text" id="cInv" value="${esc(c.invoice||'')}"></label></div>
    <div class="field">Entregables<div id="cIt"></div></div>
    <label class="field">Notas / brief<textarea id="cN">${esc(c.notes)}</textarea></label>
    <div class="field">Archivos (brief, contrato, cuenta de cobro…)<div id="cFi"></div></div>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="cDel">Eliminar</button>'}</div><button class="btn" id="cX">Cancelar</button><button class="btn primary" id="cOk">Guardar</button></div>`,()=>{
    att=attachEditor($('#cFi'),c.files);drawItems();
    $('#cX').onclick=()=>closeModal();
    $('#cOk').onclick=async()=>{const v={title:val('cT'),brandId:val('cB'),platform:val('cP'),fee:+val('cF')||0,due:val('cD'),pubDate:val('cPu'),rights:val('cR'),invoice:val('cInv'),notes:$('#cN').value,items:items.filter(i=>i.text.trim()),files:att.ids};
      if(!v.title)return toast('Escribe el nombre del proyecto','bad');
      await att.commit();let rec=c;if(isNew){rec={id:uid(),stage:'Propuesta',...v};C.push(rec)}else Object.assign(c,v);
      const st=val('cS');closeModal(true);if(rec.stage!==st)setStage(rec,st);else{save();render()}};
    if(!isNew)$('#cDel').onclick=async()=>{if(!confirm('¿Eliminar esta colaboración?'))return;await removeFiles(c.files);U().collabs=C.filter(x=>x!==c);save();closeModal(true);render()};
  },true,()=>att&&att.rollback());
}