
/* =========================================================
   MERCADO DE LA CASA (personal) — separado de Finanzas
   ========================================================= */
// id, nombre, color, ¿es comida?, días típicos entre compras
const MK_CATS=[
  ['frutas','Frutas y verduras','#22c55e',1,7],
  ['proteinas','Proteínas (carnes, pollo, pescado, huevos)','#ef4444',1,7],
  ['lacteos','Lácteos','#60a5fa',1,7],
  ['granos','Granos, cereales y panadería','#f59e0b',1,15],
  ['despensa','Despensa (aceites, salsas, café…)','#a16207',1,30],
  ['bebidas','Bebidas','#06b6d4',1,15],
  ['snacks','Snacks y dulces','#ec4899',1,15],
  ['aseo','Aseo del hogar','#64748b',0,30],
  ['personal','Cuidado personal','#d946ef',0,30],
  ['mascotas','Las niñas (mascotas)','#fb923c',0,30],
  ['otros','Otros','#94a3b8',0,30],
];
const MK_IDEAL_DEFAULT={frutas:30,proteinas:25,lacteos:12,granos:15,despensa:8,bebidas:5,snacks:5};
const MK_UNITS=['und','kg','g','lb','L','ml','paquete','docena'];
const MK_PAY=['Efectivo','Débito','Tarjeta de crédito','Transferencia'];
// palabras para adivinar la categoría (en orden de prioridad)
const MK_KW=[
  ['mascotas','comi ?da ?ga[a-z]*|comidagato[a-z]*|comidaperro[a-z]*|comida para gato|comida para perro|gato|perro|concentrado|arena para gato|arena gato|comida gato|comida perro|snack mascota|mascota|whiskas|chunky|dog chow|cat chow|pedigree|felix|hills|purina|agility|br for cat'],
  ['personal','shampoo|champu|acondicionador|crema dental|pasta dental|cepillo de dientes|desodorante|jabon de bano|jabon corporal|jabon de tocador|toalla higienica|toallas higienicas|protector diario|tampon|crema corporal|seda dental|enjuague bucal|maquina de afeitar|cuchilla|algodon|copitos'],
  ['aseo','detergente|jabon en polvo|jabon rey|jabon loza|lavaloza|axion|cloro|blanqueador|suavizante|limpiador|desinfectante|fabuloso|esponja|papel higienico|servilleta|servilletas|toalla de cocina|bolsa de basura|bolsas de basura|ambientador|limpido|varsol|guantes|trapero|escoba'],
  ['snacks','margarita|de todito|natuchips|chocoramo|super ricas|yupi|tostacos|cheetos|platanitos|choclitos|boliqueso|gol\\b|jet\\b|galleta|galletas|papas fritas|papitas|chitos|doritos|chocolatina|chocolatinas|dulce|dulces|helado|mecato|mani|gomitas|brownie|ponque|torta|wafer|caramelo|chicle|crispetas|popetas|natilla|bocadillo|arequipe'],
  ['bebidas','refajo|pola|aguila|poker|club colombia|corona|gaseosa|coca cola|jugo|agua|cerveza|vino|te|aromatica|bebida|soda|energizante|pony malta|malta|limonada|kombucha'],
  ['lacteos','lech|alpina|alqueria|colanta|parmalat|deslactosada|semidescremada|kumis|lecheck|leche|queso|quesito|yogur|yogurt|kumis|mantequilla|crema de leche|kefir|cuajada|mozzarella|suero'],
  ['proteinas','pepper[a-z]*|peperon[a-z]*|salami|pech|pechug|filete|muslos|alas|contramuslo|perni|posta|bistec|sobrebarriga|punta de anca|cadera|chata|lomo de cerdo|tocino|salchichon|butifarra|pollo|pechuga|muslo|carne|res|molida|cerdo|lomo|costilla|chuleta|pescado|tilapia|salmon|atun|sardina|camaron|huevo|huevos|jamon|salchicha|chorizo|tocineta|mortadela|pavo|trucha|bagre|higado'],
  ['granos','arroz diana|arroz roa|pastas doria|doria|bimbo|ramo|frijo|lentej|arroz|pasta|spaghetti|espagueti|pan|tajado|arepa|arepas|avena|frijol|frijoles|lenteja|lentejas|garbanzo|garbanzos|harina|cereal|maiz|granola|tostada|tostadas|quinua|mogolla|croissant|tortilla|tortillas'],
  ['despensa','aceite|sal|azucar|panela|cafe|chocolate|salsa|mayonesa|mostaza|vinagre|condimento|comino|pimienta|caldo|enlatado|enlatados|mermelada|miel|levadura|bicarbonato|aliño|sazon|achiote|canela|gelatina|cocoa|stevia|endulzante'],
  ['frutas','fruver|verdura|hortaliza|tomate chonto|cebolla cabezona|cebolla larga|papa pastusa|papa criolla|banano|bananos|manzana|manzanas|pera|tomate|tomates|cebolla|cebollas|papa|papas|zanahoria|aguacate|limon|limones|naranja|naranjas|fresa|fresas|mora|lechuga|cilantro|perejil|ajo|pepino|pimenton|platano|platanos|yuca|mango|pina|papaya|espinaca|brocoli|coliflor|ahuyama|calabacin|repollo|remolacha|uva|uvas|sandia|melon|kiwi|maracuya|guayaba|lulo|tomate de arbol|mandarina|arandano|arandanos|apio|champinon|champinones|habichuela|arveja|mazorca|jengibre|fruta|frutas|verdura|verduras'],
];
const MK=()=>state.market;
const mkNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
const mkCat=id=>{const c=MK_CATS.find(x=>x[0]===id)||MK_CATS[MK_CATS.length-1];return{id:c[0],name:c[1],color:c[2],food:!!c[3],every:c[4]}};
function guessMkCat(name){const n=' '+mkNorm(name)+' ';for(const [cat,kws] of MK_KW){for(const k of kws.split('|'))if(new RegExp('(^|[^a-z])'+k.replace(/ /g,'\\s')+'(es|s)?([^a-z]|$)').test(n))return cat}return 'otros'}
const prodOf=id=>MK().products.find(p=>p.id===id);
const prodByName=n=>MK().products.find(p=>mkNorm(p.name)===mkNorm(n));
const purchTotal=p=>(p.items||[]).reduce((s,i)=>s+(+i.price||0),0);
const monthRange=ym=>{const [y,m]=ym.split('-').map(Number);return[ym+'-01',iso(new Date(y,m,0))]};
function quincenaOf(d){const ym=d.slice(0,7),[a,b]=monthRange(ym);return +d.slice(8)<=15?{a,b:ym+'-15',l:'1.ª quincena'}:{a:ym+'-16',b,l:'2.ª quincena'}}
const mkPurch=(a,b)=>MK().purchases.filter(p=>p.date>=a&&p.date<=b);
const mkSpent=(a,b)=>mkPurch(a,b).reduce((s,p)=>s+purchTotal(p),0);
function kgOf(q,u){u=mkNorm(u);q=+q||0;return u==='kg'?q:u==='g'?q/1000:u==='lb'?q*0.5:null}
function prodHistory(pid){const out=[];MK().purchases.forEach(p=>(p.items||[]).forEach(i=>{if(i.pid===pid)out.push({date:p.date,store:p.store,qty:+i.qty||1,price:+i.price||0,unit:i.unit})}));return out.sort((a,b)=>a.date.localeCompare(b.date))}
function prodInterval(p){
  if(+p.every>0)return +p.every;
  const ds=[...new Set(prodHistory(p.id).map(x=>x.date))];
  if(ds.length>=2){const g=ds.slice(1).map((d,i)=>daysBetween(ds[i],d)).sort((a,b)=>a-b);return Math.max(2,g[Math.floor(g.length/2)])}
  return mkCat(p.cat).every;
}
function prodLast(p){const h=prodHistory(p.id);return [p.restocked,h.length?h[h.length-1].date:null].filter(Boolean).sort().pop()||null}
function prodStatus(p){
  if(p.out)return{l:'Se acabó',c:'#ef4444',r:3};
  const last=prodLast(p);if(!last)return{l:'Sin compras',c:'#94a3b8',r:0};
  const d=daysBetween(last,today()),iv=prodInterval(p);
  if(d>=iv)return{l:'Toca comprar',c:'#f59e0b',r:2};
  if(d>=iv*.75)return{l:'Se acaba pronto',c:'#eab308',r:1};
  return{l:'Hay en casa',c:'#22c55e',r:0};
}
function unitPrice(pid){const h=prodHistory(pid).filter(x=>x.price>0);if(!h.length)return 0;const l=h[h.length-1];return l.price/(l.qty||1)}
function lastQty(pid){const h=prodHistory(pid);return h.length?h[h.length-1].qty:1}
function marketDays(a,b){
  const D=MK().day||{},out=[];if(!D.mode||D.mode==='ninguno')return out;
  for(let d=a;d<=b;d=addDays(d,1)){const day=+d.slice(8),last=+monthRange(d.slice(0,7))[1].slice(8),wd=parseISO(d).getDay();
    if(D.mode==='quincenal'&&(day===15||day===Math.min(30,last)))out.push(d);
    else if(D.mode==='mensual'&&day===Math.min(+D.day||1,last))out.push(d);
    else if(D.mode==='semanal'&&wd===(+D.weekday||6))out.push(d);}
  return out;
}
function mkSuggested(){const inList=new Set(MK().list.map(i=>i.pid).filter(Boolean));return MK().products.filter(p=>!p.hidden&&!inList.has(p.id)&&prodStatus(p).r>=1).sort((a,b)=>prodStatus(b).r-prodStatus(a).r||a.name.localeCompare(b.name))}
function listEstimate(){return MK().list.filter(i=>!i.done).reduce((s,i)=>s+(i.pid?unitPrice(i.pid)*(+i.qty||1):0),0)}

/* ---------- análisis del mes ---------- */
function mkMonthStats(ym){
  const [a,b]=monthRange(ym),P=mkPurch(a,b),total=P.reduce((s,p)=>s+purchTotal(p),0);
  const byCat={},byProd={},byStore={};let fvKg=0,fvUnits=0;
  P.forEach(p=>{byStore[p.store||'—']=(byStore[p.store||'—']||0)+purchTotal(p);
    (p.items||[]).forEach(i=>{const c=i.cat||'otros';byCat[c]=(byCat[c]||0)+(+i.price||0);
      const k=i.pid||mkNorm(i.name);(byProd[k]=byProd[k]||{name:i.name,cat:c,money:0,qty:0,unit:i.unit,times:0});byProd[k].money+=+i.price||0;byProd[k].qty+=+i.qty||0;byProd[k].times++;
      if(c==='frutas'){const kg=kgOf(i.qty,i.unit);if(kg!==null)fvKg+=kg;else fvUnits++}})});
  const food=MK_CATS.filter(c=>c[3]).reduce((s,c)=>s+(byCat[c[0]]||0),0);
  const days=+b.slice(8),fvRec=(MK().people||2)*0.4*days,disc=P.reduce((s,p)=>s+(p.items||[]).reduce((a,i)=>a+(+i.discount||0),0),0);
  return{disc,a,b,P,total,byCat,byProd:Object.values(byProd),byStore,food,fvKg,fvUnits,fvRec};
}
function priceChanges(){
  const out=[];MK().products.forEach(p=>{const h=prodHistory(p.id).filter(x=>x.price>0&&x.qty>0);if(h.length<2)return;
    const l=h[h.length-1],pr=h[h.length-2],u1=l.price/l.qty,u0=pr.price/pr.qty;if(mkNorm(l.unit)!==mkNorm(pr.unit)||!u0)return;
    const ch=(u1-u0)/u0;if(Math.abs(ch)>=.05)out.push({p,ch,u1,u0,date:l.date,unit:l.unit})});
  return out.sort((a,b)=>b.ch-a.ch);
}
function cheaperStores(){
  const out=[];MK().products.forEach(p=>{const h=prodHistory(p.id).filter(x=>x.price>0&&x.qty>0&&x.store),by={};
    h.forEach(x=>{const k=x.store+'|'+mkNorm(x.unit);(by[k]=by[k]||[]).push(x.price/x.qty)});
    const avg=Object.entries(by).map(([k,v])=>({store:k.split('|')[0],unit:k.split('|')[1],u:v.reduce((s,y)=>s+y,0)/v.length}));
    const units=[...new Set(avg.map(x=>x.unit))];units.forEach(un=>{const L=avg.filter(x=>x.unit===un).sort((a,b)=>a.u-b.u);
      if(L.length>=2&&L[L.length-1].u>L[0].u*1.05)out.push({p,cheap:L[0],exp:L[L.length-1],save:1-L[0].u/L[L.length-1].u,unit:un})})});
  return out.sort((a,b)=>b.save-a.save);
}
function mkRecs(ym){
  const R=[],win=t=>R.push({kind:'win',text:t}),tip=t=>R.push({kind:'tip',text:t});
  const S=mkMonthStats(ym),B=MK().budget||{},ideal=MK().ideal||MK_IDEAL_DEFAULT,prev=mkMonthStats(addMonths(ym,-1));
  if(!S.P.length)return R;
  if(+B.m>0){const r=S.total/B.m;if(r>1)tip(`Te pasaste ${money(S.total-B.m)} del presupuesto mensual de mercado (${money(B.m)}).`);else if(ym===today().slice(0,7)&&r>=.85)tip(`Ya usaste el ${Math.round(r*100)}% del presupuesto mensual de mercado.`);else if(ym<today().slice(0,7))win(`Cumpliste el presupuesto mensual: gastaste ${money(S.total)} de ${money(B.m)}.`)}
  if(prev.total>0){const ch=(S.total-prev.total)/prev.total;if(ch>.2&&ym<today().slice(0,7))tip(`El mercado subió un ${Math.round(ch*100)}% frente al mes anterior.`);else if(ch<-.1&&ym<today().slice(0,7))win(`Gastaste un ${Math.round(-ch*100)}% menos que el mes anterior.`)}
  if(S.food>0){
    const pct=c=>(S.byCat[c]||0)/S.food*100;
    if(pct('frutas')<ideal.frutas-8)tip(`Frutas y verduras son solo el ${Math.round(pct('frutas'))}% de lo que gastas en comida (lo ideal es cerca del ${ideal.frutas}%). Intenta sumar 1 o 2 frutas o verduras más en cada compra.`);
    else if(pct('frutas')>=ideal.frutas-3)win(`¡Bien! Frutas y verduras son el ${Math.round(pct('frutas'))}% de tu mercado de comida.`);
    if(pct('snacks')>ideal.snacks+5)tip(`Snacks y dulces se llevan el ${Math.round(pct('snacks'))}% del mercado de comida (lo recomendable es máximo ~${ideal.snacks}%). Comprarlos en menor cantidad ayuda al bolsillo y a la salud.`);
    if(pct('bebidas')>ideal.bebidas+5)tip(`Las bebidas son el ${Math.round(pct('bebidas'))}% del mercado de comida. Si son gaseosas o jugos de caja, cambiarlas por agua o jugos naturales ahorra bastante.`);
    if(pct('proteinas')>ideal.proteinas+12)tip(`Las proteínas son el ${Math.round(pct('proteinas'))}% del gasto en comida. Alternar con huevos, lentejas o frijoles baja el costo sin perder nutrición.`);
  }
  if(S.fvKg>0&&S.fvKg<S.fvRec*.6)tip(`Este mes compraron ${S.fvKg.toFixed(1)} kg de frutas y verduras; para ${MK().people||2} personas se recomiendan unos ${Math.round(S.fvRec)} kg al mes (400 g por persona al día, según la OMS).`);
  const pc=priceChanges().filter(x=>x.ch>=.1&&x.date.slice(0,7)===ym).slice(0,2);
  pc.forEach(x=>tip(`${x.p.name} subió ${Math.round(x.ch*100)}% (de ${money(x.u0)} a ${money(x.u1)} por ${x.unit}). Compáralo en otra tienda.`));
  const cs=cheaperStores().slice(0,2);cs.forEach(x=>tip(`${x.p.name} te sale ${Math.round(x.save*100)}% más barato en ${x.cheap.store} que en ${x.exp.store}.`));
  if(S.disc>0)win(`Este mes ahorraste ${money(S.disc)} en descuentos y promociones.`);
  if(S.P.length>8)tip(`Hiciste ${S.P.length} compras este mes. Las compras pequeñas y frecuentes suelen subir el gasto: intenta concentrarlas en tu mercado ${(MK().day||{}).mode==='semanal'?'semanal':'quincenal'} con lista.`);
  return R;
}

/* ---------- pantalla ---------- */
RENDER.mercado=function(){
  const el=$('#sec-mercado'),tab=ui.mkTab||'resumen',t=today(),ym=t.slice(0,7),[ma,mb]=monthRange(ym),Q=quincenaOf(t),B=MK().budget||{};
  const spentM=mkSpent(ma,mb),spentQ=mkSpent(Q.a,Q.b),PM=mkPurch(ma,mb);
  const bar=(v,b)=>{if(!(b>0))return '<div class="small muted">Sin presupuesto · <button class="link small" data-mkcfg>definir</button></div>';const r=v/b,col=r>1?'var(--bad)':r>=.85?'var(--warn)':'var(--good)';
    return `<div class="bar" style="margin-top:8px"><i style="width:${Math.min(r*100,100)}%;background:${col}"></i></div><div class="bnums">${money(v)} de ${money(b)} · <span style="color:${col}">${r>1?'excedido por '+money(v-b):'quedan '+money(b-v)}</span></div>`};
  const head=`
  <div class="stats">
    <div class="stat" style="--c:#22c55e"><div class="lbl">Mercado de ${monthLabel(ym).split(' ')[0].toLowerCase()}</div><div class="val">${money(spentM)}</div>${bar(spentM,+B.m)}</div>
    <div class="stat" style="--c:#7a5af0"><div class="lbl">${Q.l}</div><div class="val">${money(spentQ)}</div>${bar(spentQ,+B.q)}</div>
    <div class="stat" style="--c:#f59e0b"><div class="lbl">Compras del mes</div><div class="val">${PM.length}</div><div class="sub">Ticket promedio ${money(PM.length?spentM/PM.length:0)}${(()=>{const d=PM.reduce((s,p)=>s+(p.items||[]).reduce((a,i)=>a+(+i.discount||0),0),0);return d?` · ahorraste ${money(d)} en descuentos`:''})()}</div></div>
    <div class="stat" style="--c:#ec4899"><div class="lbl">Por persona</div><div class="val">${money(spentM/(MK().people||2))}</div><div class="sub">${MK().people||2} personas en casa (+ Hannä y Amina)</div></div>
  </div>
  <div class="toolbar">
    <div class="seg"><button data-mkt="resumen" class="${tab==='resumen'?'on':''}">Resumen</button><button data-mkt="despensa" class="${tab==='despensa'?'on':''}">Despensa y lista</button><button data-mkt="compras" class="${tab==='compras'?'on':''}">Compras</button><button data-mkt="stats" class="${tab==='stats'?'on':''}">Estadísticas</button></div>
    <div class="spacer"></div>
    <button class="btn" data-mkcfg>${ic('settings')} Presupuesto y ajustes</button>
    <button class="btn" id="mkScan">📷 Escanear factura</button>
    <button class="btn primary" id="mkBuy">${ic('plus')} Registrar compra</button>
  </div>`;
  let body='';
  if(tab==='resumen')body=mkResumenHTML(ym);
  else if(tab==='despensa')body=mkDespensaHTML();
  else if(tab==='compras')body=mkComprasHTML();
  else body=mkStatsHTML(ui.mkMonth||ym);
  el.innerHTML=head+body;
  $$('[data-mkt]',el).forEach(b=>b.onclick=()=>{ui.mkTab=b.dataset.mkt;RENDER.mercado()});
  $$('[data-mkcfg]',el).forEach(b=>b.onclick=mkSettings);
  $('#mkBuy').onclick=()=>editPurchase(null);
  $('#mkScan').onclick=scanReceipt;
  bindMercado(el,tab);
};
function mkResumenHTML(ym){
  const S=mkMonthStats(ym),sug=mkSuggested(),L=MK().list.filter(i=>!i.done),recs=mkRecs(ym),last=MK().purchases.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
  const top=S.byProd.sort((a,b)=>b.money-a.money).slice(0,6);
  const nd=marketDays(today(),addDays(today(),40))[0];
  return `<div class="two" style="margin-top:0">
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('cart')}</span><h3>Tu próxima compra</h3><button class="link small" data-mkt="despensa">Ver lista ›</button></div>
      <div class="money-row" style="grid-template-columns:repeat(3,1fr)"><div style="--c:#22c55e"><span>En la lista</span><b>${L.length} productos</b></div><div style="--c:#f59e0b"><span>Sugeridos</span><b>${sug.length}</b></div><div style="--c:#7a5af0"><span>Costo estimado</span><b>${money(listEstimate()+sug.reduce((s,p)=>s+unitPrice(p.id)*lastQty(p.id),0))}</b></div></div>
      ${nd?`<div class="small muted" style="margin-bottom:8px">🗓️ Próximo día de mercado: <b>${fmtDayShort(nd)}</b> (${relDays(nd)})</div>`:''}
      ${sug.slice(0,6).map(p=>{const s=prodStatus(p);return `<div class="mk-li"><span class="dot" style="--c:${mkCat(p.cat).color}"></span><span style="flex:1">${esc(p.name)}</span><span class="pill" style="--c:${s.c}">${s.l}</span><button class="btn ghost sm" data-addlist="${p.id}" title="Agregar a la lista">＋</button></div>`}).join('')||(MK().products.length?'<div class="empty">Nada se está acabando por ahora 🌿</div>':'<div class="empty">Registra tu primera compra y DanniOS empezará a aprender qué compras y cada cuánto.</div>')}
    </div>
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('bulb')}</span><h3>Recomendaciones del mes</h3></div>
      ${recs.map(r=>`<div class="rec ${r.kind}"><span>${r.kind==='win'?'🌟':'💡'}</span><span>${esc(r.text)}</span></div>`).join('')||'<div class="empty">Cuando registres compras este mes, aquí verás cómo mejorar.</div>'}
    </div>
  </div>
  <div class="two">
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('star')}</span><h3>Lo que más se consume este mes</h3><button class="link small" data-mkt="stats">Estadísticas ›</button></div>
      ${top.map(x=>`<div class="area-row" style="grid-template-columns:minmax(90px,1fr) 1.2fr 90px"><span class="nm"><i class="dot" style="--c:${mkCat(x.cat).color}"></i> ${esc(x.name)}</span><div class="bar"><i style="width:${top[0].money?x.money/top[0].money*100:0}%;background:${mkCat(x.cat).color}"></i></div><span class="pc">${money(x.money)}</span></div>`).join('')||'<div class="empty">Sin compras este mes.</div>'}
    </div>
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('clock')}</span><h3>Últimas compras</h3><button class="link small" data-mkt="compras">Ver todas ›</button></div>
      ${last.map(p=>`<div class="row-item" data-purch="${p.id}">${datebox(p.date)}<div class="row-main"><div class="t">${esc(p.store||'Compra')}</div><div class="s"><span>${p.items.length} productos</span><span>${esc(p.pay||'')}</span></div></div><b>${money(purchTotal(p))}</b></div>`).join('')||'<div class="empty">Aún no hay compras.</div>'}
    </div>
  </div>`;
}
function mkDespensaHTML(){
  const L=MK().list,sug=mkSuggested(),P=MK().products.filter(p=>!p.hidden),q=mkNorm(ui.mkQ||'');
  const groups=MK_CATS.map(c=>({c:mkCat(c[0]),items:P.filter(p=>p.cat===c[0]&&(!q||mkNorm(p.name).includes(q))).sort((a,b)=>prodStatus(b).r-prodStatus(a).r||a.name.localeCompare(b.name))})).filter(g=>g.items.length);
  return `<div class="mk-layout">
    <div class="panel">
      <div class="panel-head"><span class="ph-icon">${ic('check')}</span><h3>Lista de mercado</h3><span class="small muted">≈ ${money(listEstimate())}</span></div>
      <div style="display:flex;gap:6px;margin-bottom:10px"><input type="text" id="liN" list="mkProds" placeholder="Agregar a la lista…" style="flex:1"><input type="number" id="liQ" min="0" step="any" value="1" style="width:70px"><button class="btn sm" id="liA">${ic('plus')}</button></div>
      <datalist id="mkProds">${MK().products.map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist>
      ${L.map(i=>`<div class="mk-li ${i.done?'done':''}"><button class="check ${i.done?'on':''}" data-lic="${i.id}">✓</button><span style="flex:1">${esc(i.name)} <span class="small muted">× ${i.qty||1}${i.unit&&i.unit!=='und'?' '+esc(i.unit):''}</span></span><span class="small muted">${i.pid&&unitPrice(i.pid)?money(unitPrice(i.pid)*(+i.qty||1)):''}</span><button class="btn ghost sm" data-lix="${i.id}">✕</button></div>`).join('')||'<div class="empty">Tu lista está vacía.</div>'}
      ${sug.length?`<div class="subhead">Sugeridos: se están acabando</div>${sug.map(p=>{const s=prodStatus(p);return `<div class="mk-li"><span class="dot" style="--c:${mkCat(p.cat).color}"></span><span style="flex:1">${esc(p.name)}</span><span class="pill" style="--c:${s.c}">${s.l}</span><button class="btn ghost sm" data-addlist="${p.id}">＋</button></div>`}).join('')}<button class="btn sm" id="liAll" style="margin-top:6px">Agregar todos los sugeridos</button>`:''}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;border-top:1px solid var(--line);padding-top:12px">
        <button class="btn primary sm" id="liBuy" ${L.some(i=>i.done)?'':'disabled'}>🛒 Pasar lo marcado a una compra</button>
        <button class="btn sm" id="liCopy" ${L.length?'':'disabled'}>Copiar lista (WhatsApp)</button>
        ${L.length?'<button class="btn ghost sm" id="liClear">Vaciar</button>':''}</div>
      <p class="small muted" style="margin-bottom:0">Marca ✓ lo que vas echando al carrito; al terminar, pásalo a una compra y solo ajustas los precios.</p>
    </div>
    <div class="panel">
      <div class="panel-head"><span class="ph-icon">${ic('home')}</span><h3>Despensa</h3><input type="search" id="mkQ" placeholder="Buscar producto…" value="${esc(ui.mkQ||'')}" style="width:180px;padding:7px 10px"><button class="btn sm" id="pAdd">${ic('plus')} Producto</button></div>
      ${groups.map(g=>`<div class="subhead"><i class="dot" style="--c:${g.c.color}"></i> ${esc(g.c.name)}</div>
        ${g.items.map(p=>{const s=prodStatus(p),last=prodLast(p),up=unitPrice(p.id);return `<div class="mk-prod">
          <div style="min-width:0;flex:1"><b>${esc(p.name)}</b><div class="small muted">${last?`Última: ${relDays(last)}`:'Sin compras'} · cada ${prodInterval(p)} días${+p.every?'':' (auto)'}${up?` · ${money(up)}/${esc(p.unit||'und')}`:''}</div></div>
          <span class="pill" style="--c:${s.c}">${s.l}</span>
          <div class="mk-acts">${p.out?`<button class="btn ghost sm" data-have="${p.id}" title="Ya lo tengo">Lo tengo</button>`:`<button class="btn ghost sm" data-out="${p.id}" title="Se acabó">Se acabó</button>`}<button class="btn ghost sm" data-addlist="${p.id}" title="A la lista">＋</button><button class="btn ghost sm" data-pedit="${p.id}" title="Editar">${ic('edit')}</button></div></div>`}).join('')}`).join('')||'<div class="empty">Tus productos aparecerán aquí al registrar compras (o agrégalos con "+ Producto").</div>'}
    </div></div>`;
}
function mkComprasHTML(){
  const P=MK().purchases.slice().sort((a,b)=>b.date.localeCompare(a.date)),byM={};P.forEach(p=>(byM[p.date.slice(0,7)]=byM[p.date.slice(0,7)]||[]).push(p));
  return Object.entries(byM).map(([m,L])=>`<div class="panel" style="margin-bottom:14px"><div class="panel-head"><h3>${monthLabel(m)}</h3><span class="small muted">${L.length} compras · <b style="color:var(--text)">${money(L.reduce((s,p)=>s+purchTotal(p),0))}</b></span></div>
    ${L.map(p=>`<div class="row-item" data-purch="${p.id}">${datebox(p.date)}<div class="row-main"><div class="t">${esc(p.store||'Compra')} <span class="small muted" style="font-weight:500">· ${esc(p.pay||'')}${p.scanned?' · 📷':''}${(()=>{const d=(p.items||[]).reduce((a,i)=>a+(+i.discount||0),0);return d?` · <span style="color:var(--good)">ahorraste ${money(d)}</span>`:''})()}</span></div>
      <div class="s">${p.items.slice(0,6).map(i=>`<span class="chip">${esc(i.name)}</span>`).join('')}${p.items.length>6?`<span>+${p.items.length-6}</span>`:''}</div></div><b>${money(purchTotal(p))}</b></div>`).join('')}</div>`).join('')||'<div class="panel empty" style="padding:40px">Aún no has registrado compras. Usa "Registrar compra" con tu factura o recibo a la mano.</div>';
}
function mkStatsHTML(ym){
  const S=mkMonthStats(ym),ideal=MK().ideal||MK_IDEAL_DEFAULT,B=MK().budget||{};
  const months=[...Array(12)].map((_,i)=>{const m=addMonths(ym,i-11),[a,b]=monthRange(m);return{ym:m,value:mkSpent(a,b),cur:m===ym}});
  const items=Object.entries(S.byCat).map(([c,v])=>({label:mkCat(c).name,color:mkCat(c).color,value:v})).sort((a,b)=>b.value-a.value);
  const prev=mkMonthStats(addMonths(ym,-1)),ch=prev.total?(S.total-prev.total)/prev.total*100:null;
  const topM=S.byProd.slice().sort((a,b)=>b.money-a.money).slice(0,10),topQ=S.byProd.slice().sort((a,b)=>b.times-a.times||b.qty-a.qty).slice(0,10);
  const pc=priceChanges().slice(0,6),cs=cheaperStores().slice(0,6),stores=Object.entries(S.byStore).sort((a,b)=>b[1]-a[1]);
  const foodCats=MK_CATS.filter(c=>c[3]).map(c=>c[0]);
  return `<div class="toolbar" style="margin-top:0"><button class="btn icon" id="mkPrev">‹</button><h2>${monthLabel(ym)}</h2><button class="btn icon" id="mkNext">›</button>
    <span class="small muted" style="margin-left:6px">${money(S.total)} · ${S.P.length} compras${S.disc?` · <b style="color:var(--good)">ahorraste ${money(S.disc)} en descuentos</b>`:''}${ch!==null?` · <b style="color:${ch>0?'var(--bad)':'var(--good)'}">${ch>0?'+':''}${Math.round(ch)}%</b> vs. mes anterior`:''}${+B.m?` · presupuesto ${money(B.m)}`:''}</span></div>
  <div class="fin-grid" style="margin-top:0">
    <div class="panel bars"><div class="panel-head"><span class="ph-icon">${ic('card')}</span><h3>Gasto en mercado · últimos 12 meses</h3></div>${barsSVG(months)}
      <div class="small muted" style="margin-top:6px">Promedio: ${money(months.filter(m=>m.value).reduce((s,m)=>s+m.value,0)/Math.max(1,months.filter(m=>m.value).length))} / mes</div></div>
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('pulse')}</span><h3>Por categoría</h3></div>
      ${items.length?`<div class="donut-wrap">${donutSVG(items,S.total)}<div class="leg-list">${items.map(i=>`<div class="leg-row"><i class="dot" style="--c:${i.color}"></i><span class="nm">${esc(i.label)}</span><span class="am">${money(i.value)}</span><span class="small muted" style="width:38px;text-align:right">${(i.value/S.total*100).toFixed(0)}%</span></div>`).join('')}</div></div>`:'<div class="empty">Sin compras en este mes.</div>'}</div>
  </div>
  <div class="panel" style="margin-top:16px"><div class="panel-head"><span class="ph-icon">${ic('heart')}</span><div style="margin-right:auto"><h3 style="margin:0">Lo que se consume vs. lo que se debería consumir</h3><div class="small muted">Reparto del gasto en comida · referencia general para un hogar de ${MK().people||2} personas (puedes ajustarla en Ajustes)</div></div></div>
    ${S.food?foodCats.map(c=>{const real=(S.byCat[c]||0)/S.food*100,id=ideal[c]||0,diff=real-id,st=Math.abs(diff)<=5?['✓ Bien','#16a34a']:(c==='snacks'||c==='bebidas')?(diff>0?['↓ Reducir','#ef4444']:['✓ Bien','#16a34a']):diff<0?['↑ Aumentar','#f59e0b']:['↓ Reducir','#ef4444'];
      return `<div class="ideal-row"><span class="nm"><i class="dot" style="--c:${mkCat(c).color}"></i> ${esc(mkCat(c).name)}</span>
        <div class="ideal-bar"><i style="width:${Math.min(real,100)}%;background:${mkCat(c).color}"></i><b style="left:${Math.min(id,100)}%" title="Ideal ${id}%"></b></div>
        <span class="pc">${Math.round(real)}% <span class="muted">/ ${id}%</span></span><span class="pill" style="--c:${st[1]}">${st[0]}</span></div>`}).join('')+`<div class="small muted" style="margin-top:8px">La barra es tu reparto real; la marca vertical es la referencia. Aseo, cuidado personal y las niñas no entran en esta comparación.</div>`:'<div class="empty">Registra compras de comida para ver esta comparación.</div>'}
    <div class="money-row" style="grid-template-columns:repeat(3,1fr);margin-top:14px">
      <div style="--c:#22c55e"><span>Frutas y verduras compradas</span><b>${S.fvKg.toFixed(1)} kg${S.fvUnits?` + ${S.fvUnits} por unidad`:''}</b></div>
      <div style="--c:#7a5af0"><span>Recomendado al mes (OMS: 400 g/persona/día)</span><b>≈ ${Math.round(S.fvRec)} kg</b></div>
      <div style="--c:#f59e0b"><span>Comida vs. hogar y otros</span><b>${S.total?Math.round(S.food/S.total*100):0}% / ${S.total?100-Math.round(S.food/S.total*100):0}%</b></div>
    </div>
  </div>
  <div class="two">
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('star')}</span><h3>Top por dinero</h3></div>
      ${topM.map((x,i)=>`<div class="mk-li"><b style="width:20px;color:var(--muted)">${i+1}</b><span class="dot" style="--c:${mkCat(x.cat).color}"></span><span style="flex:1">${esc(x.name)}</span><span class="small muted">${+x.qty.toFixed(2)} ${esc(x.unit||'')}</span><b>${money(x.money)}</b></div>`).join('')||'<div class="empty">—</div>'}</div>
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('cart')}</span><h3>Lo que más se compra</h3></div>
      ${topQ.map((x,i)=>`<div class="mk-li"><b style="width:20px;color:var(--muted)">${i+1}</b><span class="dot" style="--c:${mkCat(x.cat).color}"></span><span style="flex:1">${esc(x.name)}</span><span class="small muted">${x.times} ${x.times===1?'vez':'veces'} · ${+x.qty.toFixed(2)} ${esc(x.unit||'')}</span></div>`).join('')||'<div class="empty">—</div>'}</div>
  </div>
  <div class="two">
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('up')}</span><h3>Cambios de precio</h3></div>
      ${pc.map(x=>`<div class="mk-li"><span style="flex:1">${esc(x.p.name)} <span class="small muted">${money(x.u0)} → ${money(x.u1)} /${esc(x.unit)}</span></span><span class="pill" style="--c:${x.ch>0?'#ef4444':'#16a34a'}">${x.ch>0?'▲':'▼'} ${Math.abs(Math.round(x.ch*100))}%</span></div>`).join('')||'<div class="empty">Aparecerán cuando compres un producto más de una vez.</div>'}</div>
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('bag')}</span><h3>Dónde sale más barato</h3></div>
      ${cs.map(x=>`<div class="mk-li"><span style="flex:1">${esc(x.p.name)} <span class="small muted">en <b>${esc(x.cheap.store)}</b> ${money(x.cheap.u)}/${esc(x.unit)} vs. ${esc(x.exp.store)} ${money(x.exp.u)}</span></span><span class="pill" style="--c:#16a34a">−${Math.round(x.save*100)}%</span></div>`).join('')||'<div class="empty">Aparecerá cuando compres un mismo producto en tiendas distintas.</div>'}
      ${stores.length?`<div class="subhead">Gasto por tienda en ${monthLabel(ym).split(' ')[0].toLowerCase()}</div>${stores.map(([s,v])=>`<div class="area-row" style="grid-template-columns:minmax(90px,1fr) 1.2fr 90px"><span class="nm">${esc(s)}</span><div class="bar"><i style="width:${v/stores[0][1]*100}%"></i></div><span class="pc">${money(v)}</span></div>`).join('')}`:''}</div>
  </div>`;
}
function bindMercado(el,tab){
  $$('[data-mkt]',el).forEach(b=>b.onclick=()=>{ui.mkTab=b.dataset.mkt;RENDER.mercado()});
  $$('[data-purch]',el).forEach(r=>r.onclick=()=>editPurchase(r.dataset.purch));
  $$('[data-addlist]',el).forEach(b=>b.onclick=()=>{const p=prodOf(b.dataset.addlist);MK().list.push({id:uid(),pid:p.id,name:p.name,qty:lastQty(p.id),unit:p.unit,done:false});save();RENDER.mercado();toast(`➕ ${esc(p.name)} a la lista`)});
  if(tab==='stats'){$('#mkPrev').onclick=()=>{ui.mkMonth=addMonths(ui.mkMonth||today().slice(0,7),-1);RENDER.mercado()};$('#mkNext').onclick=()=>{ui.mkMonth=addMonths(ui.mkMonth||today().slice(0,7),1);RENDER.mercado()}}
  if(tab!=='despensa')return;
  const addL=()=>{const n=val('liN');if(!n)return;const p=prodByName(n);MK().list.push({id:uid(),pid:p?p.id:null,name:p?p.name:n,qty:+val('liQ')||1,unit:p?p.unit:'und',done:false});save();RENDER.mercado();$('#liN').focus()};
  $('#liA').onclick=addL;$('#liN').onkeydown=e=>{if(e.key==='Enter')addL()};
  $$('[data-lic]',el).forEach(b=>b.onclick=()=>{const i=MK().list.find(x=>x.id===b.dataset.lic);i.done=!i.done;save();RENDER.mercado()});
  $$('[data-lix]',el).forEach(b=>b.onclick=()=>{MK().list=MK().list.filter(x=>x.id!==b.dataset.lix);save();RENDER.mercado()});
  if($('#liAll'))$('#liAll').onclick=()=>{mkSuggested().forEach(p=>MK().list.push({id:uid(),pid:p.id,name:p.name,qty:lastQty(p.id),unit:p.unit,done:false}));save();RENDER.mercado()};
  if($('#liClear'))$('#liClear').onclick=()=>{if(confirm('¿Vaciar la lista?')){MK().list=[];save();RENDER.mercado()}};
  $('#liCopy').onclick=async()=>{const txt='🛒 Lista de mercado\n'+MK().list.filter(i=>!i.done).map(i=>`• ${i.name}${+i.qty>1||i.unit!=='und'?` × ${i.qty}${i.unit&&i.unit!=='und'?' '+i.unit:''}`:''}`).join('\n');
    try{await navigator.clipboard.writeText(txt);toast('📋 Lista copiada. Pégala en WhatsApp o en tus notas.')}catch(e){prompt('Copia tu lista:',txt)}};
  $('#liBuy').onclick=()=>{const L=MK().list.filter(i=>i.done);editPurchase(null,L.map(i=>({pid:i.pid,name:i.name,cat:i.pid?prodOf(i.pid).cat:guessMkCat(i.name),qty:+i.qty||1,unit:i.unit||'und',price:i.pid&&unitPrice(i.pid)?Math.round(unitPrice(i.pid)*(+i.qty||1)):'',fromList:i.id})))};
  $('#mkQ').oninput=e=>{ui.mkQ=e.target.value;clearTimeout(window._mkq);window._mkq=setTimeout(()=>{RENDER.mercado();const f=$('#mkQ');f.focus();f.setSelectionRange(f.value.length,f.value.length)},300)};
  $('#pAdd').onclick=()=>editProduct(null);
  $$('[data-out]',el).forEach(b=>b.onclick=()=>{const p=prodOf(b.dataset.out);p.out=true;save();RENDER.mercado();toast(`${esc(p.name)}: se acabó. Aparecerá en sugeridos.`)});
  $$('[data-have]',el).forEach(b=>b.onclick=()=>{const p=prodOf(b.dataset.have);p.out=false;p.restocked=today();save();RENDER.mercado()});
  $$('[data-pedit]',el).forEach(b=>b.onclick=()=>editProduct(b.dataset.pedit));
}
function editPurchase(id,prefill,meta){
  meta=meta||{};
  const isNew=!id,P=MK().purchases,last=(MK().purchases.slice().sort((a,b)=>b.date.localeCompare(a.date))[0]||{});
  const x=isNew?{date:meta.date||today(),store:meta.store||last.store||MK().stores[0]||'',pay:meta.pay||'Débito',items:[],notes:'',receipt:meta.receipt||'',files:[]}:P.find(p=>p.id===id);
  const blank=()=>({name:'',cat:'',qty:1,unit:'und',gross:'',discount:''});
  let rows=(prefill||x.items||[]).map(i=>({...i,gross:i.gross!=null&&i.gross!==''?i.gross:(i.price!==''&&i.price!=null?(+i.price||0)+(+i.discount||0):''),discount:+i.discount||''}));if(!rows.length)rows=[blank()];
  const photoURL=meta.file?URL.createObjectURL(meta.file):null;
  const net=r=>Math.max(0,(+r.gross||0)-(+r.discount||0));
  const draw=()=>{
    $('#piRows').innerHTML=rows.map((r,i)=>`<tr class="${r.flag==='check'?'row-check':r.flag==='fix'?'row-fix':''}" title="${r.flag==='check'?'Revisa este valor contra la factura':r.flag==='fix'?'DanniOS corrigió este valor para que cuadre la suma':''}">
      <td><input type="text" list="mkProds2" data-n="${i}" value="${esc(r.name)}" placeholder="Producto" style="width:100%;min-width:150px">${r.scan&&mkNorm(r.scan)!==mkNorm(r.name)?`<div class="small muted" style="margin-top:2px">Factura: ${esc(r.scan)}</div>`:''}</td>
      <td><select data-c="${i}" style="max-width:150px">${opts(MK_CATS.map(c=>[c[0],c[1].split(' (')[0]]),r.cat||guessMkCat(r.name))}</select></td>
      <td><input type="number" data-q="${i}" value="${r.qty}" min="0" step="any" style="width:72px"></td>
      <td><select data-u="${i}">${opts(MK_UNITS,r.unit||'und')}</select></td>
      <td><input type="number" data-p="${i}" value="${r.gross}" min="0" step="any" placeholder="${r.pid&&unitPrice(r.pid)?Math.round(unitPrice(r.pid)*(+r.qty||1)):'$'}" style="width:104px"></td>
      <td><input type="number" data-dc="${i}" value="${r.discount||''}" min="0" step="any" placeholder="0" style="width:92px"></td>
      <td class="num small" data-net="${i}" style="white-space:nowrap">${r.gross!==''?money(net(r)):''}</td>
      <td><button class="btn ghost sm" data-rx="${i}" type="button">✕</button></td></tr>`).join('');
    const tot=()=>{const s=rows.reduce((a,r)=>a+net(r),0),d=rows.reduce((a,r)=>a+(+r.discount||0),0),rc=+val('piRec');
      $('#piTot').innerHTML=`${d?`Descuentos: <b style="color:var(--good)">−${money(d)}</b> · `:''}Total: <b>${money(s)}</b>${rc?` · factura ${money(rc)} · <span style="color:${Math.abs(rc-s)<=1?'var(--good)':'var(--bad)'}">${Math.abs(rc-s)<=1?'cuadra ✓':'diferencia '+money(rc-s)}</span>`:''}`;
      rows.forEach((r,i)=>{const c=$(`[data-net="${i}"]`);if(c)c.textContent=r.gross!==''?money(net(r)):''})};
    $$('[data-n]').forEach(e=>{e.oninput=()=>{rows[+e.dataset.n].name=e.value};e.onchange=()=>{const r=rows[+e.dataset.n],p=prodByName(e.value);
        if(p){r.pid=p.id;r.cat=p.cat;if(!r.scan)r.unit=p.unit||'und';r.qty=r.qty||lastQty(p.id)}else{r.pid=null;r.cat=guessMkCat(e.value)}draw();const nx=$(`[data-p="${e.dataset.n}"]`);if(nx&&!r.scan)nx.focus()}});
    $$('[data-c]').forEach(e=>e.onchange=()=>{rows[+e.dataset.c].cat=e.value});
    $$('[data-q]').forEach(e=>e.oninput=()=>{rows[+e.dataset.q].qty=e.value});
    $$('[data-u]').forEach(e=>e.onchange=()=>{rows[+e.dataset.u].unit=e.value});
    $$('[data-dc]').forEach(e=>e.oninput=()=>{rows[+e.dataset.dc].discount=e.value;tot()});
    $$('[data-p]').forEach(e=>{e.oninput=()=>{rows[+e.dataset.p].gross=e.value;rows[+e.dataset.p].flag='';tot()};e.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();if(+e.dataset.p===rows.length-1){rows.push(blank());draw();$(`[data-n="${rows.length-1}"]`).focus()}}}});
    $$('[data-rx]').forEach(e=>e.onclick=()=>{rows.splice(+e.dataset.rx,1);if(!rows.length)rows.push(blank());draw()});
    $('#piRec').oninput=tot;tot();
  };
  const stores=MK().stores.concat(x.store&&!MK().stores.includes(x.store)?[x.store]:[]);
  const checks=meta.checks||[],fixes=meta.fixes||[];
  openModal(isNew?(meta.file?'Revisa la factura leída':'Registrar compra de mercado'):'Compra de mercado',`
    ${meta.file||(x.files||[]).length?`<div class="scan-wrap">
      ${meta.file?`<a href="${photoURL}" target="_blank" class="scan-photo" title="Ver la foto en grande"><img src="${photoURL}" alt="Factura"></a>`:''}
      <div style="flex:1;min-width:220px">
        ${checks.map(c=>`<div class="scan-check ${c.ok?'ok':''}">${c.ok?'✅':'⚠️'} ${esc(c.t)}</div>`).join('')}
        ${fixes.length?`<details class="small" style="margin-top:6px"><summary>🔧 ${fixes.length} corrección${fixes.length>1?'es':''} automática${fixes.length>1?'s':''}</summary>${fixes.map(f=>`<div class="muted">• ${esc(f)}</div>`).join('')}</details>`:''}
        ${meta.raw?`<details class="small" style="margin-top:6px"><summary>Ver el texto que leyó DanniOS</summary><pre class="scan-raw">${esc(meta.raw)}</pre></details>`:''}
        ${(x.files||[]).length?`<div class="small muted" style="margin-bottom:4px">Foto de la factura:</div>${filesHTML(x.files,false)}`:''}
        ${meta.file?`<p class="small muted" style="margin:8px 0 0">Compara con la foto: las líneas en <b style="background:#fff3c4;color:#5c4400;padding:0 4px;border-radius:4px">amarillo</b> son para revisar y las <b style="background:#e3f6ea;color:#14532d;padding:0 4px;border-radius:4px">verdes</b> las corrigió DanniOS. Si cambias un nombre, lo recordaré para la próxima factura.</p>`:''}
      </div></div>`:''}
    <div class="grid3"><label class="field">Fecha<input type="date" id="piD" value="${x.date}"></label>
      <label class="field">Tienda<select id="piS">${opts(stores,x.store)}<option value="__new">＋ Otra tienda…</option></select></label>
      <label class="field">Medio de pago<select id="piPay">${opts(MK_PAY.concat(x.pay&&!MK_PAY.includes(x.pay)?[x.pay]:[]),x.pay)}</select></label></div>
    <datalist id="mkProds2">${MK().products.map(p=>`<option value="${esc(p.name)}">`).join('')}</datalist>
    <div class="table-wrap"><table class="pi-table"><thead><tr><th>Producto</th><th>Categoría</th><th>Cant.</th><th>Unidad</th><th>Valor</th><th>Descuento</th><th class="num">Pagado</th><th></th></tr></thead><tbody id="piRows"></tbody></table></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn sm" id="piAdd" type="button">${ic('plus')} Producto</button>
      ${isNew&&last.items&&!prefill?`<button class="btn ghost sm" id="piCopy" type="button">Copiar productos de la última compra</button>`:''}
      ${isNew&&!meta.file&&!prefill?`<button class="btn ghost sm" id="piScan" type="button">📷 Leer desde una foto</button>`:''}
      <span class="spacer"></span><label class="small muted" style="display:flex;gap:6px;align-items:center">Total de la factura <input type="number" id="piRec" value="${x.receipt||''}" style="width:120px;padding:6px 8px"></label></div>
    <div id="piTot" style="text-align:right"></div>
    <label class="field">Notas<input type="text" id="piN" value="${esc(x.notes||'')}" placeholder="Opcional"></label>
    <p class="small muted" style="margin:0">💡 "Valor" es lo que marca la factura para esa línea y "Descuento" lo que te rebajaron; DanniOS calcula lo pagado. Pulsa Enter en el valor para agregar otro producto.</p>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="piDel">Eliminar</button>'}</div><button class="btn" id="piX">Cancelar</button><button class="btn primary" id="piOk">Guardar compra</button></div>`,()=>{
    draw();
    bindFileButtons($('#modalBody'));
    $('#piS').onchange=e=>{if(e.target.value==='__new'){const n=(prompt('Nombre de la tienda')||'').trim();if(n){if(!MK().stores.includes(n))MK().stores.push(n);e.target.insertAdjacentHTML('afterbegin',`<option value="${esc(n)}">${esc(n)}</option>`);e.target.value=n}else e.target.value=MK().stores[0]}};
    $('#piAdd').onclick=()=>{rows.push(blank());draw();$(`[data-n="${rows.length-1}"]`).focus()};
    if($('#piCopy'))$('#piCopy').onclick=()=>{rows=last.items.map(i=>({pid:i.pid,name:i.name,cat:i.cat,qty:i.qty,unit:i.unit,gross:'',discount:''}));draw()};
    if($('#piScan'))$('#piScan').onclick=()=>{closeModal();scanReceipt()};
    $('#piX').onclick=()=>closeModal();
    $('#piOk').onclick=async()=>{
      const al=MK().aliases=MK().aliases||{};
      const items=rows.filter(r=>String(r.name||'').trim()).map(r=>{const name=String(r.name).trim();let p=prodByName(name);const cat=r.cat||guessMkCat(name);
        if(!p){p={id:uid(),name,cat,unit:r.unit||'und',every:0};MK().products.push(p)}else{p.cat=cat;p.unit=r.unit||p.unit}
        p.out=false;if(r.scan)al[mkNorm(r.scan)]=p.id;
        const g=+r.gross||0,dc=Math.min(+r.discount||0,g);return{pid:p.id,name:p.name,cat,qty:+r.qty||1,unit:r.unit||'und',gross:g,discount:dc,price:g-dc}});
      if(!items.length)return toast('Agrega al menos un producto','bad');
      if(items.some(i=>!i.gross)&&!confirm('Hay productos sin valor. ¿Guardar así? (podrás completarlos después)'))return;
      const st=val('piS')==='__new'?'':val('piS');if(st&&!MK().stores.includes(st))MK().stores.push(st);
      const v={date:val('piD')||today(),store:st,pay:val('piPay'),items,notes:val('piN'),receipt:+val('piRec')||0};
      if(meta.nit&&st){const nm=MK().nits=MK().nits||{};nm[meta.nit]={store:st,pay:v.pay}}
      if(meta.file){const ids=await addFiles([new File([meta.file],`factura-${v.date}-${(st||'mercado').replace(/\s+/g,'-')}.${(meta.file.type.split('/')[1]||'jpg').replace('jpeg','jpg')}`,{type:meta.file.type})]);v.files=ids;v.scanned=true}
      if(isNew)P.push({id:uid(),created:Date.now(),...v});else Object.assign(x,v);
      if(prefill&&!meta.file){const ids=new Set(prefill.map(r=>r.fromList).filter(Boolean));MK().list=MK().list.filter(i=>!ids.has(i.id))}
      save();closeModal(true);RENDER.mercado();
      const B=MK().budget||{},[ma,mb]=monthRange(v.date.slice(0,7)),Q=quincenaOf(v.date),sm=mkSpent(ma,mb),sq=mkSpent(Q.a,Q.b),sv=items.reduce((s,i)=>s+i.discount,0);
      if(+B.m&&sm>B.m)toast(`⚠️ Te pasaste del presupuesto mensual de mercado: ${money(sm)} de ${money(B.m)}`,'bad');
      else if(+B.q&&sq>B.q)toast(`⚠️ Te pasaste del presupuesto de la ${Q.l}: ${money(sq)} de ${money(B.q)}`,'bad');
      else toast(`🛒 Compra guardada: ${money(items.reduce((s,i)=>s+i.price,0))}${sv?` · ahorraste ${money(sv)} en descuentos 🎉`:''}`)};
    if(!isNew)$('#piDel').onclick=async()=>{if(confirm('¿Eliminar esta compra?')){await removeFiles(x.files);MK().purchases=P.filter(p=>p!==x);save();closeModal(true);RENDER.mercado()}};
  },true,()=>{if(photoURL)URL.revokeObjectURL(photoURL)});
}
function editProduct(id){
  const isNew=!id,p=isNew?{name:'',cat:'frutas',unit:'und',every:0}:prodOf(id);
  openModal(isNew?'Nuevo producto':p.name,`
    <div class="grid2"><label class="field">Producto<input type="text" id="prN" value="${esc(p.name)}"></label><label class="field">Categoría<select id="prC">${opts(MK_CATS.map(c=>[c[0],c[1]]),p.cat)}</select></label>
      <label class="field">Unidad habitual<select id="prU">${opts(MK_UNITS,p.unit)}</select></label>
      <label class="field">Se compra cada (días)<input type="number" id="prE" min="0" value="${+p.every||''}" placeholder="Automático: ${isNew?mkCat(p.cat).every:prodInterval({...p,every:0})}"></label></div>
    <p class="small muted" style="margin:0">Déjalo vacío para que DanniOS lo calcule con tus compras.</p>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="prDel">Quitar de la despensa</button>'}</div><button class="btn" id="prX">Cancelar</button><button class="btn primary" id="prOk">Guardar</button></div>`,()=>{
    $('#prN').oninput=()=>{if(isNew)$('#prC').value=guessMkCat(val('prN'))};
    $('#prX').onclick=()=>closeModal();
    $('#prOk').onclick=()=>{const v={name:val('prN'),cat:val('prC'),unit:val('prU'),every:+val('prE')||0};if(!v.name)return toast('Escribe el producto','bad');
      if(isNew){if(prodByName(v.name))return toast('Ese producto ya existe','bad');MK().products.push({id:uid(),...v})}else{Object.assign(p,v);MK().purchases.forEach(pu=>pu.items.forEach(i=>{if(i.pid===p.id){i.name=v.name;i.cat=v.cat}}))}
      save();closeModal(true);RENDER.mercado()};
    if(!isNew)$('#prDel').onclick=()=>{if(confirm('¿Quitarlo de la despensa? Su historial de compras se conserva.')){p.hidden=true;save();closeModal(true);RENDER.mercado()}};
  });
}
function mkSettings(){
  const M=MK(),B=M.budget||{},D=M.day||{mode:'quincenal'},I=M.ideal||{...MK_IDEAL_DEFAULT};
  openModal('Mercado · presupuesto y ajustes',`
    <div class="grid3"><label class="field">Presupuesto quincenal (COP)<input type="number" id="msQ" value="${B.q||''}" placeholder="Ej: 400000"></label>
      <label class="field">Presupuesto mensual (COP)<input type="number" id="msM" value="${B.m||''}" placeholder="Ej: 800000"></label>
      <label class="field">Personas en casa<input type="number" id="msP" min="1" value="${M.people||2}"></label></div>
    <div class="grid3"><label class="field">Días de mercado<select id="msMode">${opts([['quincenal','Quincenal (15 y 30)'],['mensual','Mensual'],['semanal','Semanal'],['ninguno','Sin día fijo']],D.mode)}</select></label>
      <label class="field">Día del mes (si es mensual)<input type="number" id="msDay" min="1" max="31" value="${D.day||1}"></label>
      <label class="field">Día de la semana (si es semanal)<select id="msWd">${opts([[1,'Lunes'],[2,'Martes'],[3,'Miércoles'],[4,'Jueves'],[5,'Viernes'],[6,'Sábado'],[0,'Domingo']],D.weekday??6)}</select></label></div>
    <div class="subhead" style="margin:2px 0 0">Tiendas donde compras</div>
    <input type="text" id="msStores" value="${esc(M.stores.join(', '))}">
    <div class="subhead" style="margin:2px 0 0">Reparto ideal del gasto en comida (%)</div>
    <div class="grid3">${Object.keys(MK_IDEAL_DEFAULT).map(k=>`<label class="field">${esc(mkCat(k).name.split(' (')[0])}<input type="number" min="0" max="100" data-ideal="${k}" value="${I[k]??MK_IDEAL_DEFAULT[k]}"></label>`).join('')}</div>
    <div class="small muted" id="msSum"></div>
    <p class="small muted" style="margin:0">Es una referencia general inspirada en una alimentación balanceada (mucha fruta y verdura, proteína y granos moderados, pocos dulces y bebidas azucaradas), no una recomendación nutricional personalizada. Ajústala a tu gusto o con tu nutricionista.</p>
    <div class="modal-foot"><button class="btn ghost" id="msReset">Restablecer reparto</button><span class="spacer"></span><button class="btn" id="msX">Cancelar</button><button class="btn primary" id="msOk">Guardar</button></div>`,()=>{
    const sum=()=>{const s=$$('[data-ideal]').reduce((a,i)=>a+(+i.value||0),0);$('#msSum').innerHTML=`Suma: <b style="color:${s===100?'var(--good)':'var(--warn)'}">${s}%</b>${s!==100?' (idealmente 100%)':''}`};
    $$('[data-ideal]').forEach(i=>i.oninput=sum);sum();
    $('#msReset').onclick=()=>{$$('[data-ideal]').forEach(i=>i.value=MK_IDEAL_DEFAULT[i.dataset.ideal]);sum()};
    $('#msX').onclick=()=>closeModal();
    $('#msOk').onclick=()=>{M.budget={q:+val('msQ')||0,m:+val('msM')||0};M.people=Math.max(1,+val('msP')||2);M.day={mode:val('msMode'),day:+val('msDay')||1,weekday:+val('msWd')};
      M.stores=val('msStores').split(',').map(s=>s.trim()).filter(Boolean);M.ideal={};$$('[data-ideal]').forEach(i=>M.ideal[i.dataset.ideal]=+i.value||0);
      save();closeModal(true);render();toast('Ajustes de mercado guardados')};
  });
}