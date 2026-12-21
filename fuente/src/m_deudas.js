
/* =========================================================
   FINANZAS · PAGOS PENDIENTES (deudas y abonos)
   ========================================================= */
const DEBTS=()=>{F().debts=F().debts||[];return F().debts};
const DEBTS_PF=()=>DEBTS().filter(d=>pfMatch(debtPf(d)));
const debtPaid=d=>(d.payments||[]).reduce((s,p)=>s+(+p.amount||0),0);
const debtLeft=d=>Math.max(0,(+d.total||0)-debtPaid(d));
const debtPct=d=>+d.total>0?Math.min(100,debtPaid(d)/d.total*100):0;
const debtDone=d=>+d.total>0&&debtLeft(d)<=0.5;
function progressBar(pct,big){const col=pct>=100?'linear-gradient(90deg,#34d399,#16a34a)':'linear-gradient(90deg,#9a7bff,#f39bbd 60%,#ffb48f)';
  return `<div class="pbar ${big?'big':''}"><i style="width:${Math.max(pct,pct>0?2:0)}%;background:${col}"></i><span>${Math.round(pct)}%</span></div>`}
function renderDebts(){
  const el=$('#sec-finanzas'),L=DEBTS_PF(),act=L.filter(d=>!debtDone(d)),done=L.filter(debtDone),t=today();
  const tot=act.reduce((s,d)=>s+(+d.total||0),0),paid=act.reduce((s,d)=>s+debtPaid(d),0),left=tot-paid,pct=tot?paid/tot*100:0;
  const monthPaid=L.reduce((s,d)=>s+(d.payments||[]).filter(p=>!p.initial&&p.date.slice(0,7)===t.slice(0,7)).reduce((a,p)=>a+(+p.amount||0),0),0);
  const nextDue=act.filter(d=>d.due).sort((a,b)=>a.due.localeCompare(b.due))[0];
  const card=d=>{const p=debtPct(d),late=d.due&&d.due<t&&!debtDone(d),soon=d.due&&!late&&daysBetween(t,d.due)<=7,pays=(d.payments||[]).map((x,i)=>({...x,_i:i})).sort((a,b)=>b.date.localeCompare(a.date)||b._i-a._i),open=ui.debtOpen===d.id;
    return `<div class="panel debt" style="--c:${d.color||'#7a5af0'}">
      <div class="panel-head" style="margin-bottom:10px"><span class="ini" style="--c:${d.color||'#7a5af0'}">${esc(initials(d.to))}</span>
        <div style="margin-right:auto;min-width:0"><h3 style="margin:0">${esc(d.to)}</h3><div class="small muted">${esc(d.concept||'')}${d.due?` · ${debtDone(d)?'':'límite '}${fmtShort(d.due)}`:''}</div></div>
        ${debtDone(d)?'<span class="pill" style="--c:#16a34a">✓ Pagado</span>':late?`<span class="pill" style="--c:#ef4444">Vencido ${relDays(d.due)}</span>`:soon?`<span class="pill" style="--c:#f59e0b">Vence ${relDays(d.due)}</span>`:''}
        <button class="btn ghost sm" data-dedit="${d.id}" title="Editar">${ic('edit')}</button></div>
      ${progressBar(p)}
      <div class="debt-nums"><div><span>Total</span><b>${money(d.total)}</b></div><div><span>Abonado</span><b style="color:var(--good)">${money(debtPaid(d))}</b></div><div><span>Saldo</span><b style="color:${debtDone(d)?'var(--good)':'var(--bad)'}">${money(debtLeft(d))}</b></div></div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px">
        ${debtDone(d)?'':`<button class="btn primary sm" data-pay="${d.id}">${ic('plus')} Abono</button>`}
        <button class="btn ghost sm" data-dhist="${d.id}">${open?'Ocultar':'Ver'} abonos (${pays.length})</button>
        ${pays[0]?`<span class="small muted" style="margin-left:auto">Último: ${money(pays[0].amount)} · ${fmtShort(pays[0].date)}</span>`:''}</div>
      ${open?`<div class="debt-hist">${pays.map(x=>`<div class="mk-li"><span class="datebox" style="width:46px;padding:3px 0"><span>${parseISO(x.date).toLocaleDateString('es-CO',{month:'short'}).replace('.','')}</span><b style="font-size:15px">${+x.date.slice(8)}</b></span>
        <span style="flex:1;min-width:0">${esc(x.note||'Abono')}${x.txId?' <span class="small muted">· en Finanzas</span>':''}</span><b>${money(x.amount)}</b><button class="btn ghost sm" data-pdel="${d.id}|${x.id}" title="Eliminar abono">✕</button></div>`).join('')||'<div class="small muted">Aún no hay abonos.</div>'}</div>`:''}
      ${d.notes?`<div class="small muted" style="margin-top:8px;white-space:pre-wrap">📝 ${esc(d.notes)}</div>`:''}
    </div>`};
  el.innerHTML=`
  <div class="toolbar" style="margin-top:0">${finSeg()}<div class="spacer"></div><button class="btn primary" id="dAdd">${ic('plus')} Pago pendiente</button></div>
  <div class="stats">
    <div class="stat" style="--c:#7a5af0"><div class="lbl">Total adeudado</div><div class="val">${money(tot)}</div><div class="sub">${act.length} pago${act.length===1?'':'s'} pendiente${act.length===1?'':'s'}</div></div>
    <div class="stat" style="--c:#16a34a"><div class="lbl">Abonado</div><div class="val">${money(paid)}</div><div class="sub">${money(monthPaid)} abonado este mes</div></div>
    <div class="stat" style="--c:#ef4444"><div class="lbl">Saldo por pagar</div><div class="val">${money(left)}</div><div class="sub">${nextDue?`Próximo límite: ${esc(nextDue.to)} · ${relDays(nextDue.due)}`:'Sin fechas límite'}</div></div>
    <div class="stat" style="--c:#f59e0b"><div class="lbl">Ya pagados</div><div class="val">${done.length}</div><div class="sub">${money(done.reduce((s,d)=>s+(+d.total||0),0))} saldados en total</div></div>
  </div>
  ${act.length?`<div class="panel" style="margin-top:16px"><div class="panel-head"><span class="ph-icon">${ic('checkc')}</span><div style="margin-right:auto"><h3 style="margin:0">Progreso total de tus pagos</h3><div class="small muted">Has pagado ${money(paid)} de ${money(tot)} · te faltan ${money(left)}</div></div></div>
    ${progressBar(pct,true)}
    <div class="debt-stack">${act.map(d=>`<span style="flex:${+d.total||1};--c:${d.color||'#7a5af0'}" title="${esc(d.to)}: ${Math.round(debtPct(d))}% pagado · saldo ${money(debtLeft(d))}"><i style="width:${debtPct(d)}%"></i><em>${esc(d.to)}</em></span>`).join('')}</div>
    <div class="small muted" style="margin-top:6px">Cada franja es una deuda (su ancho depende del total) y se va llenando con tus abonos.</div></div>`:''}
  <div class="debt-grid">${act.map(card).join('')||`<div class="panel empty" style="padding:40px;grid-column:1/-1">${L.length?'🎉 ¡No tienes pagos pendientes!':'Registra aquí lo que debes: a quién, cuánto y cada abono que hagas. Verás cómo avanza cada pago y el total.'}</div>`}</div>
  ${done.length?`<div class="subhead">✓ Pagados</div><div class="debt-grid">${done.map(card).join('')}</div>`:''}`;
  bindFinSeg(el);
  $('#dAdd').onclick=()=>editDebt(null);
  $$('[data-dedit]',el).forEach(b=>b.onclick=()=>editDebt(b.dataset.dedit));
  $$('[data-pay]',el).forEach(b=>b.onclick=()=>addPayment(b.dataset.pay));
  $$('[data-dhist]',el).forEach(b=>b.onclick=()=>{ui.debtOpen=ui.debtOpen===b.dataset.dhist?null:b.dataset.dhist;renderDebts()});
  $$('[data-pdel]',el).forEach(b=>b.onclick=()=>{const [did,pid]=b.dataset.pdel.split('|'),d=L.find(x=>x.id===did),p=d.payments.find(x=>x.id===pid);
    if(!confirm(`¿Eliminar el abono de ${money(p.amount)}?${p.txId?' También se quitará el gasto registrado en Finanzas.':''}`))return;
    if(p.txId)F().tx=F().tx.filter(x=>x.id!==p.txId);d.payments=d.payments.filter(x=>x!==p);save();renderDebts()});
}
function editDebt(id){
  const L=DEBTS(),isNew=!id,d=isNew?{to:'',concept:'',total:'',due:'',notes:'',color:PALETTE[L.length%PALETTE.length],payments:[]}:L.find(x=>x.id===id);
  openModal(isNew?'Nuevo pago pendiente':`Pago pendiente · ${d.to}`,`
    <div class="grid2"><label class="field">¿A quién se le debe?<input type="text" id="dTo" value="${esc(d.to)}" placeholder="Ej: Mamá, Banco X, Juan…"></label>
      <label class="field">Concepto<input type="text" id="dCo" value="${esc(d.concept)}" placeholder="Ej: Préstamo, compra del portátil…"></label>
      <label class="field">Total a pagar (COP)<input type="number" min="0" id="dTot" value="${d.total||''}"></label>
      <label class="field">Fecha límite (opcional)<input type="date" id="dDue" value="${d.due||''}"></label></div>
    ${isNew?`<label class="field">¿Ya has abonado algo? (opcional)<input type="number" min="0" id="dIni" placeholder="Monto ya pagado antes de hoy"></label>`:''}
    <div class="grid2"><label class="field">Color<input type="color" id="dCol" value="${d.color}" style="width:100%"></label>${pfSelectHTML('dPf',isNew?newPf():debtPf(d),'Perfil')}</div>
    <label class="field">Notas<textarea id="dNo" placeholder="Condiciones, cuotas acordadas…">${esc(d.notes||'')}</textarea></label>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="dDel">Eliminar</button>'}</div><button class="btn" id="dX">Cancelar</button><button class="btn primary" id="dOk">Guardar</button></div>`,()=>{
    $('#dX').onclick=()=>closeModal();
    $('#dOk').onclick=()=>{const v={to:val('dTo'),concept:val('dCo'),total:+val('dTot')||0,due:val('dDue'),color:$('#dCol').value,notes:$('#dNo').value,pf:$('#dPf').value};
      if(!v.to)return toast('Escribe a quién se le debe','bad');if(!(v.total>0))return toast('Escribe el total a pagar','bad');
      if(isNew){const n={id:uid(),created:today(),payments:[],...v};const ini=+val('dIni')||0;if(ini>0)n.payments.push({id:uid(),date:today(),amount:Math.min(ini,v.total),note:'Abonos anteriores',initial:true});L.push(n)}
      else Object.assign(d,v);save();closeModal(true);renderDebts()};
    if(!isNew)$('#dDel').onclick=()=>{if(!confirm(`¿Eliminar el pago pendiente con ${d.to} y todos sus abonos? (los gastos ya registrados en Finanzas se conservan)`))return;F().debts=L.filter(x=>x!==d);save();closeModal(true);renderDebts()};
  });
}
function addPayment(id){
  const d=DEBTS().find(x=>x.id===id),left=debtLeft(d);
  openModal(`Abono a ${d.to}`,`
    <div class="small muted" style="margin-top:-6px">${esc(d.concept||'')} · Saldo actual <b style="color:var(--text)">${money(left)}</b> de ${money(d.total)}</div>
    <div class="grid2"><label class="field">Monto del abono<input type="number" min="0" id="aM" placeholder="Ej: 200000"></label><label class="field">Fecha<input type="date" id="aD" value="${today()}"></label></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${[.25,.5].map(f=>left*f>=1000?`<button class="btn sm" type="button" data-fill="${Math.round(left*f)}">${Math.round(f*100)}% · ${money(left*f)}</button>`:'').join('')}<button class="btn sm" type="button" data-fill="${Math.round(left)}">Todo el saldo · ${money(left)}</button></div>
    <label class="field">Nota (opcional)<input type="text" id="aN" placeholder="Ej: cuota de noviembre, transferencia Nequi…"></label>
    <div class="panel" style="padding:12px;box-shadow:none">
      <label class="check-line"><input type="checkbox" id="aFin"> Registrar también como gasto en Finanzas (categoría "Pagos pendientes")</label>
      <label class="field" style="margin-top:8px">Desde la cuenta<select id="aAcc">${opts(F().accounts,F().accounts.find(a=>/bancolombia/i.test(a))||F().accounts[0])}</select></label>
      <div class="small muted" style="margin-top:6px">Déjalo sin marcar si este pago ya va a aparecer cuando importes el extracto del banco, para no contarlo dos veces.</div></div>
    <div id="aPrev"></div>
    <div class="modal-foot"><button class="btn" id="aX">Cancelar</button><button class="btn primary" id="aOk">Guardar abono</button></div>`,()=>{
    const prev=()=>{const m=+val('aM')||0,np=Math.min(100,(debtPaid(d)+m)/d.total*100);$('#aPrev').innerHTML=m?`<div class="small muted" style="margin-bottom:6px">Con este abono quedarías en:</div>${progressBar(np)}<div class="small" style="margin-top:6px">Saldo restante: <b>${money(Math.max(0,left-m))}</b></div>`:''};
    $('#aM').oninput=prev;$$('[data-fill]').forEach(b=>b.onclick=()=>{$('#aM').value=b.dataset.fill;prev()});
    $('#aX').onclick=()=>closeModal();
    $('#aOk').onclick=()=>{const m=+val('aM')||0;if(!(m>0))return toast('Escribe el monto del abono','bad');
      if(m>left+0.5&&!confirm(`El abono (${money(m)}) es mayor que el saldo (${money(left)}). ¿Guardarlo así?`))return;
      const p={id:uid(),date:val('aD')||today(),amount:m,note:val('aN')};
      if($('#aFin').checked){const tx={id:uid(),created:Date.now(),pf:debtPf(d),type:'gasto',date:p.date,amount:m,currency:'COP',category:'pagos_pend',account:val('aAcc'),desc:`Abono a ${d.to}`,note:p.note||d.concept||''};F().tx.push(tx);p.txId=tx.id}
      d.payments=d.payments||[];d.payments.push(p);save();closeModal(true);renderDebts();
      if(debtDone(d))toast(`🎉 ¡Terminaste de pagarle a ${esc(d.to)}! ${money(d.total)} saldados.`,'',9000);else toast(`✅ Abono guardado. Llevas el ${Math.round(debtPct(d))}% · te faltan ${money(debtLeft(d))}`)};
  });
}