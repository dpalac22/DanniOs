
/* =========================================================
   FINANZAS
   ========================================================= */
const F=()=>state.finance;
const catOf=id=>F().categories.find(c=>c.id===id)||{id,name:'Sin categoría',color:'#666',type:'gasto'};
const catsFor=type=>F().categories.filter(c=>c.type===type||c.type==='ambos');
const toCOP=t=>t.amount*(t.currency==='COP'?1:(+F().rates[t.currency]||1));
const counted=t=>!catOf(t.category).excluded;
const pfTx=()=>F().tx.filter(t=>pfMatch(txPf(t)));
const monthTx=ym=>pfTx().filter(t=>t.date.slice(0,7)===ym);
function monthSums(ym){let inc=0,exp=0;monthTx(ym).filter(counted).forEach(t=>t.type==='ingreso'?inc+=toCOP(t):exp+=toCOP(t));return{inc,exp}}
function spentByCat(ym){const m={};monthTx(ym).filter(t=>t.type==='gasto'&&counted(t)).forEach(t=>m[t.category]=(m[t.category]||0)+toCOP(t));return m}
function autoCat(desc,type,amount){
  const D=(' '+String(desc||'').toUpperCase()+' ');
  for(const r of F().rules){
    const c=F().categories.find(x=>x.id===r.cat);if(!c)continue;
    if(c.type!==type&&c.type!=='ambos')continue;
    if(amount!=null&&((+r.min>0&&amount<+r.min)||(+r.max>0&&amount>+r.max)))continue;
    if(String(r.kw).toUpperCase().split('|').map(s=>s).some(k=>k.trim()&&D.includes(k.toUpperCase())))return r.cat;
  }
  return type==='ingreso'?'otros_ing':'otros';
}

function budgetAlerts(ym){
  const sp=spentByCat(ym),out=[];
  for(const [cat,b] of Object.entries(BUD())){
    if(!(b>0))continue;const s=sp[cat]||0,c=catOf(cat);
    if(s>b)out.push({kind:'bad',html:`⚠️ <span><b>Te pasaste en ${esc(c.name)}:</b> llevas ${money(s)} de ${money(b)} (${money(s-b)} por encima).</span>`});
    else if(s>=b*.85)out.push({kind:'warn',html:`🟡 <span><b>${esc(c.name)}</b> va en ${Math.round(s/b*100)}% del presupuesto (${money(s)} de ${money(b)}).</span>`});
  }
  return out;
}

function donutSVG(items,total){
  const R=68,C=2*Math.PI*R;let off=0;
  const segs=items.map(it=>{const len=it.value/total*C,g=items.length>1&&len>3?2:0;
    const s=`<circle r="${R}" cx="95" cy="95" fill="none" stroke="${it.color}" stroke-width="24" stroke-dasharray="${Math.max(len-g,0.01)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 95 95)"><title>${esc(it.label)}: ${money(it.value)} (${(it.value/total*100).toFixed(1)}%)</title></circle>`;off+=len;return s}).join('');
  return `<svg viewBox="0 0 190 190" role="img" aria-label="Gastos por categoría"><circle r="${R}" cx="95" cy="95" fill="none" stroke="var(--panel3)" stroke-width="24"/>${segs}
    <text x="95" y="90" text-anchor="middle" fill="var(--muted)" font-size="11">Total gastos</text>
    <text x="95" y="110" text-anchor="middle" fill="var(--text)" font-size="17" font-weight="650">${compact(total)}</text></svg>`;
}
function barsSVG(months){
  const W=420,H=210,pl=8,pr=8,pt=24,pb=28,max=Math.max(...months.map(m=>m.value),1),bw=(W-pl-pr)/months.length;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gastos de los últimos 6 meses">
    <line x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}" stroke="var(--line2)"/>
    ${months.map((m,i)=>{const h=(H-pt-pb)*m.value/max,x=pl+i*bw+bw*.2,w=bw*.6,y=H-pb-h;
      return `<g><rect x="${x}" y="${y}" width="${w}" height="${Math.max(h,1)}" rx="5" fill="${m.cur?'var(--accent)':'#3a3f50'}"><title>${monthLabel(m.ym)}: ${money(m.value)}</title></rect>
      <text x="${x+w/2}" y="${y-7}" text-anchor="middle" fill="${m.cur?'var(--text)':'var(--muted)'}" font-size="11" font-weight="600">${m.value&&(months.length<=8||m.cur)?compact(m.value):''}</text>
      <text x="${x+w/2}" y="${H-9}" text-anchor="middle" fill="${m.cur?'var(--text)':'var(--muted)'}" font-size="11.5">${monthShort(m.ym)}</text></g>`}).join('')}
  </svg>`;
}

function renderFinance(){
  if(ui.finView==='debts')return renderDebts();
  if(ui.finView!=='month')return renderFinanceYear();
  const el=$('#sec-finanzas'),ym=ui.month,{inc,exp}=monthSums(ym),save$=inc-exp,pct=inc>0?save$/inc*100:null;
  const sp=spentByCat(ym),items=Object.entries(sp).map(([c,v])=>({label:catOf(c).name,color:catOf(c).color,value:v})).sort((a,b)=>b.value-a.value);
  const months=[...Array(6)].map((_,i)=>{const m=addMonths(ym,i-5);return{ym:m,value:monthSums(m).exp,cur:m===ym}});
  const alerts=budgetAlerts(ym);
  const L=F().lastImport;
  const toReview=t=>(t.category==='otros'||t.category==='otros_ing')&&!t.note;
  const revN=monthTx(ym).filter(toReview).length;
  let list=monthTx(ym).filter(t=>(!ui.txType||t.type===ui.txType)&&(!ui.txCat||(ui.txCat==='__rev'?toReview(t):t.category===ui.txCat))&&(!ui.txAcc||t.account===ui.txAcc)&&(!ui.txQ||((t.desc||'')+' '+(t.note||'')).toLowerCase().includes(ui.txQ.toLowerCase())))
    .sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0));
  el.innerHTML=`
  <div class="alerts">${alerts.map(a=>`<div class="alert ${a.kind}">${a.html}</div>`).join('')}
    ${L&&pfTx().some(t=>t.batch===L.id)?`<div class="alert info">📥 <span style="flex:1">Última importación: ${L.count} movimientos de ${esc(L.account)} (${fmtShort(L.date)}).</span><button class="btn sm" id="undoImp">Deshacer importación</button></div>`:''}
  </div>
  <div class="toolbar" style="margin-top:0">
    ${finSeg()}
    <button class="btn icon" id="mPrev">‹</button><h2>${monthLabel(ym)}</h2><button class="btn icon" id="mNext">›</button>
    <button class="btn sm" id="mNow">Este mes</button>
    <div class="spacer"></div>
    <button class="btn" id="impCsv">📥 Importar del banco (PDF o CSV)</button>
    <button class="btn" id="addInc">+ Ingreso</button>
    <button class="btn primary" id="addExp">+ Gasto</button>
  </div>
  <div class="stats">
    <div class="stat" style="--c:var(--good)"><div class="lbl">Ingresos del mes</div><div class="val">${money(inc)}</div><div class="sub">${monthTx(ym).filter(t=>t.type==='ingreso'&&counted(t)).length} movimientos</div></div>
    <div class="stat" style="--c:var(--bad)"><div class="lbl">Gastos del mes</div><div class="val">${money(exp)}</div><div class="sub">${monthTx(ym).filter(t=>t.type==='gasto'&&counted(t)).length} movimientos</div></div>
    <div class="stat" style="--c:var(--accent)"><div class="lbl">% de ahorro</div><div class="val" style="color:${pct===null?'var(--muted)':pct>=20?'var(--good)':pct>=0?'var(--warn)':'var(--bad)'}">${pct===null?'—':pct.toFixed(1)+'%'}</div><div class="sub">${pct===null?'Registra ingresos para calcularlo':(save$>=0?'Ahorraste ':'Gastaste de más ')+money(Math.abs(save$))}</div></div>
    <div class="stat" style="--c:#60a5fa"><div class="lbl">Presupuesto usado</div>${(()=>{const tb=Object.entries(BUD()).reduce((a,[c,b])=>a+(+b||0),0);const used=Object.keys(BUD()).reduce((a,c)=>a+((+BUD()[c]>0)?(sp[c]||0):0),0);return tb?`<div class="val">${Math.round(used/tb*100)}%</div><div class="sub">${money(used)} de ${money(tb)}</div>`:`<div class="val" style="color:var(--muted)">—</div><div class="sub">Define presupuestos abajo</div>`})()}</div>
  </div>
  <div class="fin-grid">
    <div class="panel"><h3>Gastos por categoría</h3>${items.length?`<div class="donut-wrap">${donutSVG(items,exp)}<div class="leg-list">${items.map(i=>`<div class="leg-row"><i class="dot" style="--c:${i.color}"></i><span class="nm">${esc(i.label)}</span><span class="am">${money(i.value)}</span><span class="small muted" style="width:38px;text-align:right">${(i.value/exp*100).toFixed(0)}%</span></div>`).join('')}</div></div>`:'<div class="empty">Aún no hay gastos este mes.</div>'}</div>
    <div class="panel bars"><h3>Gastos de los últimos 6 meses</h3>${barsSVG(months)}<div class="small muted" style="margin-top:6px">Promedio: ${money(months.reduce((a,m)=>a+m.value,0)/6)} / mes</div></div>
  </div>
  <div class="panel" style="margin-top:14px">
    <div class="panel-head"><h3>Presupuesto mensual por categoría</h3><span class="small muted">Escribe cuánto quieres gastar como máximo al mes (en COP). Deja vacío para no usar presupuesto.</span></div>
    ${catsFor('gasto').filter(c=>!c.excluded).map(c=>{const s=sp[c.id]||0,b=+BUD()[c.id]||0,r=b?s/b:0,col=r>1?'var(--bad)':r>=.85?'var(--warn)':'var(--good)';
      return `<div class="budget-row"><div class="bname"><i class="dot" style="--c:${c.color}"></i><span>${esc(c.name)}</span></div>
      <div class="bprog">${b?`<div class="bar"><i style="width:${Math.min(r*100,100)}%;background:${col}"></i></div><div class="bnums">${money(s)} de ${money(b)} · <span style="color:${col}">${r>1?'excedido por '+money(s-b):'quedan '+money(b-s)}</span></div>`:`<div class="bnums">Gastado: ${money(s)}</div>`}</div>
      <input type="number" min="0" step="10000" data-budget="${c.id}" value="${b||''}" placeholder="Sin límite"></div>`}).join('')}
    ${(()=>{const ids=Object.keys(BUD()).filter(c=>+BUD()[c]>0),tb=ids.reduce((a,c)=>a+(+BUD()[c]),0),used=ids.reduce((a,c)=>a+(sp[c]||0),0),r=tb?used/tb:0,col=r>1?'var(--bad)':r>=.85?'var(--warn)':'var(--good)';
      return `<div class="budget-row budget-total"><div class="bname"><b>Total presupuesto</b></div>
        <div class="bprog">${tb?`<div class="bar"><i style="width:${Math.min(r*100,100)}%;background:${col}"></i></div><div class="bnums">${money(used)} de ${money(tb)} · <span style="color:${col}">${r>1?'excedido por '+money(used-tb):'quedan '+money(tb-used)}</span> · gasto total del mes: ${money(exp)}</div>`:`<div class="bnums">Define al menos un presupuesto para ver el total.</div>`}</div>
        <div class="num" style="text-align:right;font-weight:700;font-size:16px">${tb?money(tb):'—'}</div></div>`})()}
  </div>
  <div class="panel" style="margin-top:14px">
    ${revN?`<div class="alert warn" style="margin-bottom:12px">🔎 <span style="flex:1">Tienes <b>${revN}</b> movimiento${revN>1?'s':''} sin clasificar este mes (en "Otros" y sin nota).</span><button class="btn sm" id="revBtn">${ui.txCat==='__rev'?'Ver todos':'Revisarlos'}</button></div>`:''}
    <div class="panel-head"><h3>Movimientos de ${monthLabel(ym).toLowerCase()}</h3>
      <div class="filters">
        <input type="search" id="fq" placeholder="Buscar descripción o nota…" value="${esc(ui.txQ)}">
        <select id="ft"><option value="">Ingresos y gastos</option>${opts([['gasto','Solo gastos'],['ingreso','Solo ingresos']],ui.txType)}</select>
        <select id="fc"><option value="">Todas las categorías</option><option value="__rev" ${ui.txCat==='__rev'?'selected':''}>🔎 Sin clasificar</option>${opts(F().categories.map(c=>[c.id,c.name]),ui.txCat)}</select>
        <select id="fa"><option value="">Todas las cuentas</option>${opts(F().accounts,ui.txAcc)}</select>
      </div></div>
    ${list.length?`<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>¿A qué corresponde?</th><th>Categoría</th><th>Cuenta</th><th class="num">Monto</th><th></th></tr></thead><tbody>
    ${list.map(t=>`<tr data-id="${t.id}"><td style="white-space:nowrap">${fmtShort(t.date)}</td><td style="min-width:220px"><input type="text" class="note-in" data-note value="${esc(t.note||'')}" placeholder="✎ Escribe a qué corresponde…"><div class="small muted" style="margin-top:2px">${esc(t.desc)||'—'}</div></td>
      <td><select data-cat>${opts(catsFor(t.type).map(c=>[c.id,c.name]),t.category)}</select></td>
      <td style="white-space:nowrap">${esc(t.account)}</td>
      <td class="num ${t.type==='ingreso'?'pos':'neg'}">${t.type==='ingreso'?'+':'−'}${moneyCur(t.amount,t.currency)}${t.currency!=='COP'?`<div class="small muted">≈ ${money(toCOP(t))}</div>`:''}</td>
      <td style="white-space:nowrap"><select class="pfmv" data-pfmv title="Pasar este movimiento a otro perfil">${PROFILES().map(p=>`<option value="${p.id}" ${txPf(t)===p.id?'selected':''}>${p.emoji} ${esc(p.name)}</option>`).join('')}</select><button class="btn ghost sm" data-edit title="Editar">✎</button><button class="btn ghost sm" data-del title="Eliminar">✕</button></td></tr>`).join('')}
    </tbody></table></div>`:'<div class="empty">No hay movimientos para mostrar. Agrega uno o importa el CSV de tu banco.</div>'}
  </div>`;

  bindFinSeg(el);
  $('#mPrev').onclick=()=>{ui.month=addMonths(ui.month,-1);renderFinance()};
  $('#mNext').onclick=()=>{ui.month=addMonths(ui.month,1);renderFinance()};
  $('#mNow').onclick=()=>{ui.month=today().slice(0,7);renderFinance()};
  $('#addExp').onclick=()=>editTx(null,'gasto');
  $('#addInc').onclick=()=>editTx(null,'ingreso');
  $('#impCsv').onclick=openImport;
  if($('#undoImp'))$('#undoImp').onclick=()=>{if(!confirm(`¿Eliminar los ${L.count} movimientos de la última importación?`))return;F().tx=F().tx.filter(t=>t.batch!==L.id);F().lastImport=null;save();renderFinance();toast('Importación deshecha')};
  $$('[data-budget]',el).forEach(i=>i.onchange=()=>{const v=parseFloat(i.value);if(v>0)BUD()[i.dataset.budget]=v;else delete BUD()[i.dataset.budget];save();renderFinance()});
  $('#fq').oninput=e=>{ui.txQ=e.target.value;clearTimeout(window._fq);window._fq=setTimeout(()=>{renderFinance();const f=$('#fq');f.focus();f.setSelectionRange(f.value.length,f.value.length)},350)};
  $('#ft').onchange=e=>{ui.txType=e.target.value;renderFinance()};
  if($('#revBtn'))$('#revBtn').onclick=()=>{ui.txCat=ui.txCat==='__rev'?'':'__rev';renderFinance()};
  $$('[data-note]',el).forEach(i=>{i.onchange=()=>{const t=F().tx.find(x=>x.id===i.closest('tr').dataset.id);t.note=i.value.trim();save();toast('Nota guardada')};i.onkeydown=e=>{if(e.key==='Enter')i.blur()}});
  $('#fc').onchange=e=>{ui.txCat=e.target.value;renderFinance()};
  $('#fa').onchange=e=>{ui.txAcc=e.target.value;renderFinance()};
  $$('tr[data-id]',el).forEach(r=>{
    const t=F().tx.find(x=>x.id===r.dataset.id);
    const pm=$('[data-pfmv]',r);if(pm)pm.onchange=()=>{t.pf=pm.value;save();renderFinance();toast(`Movimiento pasado a ${pfOf(t.pf).emoji} ${esc(pfOf(t.pf).name)}`)};
    $('[data-cat]',r).onchange=e=>{t.category=e.target.value;save();checkBudget(t);renderFinance();offerRule(t)};
    $('[data-edit]',r).onclick=()=>editTx(t.id);
    $('[data-del]',r).onclick=()=>{if(confirm('¿Eliminar este movimiento?')){F().tx=F().tx.filter(x=>x!==t);save();renderFinance()}};
  });
}

/* al cambiar la categoría de un movimiento: aplicar a los iguales y recordar para próximas importaciones */
const normDesc=d=>String(d||'').toUpperCase().replace(/[0-9*#]+/g,' ').replace(/\s+/g,' ').trim();
function offerRule(t){
  const key=normDesc(t.desc);if(key.length<4)return;
  const sim=pfTx().filter(x=>x!==t&&x.type===t.type&&normDesc(x.desc)===key&&x.category!==t.category);
  const has=F().rules.some(r=>r.cat===t.category&&String(r.kw).toUpperCase().split('|').includes(key));
  if(!sim.length&&has)return;
  const el=toast(`Listo: <b>${esc(catOf(t.category).name)}</b>.${sim.length?` Hay ${sim.length} movimiento${sim.length>1?'s':''} más de «${esc(key)}».`:''}
    <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" data-ok>${sim.length?'Cambiarlos también y recordar':'Recordar para próximas importaciones'}</button><button class="btn sm ghost" data-no style="color:inherit">No, solo este</button></div>`,'',12000);
  $('[data-no]',el).onclick=()=>el.remove();
  $('[data-ok]',el).onclick=()=>{sim.forEach(x=>x.category=t.category);
    if(!has){F().rules=F().rules.filter(r=>String(r.kw).toUpperCase()!==key);F().rules.unshift({kw:key,cat:t.category})}
    save();el.remove();renderFinance();toast(`✅ ${sim.length?sim.length+' movimientos actualizados. ':''}Lo recordaré al importar.`)};
}
function checkBudget(t){
  if(t.type!=='gasto')return;const b=+BUD()[t.category];if(!(b>0))return;
  const s=spentByCat(t.date.slice(0,7))[t.category]||0;
  if(s>b)toast(`⚠️ Te pasaste del presupuesto de <b>${esc(catOf(t.category).name)}</b>: ${money(s)} de ${money(b)}`,'bad');
  else if(s>=b*.85)toast(`🟡 Ya usaste el ${Math.round(s/b*100)}% del presupuesto de <b>${esc(catOf(t.category).name)}</b>`);
}

function editTx(id,type){
  const isNew=!id,t=isNew?{type,date:today(),amount:'',currency:'COP',category:'',account:F().accounts[0],desc:''}:F().tx.find(x=>x.id===id);
  let curType=t.type;
  openModal(isNew?(type==='ingreso'?'Nuevo ingreso':'Nuevo gasto'):'Editar movimiento',`
    <div class="seg" id="tType"><button data-v="gasto" class="g">Gasto</button><button data-v="ingreso" class="i">Ingreso</button></div>
    <div class="grid2">
      <label class="field">Fecha<input type="date" id="tDate" value="${t.date}"></label>
      <label class="field">Monto<input type="number" id="tAmt" min="0" step="any" value="${t.amount}" placeholder="0"></label>
      <label class="field">Moneda<select id="tCur">${opts(F().currencies,t.currency)}</select></label>
      <label class="field">Cuenta<select id="tAcc">${opts(F().accounts,t.account)}</select></label>
    </div>
    <div class="grid2"><label class="field">Categoría<select id="tCat"></select></label>${pfSelectHTML('tPf',isNew?newPf():txPf(t),'Perfil')}</div>
    <label class="field">¿A qué corresponde?<input type="text" id="tNote" value="${esc(t.note||'')}" placeholder="Ej: Sesión de María G., almuerzo con mamá, cuota del crédito…"></label>
    <label class="field">Descripción (como aparece en el banco)<input type="text" id="tDesc" value="${esc(t.desc)}" placeholder="Ej: COMPRA EN EXITO"></label>
    <div class="modal-foot"><button class="btn" id="tCancel">Cancelar</button><button class="btn primary" id="tSave">Guardar</button></div>`,b=>{
    const setType=v=>{curType=v;$$('#tType button').forEach(x=>x.classList.toggle('on',x.dataset.v===v));
      const cur=$('#tCat').value||t.category;$('#tCat').innerHTML=opts(catsFor(v).map(c=>[c.id,c.name]),cur);};
    $$('#tType button').forEach(x=>x.onclick=()=>setType(x.dataset.v));setType(curType);
    let touched=!isNew;$('#tCat').onchange=()=>touched=true;
    $('#tDesc').oninput=()=>{if(!touched){$('#tCat').value=autoCat($('#tDesc').value,curType,parseFloat($('#tAmt').value)||null)}};
    $('#tCancel').onclick=closeModal;
    $('#tSave').onclick=()=>{
      const amt=parseFloat($('#tAmt').value);if(!(amt>0))return toast('Escribe un monto válido','bad');
      const v={type:curType,date:$('#tDate').value||today(),amount:amt,currency:$('#tCur').value,category:$('#tCat').value,account:$('#tAcc').value,desc:$('#tDesc').value.trim(),note:$('#tNote').value.trim(),pf:$('#tPf').value};
      let rec;if(isNew){rec={id:uid(),created:Date.now(),...v};F().tx.push(rec)}else{Object.assign(t,v);rec=t}
      if(v.pf!==curPf()&&curPf()!=='all')toast(`Movimiento pasado a ${pfOf(v.pf).emoji} ${esc(pfOf(v.pf).name)}`);
      save();closeModal();ui.month=v.date.slice(0,7);renderFinance();checkBudget(rec);
    };
  });
}

/* ---------- Importar CSV ---------- */
function parseCSV(text){
  text=text.replace(/^﻿/,'');
  const first=text.split(/\r?\n/).find(l=>l.trim())||'';
  const delim=[',',';','\t','|'].map(d=>[d,first.split(d).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;
    else if(c===delim){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}
    else f+=c;}
  if(f||row.length){row.push(f);rows.push(row)}
  return rows.map(r=>r.map(x=>x.trim())).filter(r=>r.some(x=>x));
}
function parseAmount(s){
  s=String(s??'').trim();if(!s)return null;
  const neg=/^-|^\(.*\)$|-$/.test(s.replace(/[$\s]/g,''));
  s=s.replace(/[^\d.,]/g,'');if(!s)return null;
  const lc=s.lastIndexOf(','),ld=s.lastIndexOf('.');
  if(lc>-1&&ld>-1)s=lc>ld?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
  else if(lc>-1){const p=s.split(',');s=(p.length===2&&p[1].length<=2)?p[0]+'.'+p[1]:s.replace(/,/g,'')}
  else if(ld>-1){const p=s.split('.');if(p.length>2||p[p.length-1].length===3)s=s.replace(/\./g,'')}
  const n=parseFloat(s);return isNaN(n)?null:(neg?-n:n);
}
const MES={ene:1,feb:2,mar:3,abr:4,may:5,jun:6,jul:7,ago:8,sep:9,sept:9,set:9,oct:10,nov:11,dic:12};
function parseDate(s){
  s=String(s??'').trim();let m;
  if(m=s.match(/^(\d{1,2})[\s\-\/.]+([a-záéíóú]{3,10})\.?[\s\-\/.,]+(\d{2,4})$/i)){const k=m[2].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const mo=MES[k]||MES[k.slice(0,4)]||MES[k.slice(0,3)];if(mo){let y=+m[3];if(y<100)y+=2000;const d=+m[1];return d>=1&&d<=31&&y>1990&&y<2100?`${y}-${pad(mo)}-${pad(d)}`:null}}
  s=s.split(/[ T]/)[0];
  const ok=(y,mo,d)=>{y=+y;mo=+mo;d=+d;if(y<100)y+=2000;if(mo<1||mo>12||d<1||d>31||y<1990||y>2100)return null;return `${y}-${pad(mo)}-${pad(d)}`};
  if(m=s.match(/^(\d{4})(\d{2})(\d{2})$/))return ok(m[1],m[2],m[3]);
  if(m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/))return ok(m[1],m[2],m[3]);
  if(m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/))return ok(m[3],m[2],m[1]);
  return null;
}
function guessCols(rows){
  const n=Math.max(...rows.map(r=>r.length)),sample=rows.slice(0,40),score=(fn)=>[...Array(n)].map((_,i)=>sample.filter(r=>fn(r[i])).length);
  const ds=score(v=>parseDate(v)),as=score(v=>v&&/\d/.test(v)&&parseAmount(v)!==null&&!parseDate(v)&&/[.,]|^-?\d{1,9}$/.test(v)),
        ts=[...Array(n)].map((_,i)=>sample.reduce((a,r)=>a+((r[i]&&parseAmount(r[i])===null)?r[i].length:0),0));
  const best=a=>a.indexOf(Math.max(...a));
  const date=best(ds);as[date]=-1;ts[date]=-1;const desc=best(ts);as[desc]=-1;
  // monto: preferimos la columna con valores negativos (débitos)
  const neg=[...Array(n)].map((_,i)=>as[i]<0?-1:sample.filter(r=>(parseAmount(r[i])||0)<0).length);
  const amount=Math.max(...neg)>0?best(neg):best(as);
  return{n,date,desc,amount};
}

function openImport(){
  openModal('Importar movimientos del banco',`
    <p class="muted small" style="margin:0">Selecciona el extracto o los movimientos que descargaste de la banca en línea, en <b>PDF</b> o <b>CSV</b>. El archivo se lee solo aquí, en tu navegador: no se envía a ningún lado.</p>
    <div class="grid2">
      <label class="field">¿De qué cuenta es este archivo?<select id="iAcc">${opts(F().accounts)}</select></label>
      <label class="field">Moneda<select id="iCur">${opts(F().currencies,'COP')}</select></label>
    </div>
    <label class="field">Archivo (PDF o CSV)<input type="file" id="iFile" accept=".pdf,application/pdf,.csv,.txt,text/csv"></label>
    <div id="iStep2"></div>`,b=>{
    $('#iFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;
      if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){
        $('#iStep2').innerHTML='<div class="empty">📄 Leyendo el PDF…</div>';
        try{
          const r=await pdfToRows(f);
          if(!r.rows.length){$('#iStep2').innerHTML='';return toast('No encontré movimientos en este PDF. Si es un documento escaneado o una foto, no se puede leer; descárgalo de nuevo desde la banca en línea.','bad')}
          const acc=F().accounts.find(a=>r.bank&&a.toLowerCase().includes(r.bank.toLowerCase()));if(acc)$('#iAcc').value=acc;
          step2(r.rows);toast(`📄 Leí ${r.rows.length-1} movimientos en ${r.pages} ${r.pages===1?'página':'páginas'}${r.bank?' de '+r.bank:''}. Revísalos antes de importar.`);
        }catch(err){$('#iStep2').innerHTML='';
          toast(err&&/sin internet|lector/.test(err.message)?'Para leer PDFs necesito internet un momento (para cargar el lector de PDF). Conéctate e inténtalo de nuevo.':err&&err.name==='PasswordException'?'No se pudo abrir: el PDF tiene clave.':'No pude leer ese PDF. Si me lo compartes, lo ajusto para tu banco.','bad')}
        return;
      }
      const rd=new FileReader();rd.onload=()=>{let txt=rd.result;
        if(txt.includes('�')){const r2=new FileReader();r2.onload=()=>step2(parseCSV(r2.result));r2.readAsText(f,'windows-1252')}
        else step2(parseCSV(txt));};
      rd.readAsText(f,'utf-8');};
  },true);
}
function step2(rows){
  if(!rows.length)return toast('El archivo está vacío o no es un CSV válido','bad');
  const g=guessCols(rows);
  const hasHeader=!rows[0].some(v=>parseDate(v))&&!rows[0].some(v=>parseAmount(v)!==null&&/\d{3}/.test(v));
  const colOpts=sel=>[...Array(g.n)].map((_,i)=>`<option value="${i}" ${i===sel?'selected':''}>Col ${i+1}: ${esc((rows[hasHeader?0:0][i]||'').slice(0,28))}</option>`).join('');
  $('#iStep2').innerHTML=`
    <div class="panel" style="padding:14px;display:flex;flex-direction:column;gap:10px">
      <div class="small muted">Revisa que cada dato esté en la columna correcta (lo adiviné automáticamente):</div>
      <div class="grid2">
        <label class="field">Fecha<select id="cD">${colOpts(g.date)}</select></label>
        <label class="field">Descripción<select id="cT">${colOpts(g.desc)}</select></label>
        <label class="field">Monto (o Débitos)<select id="cA">${colOpts(g.amount)}</select></label>
        <label class="field">Créditos (solo si el banco los separa)<select id="cC"><option value="-1">— No aplica —</option>${colOpts(-2)}</select></label>
      </div>
      <label class="check-line"><input type="checkbox" id="cH" ${hasHeader?'checked':''}> La primera fila son títulos (no un movimiento)</label>
      <label class="check-line"><input type="checkbox" id="cI"> Los gastos vienen en <b>positivo</b> (típico en extractos de tarjeta de crédito)</label>
    </div>
    <div id="iPrev"></div>
    <div class="modal-foot"><button class="btn" id="iCancel">Cancelar</button><button class="btn primary" id="iGo">Importar</button></div>`;
  let built=[];
  const build=()=>{
    const dc=+$('#cD').value,tc=+$('#cT').value,ac=+$('#cA').value,cc=+$('#cC').value,inv=$('#cI').checked,acc=$('#iAcc').value,cur=$('#iCur').value;
    const existing=new Map();F().tx.forEach(t=>{const k=[t.date,Math.round(t.amount*100),t.account,(t.desc||'').toLowerCase()].join('|');existing.set(k,(existing.get(k)||0)+1)});
    let skipped=0,dups=0;built=[];
    (($('#cH').checked)?rows.slice(1):rows).forEach(r=>{
      const date=parseDate(r[dc]),desc=(r[tc]||'').replace(/\s+/g,' ').trim();let type,amount;
      if(cc>=0){const d=parseAmount(r[ac])||0,c=parseAmount(r[cc])||0;if(Math.abs(c)>0){type='ingreso';amount=Math.abs(c)}else if(Math.abs(d)>0){type='gasto';amount=Math.abs(d)}}
      else{let n=parseAmount(r[ac]);if(n){if(inv)n=-n;type=n<0?'gasto':'ingreso';amount=Math.abs(n)}}
      if(!date||!amount){skipped++;return}
      const k=[date,Math.round(amount*100),acc,desc.toLowerCase()].join('|');
      if(existing.get(k)>0){existing.set(k,existing.get(k)-1);dups++;return}
      built.push({id:uid(),created:Date.now(),date,desc,type,amount,currency:cur,account:acc,category:autoCat(desc,type,amount),note:''});
    });
    const g=built.filter(t=>t.type==='gasto').length,i=built.length-g;
    $('#iPrev').innerHTML=`<div class="small" style="margin-bottom:8px"><b>${built.length}</b> movimientos listos (${g} gastos, ${i} ingresos)${dups?` · <span class="muted">${dups} ya existían y se omitirán</span>`:''}${skipped?` · <span class="muted">${skipped} filas sin fecha o monto se ignoran</span>`:''}</div>
      ${built.length?`<div class="small muted" style="margin-bottom:6px">Puedes corregir la categoría y escribir a qué corresponde cada uno aquí mismo, o después en la tabla.</div>
      <div class="table-wrap" style="max-height:380px;overflow:auto"><table><thead><tr><th>Fecha</th><th>Descripción del banco</th><th>Categoría</th><th>¿A qué corresponde?</th><th class="num">Monto</th></tr></thead><tbody>
      ${built.map((t,ix)=>`<tr><td style="white-space:nowrap">${fmtShort(t.date)}</td><td>${esc(t.desc)}</td>
        <td><select data-pcat="${ix}">${opts(catsFor(t.type).map(c=>[c.id,c.name]),t.category)}</select></td>
        <td><input type="text" class="note-in" data-pnote="${ix}" placeholder="✎ Opcional"></td>
        <td class="num ${t.type==='ingreso'?'pos':''}">${t.type==='ingreso'?'+':'−'}${moneyCur(t.amount,t.currency)}</td></tr>`).join('')}</tbody></table></div>`:''}`;
    $$('[data-pcat]').forEach(s=>s.onchange=e=>{e.stopPropagation();built[+s.dataset.pcat].category=s.value});
    $$('[data-pnote]').forEach(s=>s.onchange=e=>{e.stopPropagation();built[+s.dataset.pnote].note=s.value.trim()});
  };
  $$('#iStep2 select,#iStep2 input,#iAcc,#iCur').forEach(x=>x.onchange=build);build();
  $('#iCancel').onclick=closeModal;
  $('#iGo').onclick=()=>{
    if(!built.length)return toast('No hay movimientos para importar','bad');
    const batch=uid(),bpf=newPf();built.forEach(t=>{t.batch=batch;t.pf=bpf});F().tx.push(...built);
    F().lastImport={id:batch,count:built.length,account:$('#iAcc').value,date:today()};
    const months=built.map(t=>t.date.slice(0,7)).sort();ui.month=months[months.length-1];
    save();closeModal();renderFinance();
    toast(`✅ Importados ${built.length} movimientos. Revisa las categorías en la tabla; puedes cambiarlas con un clic.`);
    budgetAlerts(ui.month).filter(a=>a.kind==='bad').forEach(a=>toast(a.html,'bad'));
  };
}
