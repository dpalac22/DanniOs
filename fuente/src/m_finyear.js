
/* =========================================================
   FINANZAS · RESUMEN DEL AÑO
   ========================================================= */
const finSeg=()=>`<div class="seg"><button data-fv="year" class="${!ui.finView||ui.finView==='year'?'on':''}">Resumen del año</button><button data-fv="month" class="${ui.finView==='month'?'on':''}">Mes a mes</button><button data-fv="debts" class="${ui.finView==='debts'?'on':''}">Pagos pendientes${(F().debts||[]).filter(d=>!debtDone(d)).length?` <span class="cnt-mini">${(F().debts||[]).filter(d=>!debtDone(d)).length}</span>`:''}</button></div>`;
function bindFinSeg(el){$$('[data-fv]',el).forEach(b=>b.onclick=()=>{ui.finView=b.dataset.fv;renderFinance()})}
function yearBarsSVG(data){
  const W=760,H=250,pl=6,pr=6,pt=26,pb=44,max=Math.max(1,...data.map(d=>Math.max(d.inc,d.exp))),bw=(W-pl-pr)/12;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ingresos y gastos por mes">
    <line x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}" stroke="var(--line2)"/>
    ${data.map((d,i)=>{const x=pl+i*bw,w=bw*.3,hI=(H-pt-pb)*d.inc/max,hE=(H-pt-pb)*d.exp/max,net=d.inc-d.exp;
      return `<g data-ym="${d.ym}" style="cursor:pointer"><rect x="${x}" y="${pt-10}" width="${bw}" height="${H-pt-pb+10}" fill="transparent"><title>${monthLabel(d.ym)}\nIngresos: ${money(d.inc)}\nGastos: ${money(d.exp)}\nBalance: ${money(net)}</title></rect>
      <rect x="${x+bw*.18}" y="${H-pb-hI}" width="${w}" height="${Math.max(hI,d.inc?2:0)}" rx="5" fill="#34c38f" pointer-events="none"/>
      <rect x="${x+bw*.52}" y="${H-pb-hE}" width="${w}" height="${Math.max(hE,d.exp?2:0)}" rx="5" fill="#ff8f7a" pointer-events="none"/>
      <text x="${x+bw/2}" y="${H-pb+16}" text-anchor="middle" font-size="11.5" fill="var(--muted)" pointer-events="none">${monthShort(d.ym)}</text>
      ${d.inc||d.exp?`<text x="${x+bw/2}" y="${H-pb+32}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${net>=0?'#16a34a':'#dc2626'}" pointer-events="none">${net>=0?'+':'−'}${compact(Math.abs(net))}</text>`:''}</g>`}).join('')}
  </svg>`;
}
function renderFinanceYear(){
  const el=$('#sec-finanzas'),y=ui.finYear||new Date().getFullYear();ui.finYear=y;
  const months=[...Array(12)].map((_,i)=>`${y}-${pad(i+1)}`);
  const data=months.map(ym=>({ym,...monthSums(ym)}));
  const inc=data.reduce((a,d)=>a+d.inc,0),exp=data.reduce((a,d)=>a+d.exp,0),net=inc-exp,pct=inc>0?net/inc*100:null;
  const withData=data.filter(d=>d.inc||d.exp);
  const avgExp=withData.length?exp/withData.length:0;
  const catMonth={},incMonth={};
  pfTx().filter(t=>t.date.slice(0,4)===String(y)&&counted(t)).forEach(t=>{const m=+t.date.slice(5,7)-1,tgt=t.type==='gasto'?catMonth:incMonth;
    (tgt[t.category]=tgt[t.category]||Array(12).fill(0))[m]+=toCOP(t)});
  const rowsOf=obj=>Object.entries(obj).map(([c,arr])=>({c,arr,tot:arr.reduce((a,b)=>a+b,0)})).sort((a,b)=>b.tot-a.tot);
  const expRows=rowsOf(catMonth),incRows=rowsOf(incMonth);
  const items=expRows.map(r=>({label:catOf(r.c).name,color:catOf(r.c).color,value:r.tot}));
  const maxExpM=withData.slice().sort((a,b)=>b.exp-a.exp)[0],bestSave=withData.filter(d=>d.inc>0).sort((a,b)=>(b.inc-b.exp)-(a.inc-a.exp))[0];
  const yearBudget=Object.values(BUD()).reduce((a,b)=>a+(+b||0),0);
  const table=(rows,title)=>rows.length?`<div class="subhead">${title}</div><div class="table-wrap"><table class="ytable"><thead><tr><th>Categoría</th>${months.map(m=>`<th class="num">${monthShort(m)}</th>`).join('')}<th class="num">Total</th></tr></thead><tbody>
    ${rows.map(r=>{const c=catOf(r.c),mx=Math.max(...r.arr,1);return `<tr><td style="white-space:nowrap"><i class="dot" style="--c:${c.color}"></i> ${esc(c.name)}</td>${r.arr.map(v=>`<td class="num" style="${v?`background:color-mix(in srgb,${c.color} ${Math.round(8+30*v/mx)}%,transparent)`:''}">${v?compact(v):'<span class="muted">·</span>'}</td>`).join('')}<td class="num"><b>${money(r.tot)}</b></td></tr>`}).join('')}
    </tbody></table></div>`:'';
  el.innerHTML=`
  <div class="toolbar" style="margin-top:0">
    ${finSeg()}
    <button class="btn icon" id="yPrev">‹</button><h2>${y}</h2><button class="btn icon" id="yNext">›</button>
    <div class="spacer"></div>
    <button class="btn" id="impCsv">📥 Importar del banco (PDF o CSV)</button>
    <button class="btn" id="addInc">+ Ingreso</button>
    <button class="btn primary" id="addExp">+ Gasto</button>
  </div>
  <div class="stats">
    <div class="stat" style="--c:#16a34a"><div class="lbl">Ingresos del año</div><div class="val">${money(inc)}</div><div class="sub">${withData.length} ${withData.length===1?'mes':'meses'} con movimientos</div></div>
    <div class="stat" style="--c:#ef4444"><div class="lbl">Gastos del año</div><div class="val">${money(exp)}</div><div class="sub">Promedio ${money(avgExp)} / mes</div></div>
    <div class="stat" style="--c:#7a5af0"><div class="lbl">Ahorro del año</div><div class="val" style="color:${pct===null?'var(--muted)':pct>=20?'var(--good)':pct>=0?'var(--warn)':'var(--bad)'}">${pct===null?'—':pct.toFixed(1)+'%'}</div><div class="sub">${pct===null?'Sin ingresos registrados':(net>=0?'Ahorraste ':'Gastaste de más ')+money(Math.abs(net))}</div></div>
    <div class="stat" style="--c:#f59e0b"><div class="lbl">Mayor gasto del año</div><div class="val" style="font-size:19px">${items[0]?esc(items[0].label):'—'}</div><div class="sub">${items[0]?`${money(items[0].value)} · ${(items[0].value/exp*100).toFixed(0)}% del total`:'Sin gastos'}</div></div>
  </div>
  <div class="panel" style="margin-top:16px">
    <div class="panel-head"><span class="ph-icon">${ic('card')}</span><div style="margin-right:auto"><h3 style="margin:0">Ingresos vs. gastos por mes</h3><div class="small muted">Toca un mes para ver su detalle</div></div>
      <div class="legend"><span><i style="--c:#34c38f"></i>Ingresos</span><span><i style="--c:#ff8f7a"></i>Gastos</span><span class="small">+/− balance del mes</span></div></div>
    <div class="bars">${yearBarsSVG(data)}</div>
  </div>
  <div class="fin-grid">
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('pulse')}</span><h3>Gastos del año por categoría</h3></div>
      ${items.length?`<div class="donut-wrap">${donutSVG(items.slice(0,10),items.slice(0,10).reduce((a,i)=>a+i.value,0))}<div class="leg-list">${items.slice(0,10).map(i=>`<div class="leg-row"><i class="dot" style="--c:${i.color}"></i><span class="nm">${esc(i.label)}</span><span class="am">${money(i.value)}</span><span class="small muted" style="width:38px;text-align:right">${(i.value/exp*100).toFixed(0)}%</span></div>`).join('')}</div></div>`:'<div class="empty">Aún no hay gastos este año.</div>'}</div>
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('star')}</span><h3>Destacados de ${y}</h3></div>
      <div class="me-info" style="margin-top:0">
        <div class="me-row"><span class="ri">${ic('up')}</span><div><span>Mes con más gastos</span><b>${maxExpM?`${monthLabel(maxExpM.ym)} · ${money(maxExpM.exp)}`:'—'}</b></div></div>
        <div class="me-row"><span class="ri">${ic('checkc')}</span><div><span>Mes en que más ahorraste</span><b>${bestSave?`${monthLabel(bestSave.ym)} · ${money(bestSave.inc-bestSave.exp)}`:'—'}</b></div></div>
        <div class="me-row"><span class="ri">${ic('card')}</span><div><span>Gasto promedio mensual</span><b>${money(avgExp)}</b></div></div>
        <div class="me-row"><span class="ri">${ic('calendar')}</span><div><span>Presupuesto mensual definido</span><b>${yearBudget?`${money(yearBudget)} / mes · ${money(yearBudget*12)} al año`:'Sin presupuesto'}</b></div></div>
        <div class="me-row"><span class="ri">${ic('users')}</span><div><span>Ingresos por consulta psicológica</span><b>${money((incMonth.consulta||[]).reduce((a,b)=>a+b,0))}</b></div></div>
      </div></div>
  </div>
  <div class="panel" style="margin-top:16px"><div class="panel-head"><span class="ph-icon">${ic('book')}</span><h3>Mes a mes por categoría</h3></div>
    ${table(expRows,'Gastos')}${table(incRows,'Ingresos')}${!expRows.length&&!incRows.length?'<div class="empty">Sin movimientos en este año.</div>':''}</div>`;
  bindFinSeg(el);
  $('#yPrev').onclick=()=>{ui.finYear=y-1;renderFinance()};$('#yNext').onclick=()=>{ui.finYear=y+1;renderFinance()};
  $('#impCsv').onclick=openImport;$('#addExp').onclick=()=>editTx(null,'gasto');$('#addInc').onclick=()=>editTx(null,'ingreso');
  $$('[data-ym]',el).forEach(g=>g.onclick=()=>{ui.month=g.dataset.ym;ui.finView='month';renderFinance()});
}