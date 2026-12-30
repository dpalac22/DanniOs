/* =========================================================
   CLIENTES GO-TO: community management de las redes de cada cliente
   ========================================================= */
const CM_ST=[['Idea','#94a3b8'],['En diseño','#a78bfa'],['Para aprobar','#f59e0b'],['Ajustes','#ef4444'],['Aprobado','#3b82f6'],['Programado','#0ea5e9'],['Publicado','#22c55e']];
const CM_NETS=[['ig','Instagram','IG'],['fb','Facebook','FB'],['tt','TikTok','TT']];
const CM_FMT=['Post','Carrusel','Reel','Historia','Video TikTok','Live'];
const CM_COLORS=['#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#14b8a6','#f97316','#6366f1','#84cc16','#06b6d4','#d946ef','#eab308','#22c55e','#0ea5e9'];
const CM_PRIO=[['alta','🔴','Alta','Urgente: necesita atención esta semana'],['media','🟡','Media','Importante, a ritmo normal'],['baja','🟢','Baja','Estable, sin afanes']];
const cmPrio=c=>CM_PRIO.find(x=>x[0]===(c&&c.prio))||CM_PRIO[1];
const cmPrioTag=(c,attr='')=>{const P=cmPrio(c);return `<span class="cm-prio p-${P[0]}" ${attr} title="${P[3]}">${P[1]} ${P[2]}</span>`};
const cmPrioRank=c=>CM_PRIO.indexOf(cmPrio(c));
const cmUrl=u=>/^https?:\/\//i.test(u)?u:'https://'+String(u).trim();
const CM_RST=[['Por proponer','#8b5cf6'],['Propuesta','#f59e0b'],['Aceptada','#22c55e'],['No aceptada','#94a3b8']];
const cmRColor=s=>(CM_RST.find(x=>x[0]===s)||CM_RST[0])[1];
function cmMicBind(ta,btn,hint){btn.onclick=()=>{if(!VSR){toast('Toca el campo y usa el 🎤 del teclado para dictar');ta.focus();return}mdDictate(ta,btn)};
  new MutationObserver(()=>{const on=btn.classList.contains('rec');$('span',btn).textContent=on?'Detener':'Grabar';if(hint)hint.hidden=!on}).observe(btn,{attributes:true,attributeFilter:['class']})}
const CM=()=>{const s=state.cm=state.cm||{};if(!Array.isArray(s.clients))s.clients=[];if(!Array.isArray(s.posts))s.posts=[];if(!Array.isArray(s.team))s.team=['Diseñador(a)','Yo'];return s};
const cmClient=id=>CM().clients.find(c=>c.id===id)||{id,name:'Cliente',color:'#94a3b8',plan:{},nets:{}};
const cmStColor=s=>(CM_ST.find(x=>x[0]===s)||CM_ST[0])[1];
const cmDone=p=>p.status==='Programado'||p.status==='Publicado';
const cmLate=p=>!cmDone(p)&&p.date&&p.date<today();
const cmNetsTxt=p=>(p.nets||[]).map(n=>(CM_NETS.find(x=>x[0]===n)||[])[2]).filter(Boolean).join(' · ');
const cmPlanTotal=c=>['posts','reels','stories','tiktoks'].reduce((a,k)=>a+(+((c.plan||{})[k])||0),0);
const cmMonth=()=>ui.cmMonth||today().slice(0,7);
const cmPostsOf=(cid,mk)=>CM().posts.filter(p=>p.client===cid&&(!mk||(p.date||'').startsWith(mk)));
function cmNetChips(sel,attr){return CM_NETS.map(([k,l])=>`<button type="button" class="md-chip ${sel.includes(k)?'on':''}" ${attr}="${k}">${l}</button>`).join('')}

/* ---------- paleta de colores (RGB y CMYK) ---------- */
const cmFonts=b=>b.fonts!=null?b.fonts:(b.colors||'');
const cmClamp=(v,max)=>Math.max(0,Math.min(max,Math.round(+v||0)));
function cmParseNums(s,n){const a=String(s||'').match(/\d+(?:[.,]\d+)?/g);if(!a||a.length<n)return null;return a.slice(0,n).map(x=>+x.replace(',','.'))}
const cmRgbHex=r=>'#'+r.map(v=>cmClamp(v,255).toString(16).padStart(2,'0')).join('');
const cmHexRgb=h=>{const m=String(h||'').replace('#','').match(/^([0-9a-f]{6})$/i);return m?[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)):null};
function cmRgbCmyk(r){const [R,G,B]=r.map(v=>cmClamp(v,255)/255),k=1-Math.max(R,G,B);if(k>=1)return [0,0,0,100];return [R,G,B].map(v=>Math.round((1-v-k)/(1-k)*100)).concat(Math.round(k*100))}
function cmCmykRgb(c){const [C,M,Y,K]=c.map(v=>cmClamp(v,100)/100);return [C,M,Y].map(v=>Math.round(255*(1-v)*(1-K)))}
const cmPalTxt=c=>`${c.name?c.name+' · ':''}RGB ${c.rgb||'—'} · CMYK ${c.cmyk||'—'}${c.hex?' · '+c.hex.toUpperCase():''}`;
function cmPalParse(txt){return String(txt||'').split(/\n+/).map(l=>l.trim()).filter(Boolean).map(l=>{
  const seg=re=>(l.split(/·|\|/).find(x=>re.test(x))||'').replace(re,''),rg=[seg(/rgb/i)],cm=[seg(/cmyk/i)],hx=l.match(/#[0-9a-f]{6}\b/i);
  const r=cmParseNums(rg[0],3),k=cmParseNums(cm[0],4),rgb=r||(hx&&cmHexRgb(hx[0]))||(k&&cmCmykRgb(k));
  const name=l.split(/·|\||rgb|cmyk|#[0-9a-f]{6}/i)[0].replace(/[:\-–]+\s*$/,'').trim();
  const rgbF=rgb||null;return {id:uid(),name,rgb:rgbF?rgb.map(v=>cmClamp(v,255)).join(', '):'',cmyk:k?k.map(v=>cmClamp(v,100)).join(', '):'',hex:rgb?cmRgbHex(rgb):''}}).filter(c=>c.rgb||c.cmyk)}
function cmPalRow(c){return `<div class="cm-pr" data-pid="${c.id}"><input type="color" class="cm-pc" value="${esc(c.hex||'#cccccc')}" title="Elegir color">
  <input type="text" class="cm-pn" value="${esc(c.name||'')}" placeholder="Nombre (ej: Rosa principal)">
  <label class="cm-pf"><span>RGB</span><input type="text" class="cm-prgb" inputmode="numeric" value="${esc(c.rgb||'')}" placeholder="244, 163, 181" data-auto="${c.rgb?0:1}"></label>
  <label class="cm-pf"><span>CMYK</span><input type="text" class="cm-pcmyk" inputmode="numeric" value="${esc(c.cmyk||'')}" placeholder="0, 33, 26, 4" data-auto="${c.cmyk?0:1}"></label>
  <button type="button" class="cm-px" title="Quitar este color">✕</button></div>`}
function cmBindPal(box){
  const row=r=>({pc:$('.cm-pc',r),rgb:$('.cm-prgb',r),cmyk:$('.cm-pcmyk',r)});
  const fromRgb=(r,rgb)=>{const f=row(r);f.pc.value=cmRgbHex(rgb);if(f.cmyk.dataset.auto==='1'||!f.cmyk.value.trim()){f.cmyk.value=cmRgbCmyk(rgb).join(', ');f.cmyk.dataset.auto='1'}};
  const bind=r=>{const f=row(r);
    f.pc.oninput=()=>{const rgb=cmHexRgb(f.pc.value);f.rgb.value=rgb.join(', ');f.rgb.dataset.auto='0';fromRgb(r,rgb)};
    f.rgb.oninput=()=>{f.rgb.dataset.auto='0';const rgb=cmParseNums(f.rgb.value,3);if(rgb)fromRgb(r,rgb)};
    f.cmyk.oninput=()=>{f.cmyk.dataset.auto='0';const k=cmParseNums(f.cmyk.value,4);if(k&&(f.rgb.dataset.auto==='1'||!f.rgb.value.trim())){const rgb=cmCmykRgb(k);f.rgb.value=rgb.join(', ');f.rgb.dataset.auto='1';f.pc.value=cmRgbHex(rgb)}};
    $('.cm-px',r).onclick=()=>r.remove()};
  $$('.cm-pr',box).forEach(bind);
  $('#kPalAdd',box).onclick=()=>{const w=document.createElement('div');w.innerHTML=cmPalRow({id:uid()});const r=w.firstElementChild;$('#kPal',box).appendChild(r);bind(r);$('.cm-pn',r).focus()};
}
function cmReadPal(){return $$('#kPal .cm-pr').map(r=>{const rgb=cmParseNums($('.cm-prgb',r).value,3),k=cmParseNums($('.cm-pcmyk',r).value,4),name=$('.cm-pn',r).value.trim();
  if(!rgb&&!k&&!name)return null;const R=rgb||(k?cmCmykRgb(k):cmHexRgb($('.cm-pc',r).value));
  return {id:r.dataset.pid,name,rgb:R?R.map(v=>cmClamp(v,255)).join(', '):'',cmyk:k?k.map(v=>cmClamp(v,100)).join(', '):(R?cmRgbCmyk(R).join(', '):''),hex:R?cmRgbHex(R):''}}).filter(Boolean)}

RENDER.clientes=function(){
  const el=$('#sec-clientes');if(!el)return;CM();
  if(ui.cmClient&&!CM().clients.find(c=>c.id===ui.cmClient))ui.cmClient=null;
  const tab=ui.cmClient?'ficha':(ui.cmTab||'tablero'),apr=CM().posts.filter(p=>p.status==='Para aprobar').length;
  el.innerHTML=`<div class="cm-top">
      <div class="seg">${[['tablero','📋 Clientes'],['cal','📅 Calendario'],['apr',`✅ <span class="cm-long">Aprobaciones</span><span class="cm-short">Aprobar</span>${apr?` <b class="cm-n">${apr}</b>`:''}`]].map(([k,l])=>`<button data-cmt="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>
      <div class="cm-actions"><button class="btn sm" id="cmXl">${ic('download')} Excel</button><button class="btn sm" id="cmNewP">＋ Publicación</button><button class="btn sm primary" id="cmNewC">＋ Cliente</button></div>
    </div><div id="cmBody"></div>`;
  $$('[data-cmt]',el).forEach(b=>b.onclick=()=>{ui.cmTab=b.dataset.cmt;ui.cmClient=null;saveUI();RENDER.clientes()});
  $('#cmNewC').onclick=()=>cmEditClient();
  $('#cmNewP').onclick=()=>cmEditPost(null,{client:ui.cmClient||''});
  $('#cmXl').onclick=cmExcelMenu;
  const B=$('#cmBody',el);({tablero:cmBoard,cal:cmCal,apr:cmApr,ficha:cmFicha})[tab](B);
};

/* ---------- tablero ---------- */
const cmAZ=(a,b)=>String(a.name||'').localeCompare(String(b.name||''),'es',{sensitivity:'base'});
const cmActive=()=>CM().clients.filter(c=>c.active!==false).sort(cmAZ);
const cmNextOf=(cid,t=today())=>CM().posts.filter(p=>p.client===cid&&!cmDone(p)&&p.date).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))[0];
const CM_SORTS=[['az','🔤 A – Z'],['prio','🔴 Urgencia'],['next','📅 Entrega más cercana'],['late','⚠️ Más atrasados'],['apr','⏳ Más por aprobar'],['prog','📉 Menos avance del mes']];
const CM_STF=[['','Todos'],['late','⚠️ Con atrasadas'],['apr','⏳ Por aprobar'],['adj','✎ En ajustes'],['week','📅 Entregan esta semana'],['ok','✓ Al día']];
const CM_RANGES=[['late','⚠️ Atrasadas'],['today','Hoy'],['week','Próximos 7 días'],['15','Próximos 15 días'],['month','Este mes'],['all','Todo lo pendiente']];
function cmFiltersActive(){return ['cmPrioF','cmStF','cmNetF','cmWhoF','cmQ'].filter(k=>ui[k]).length}
function cmFilterBar(B,mode){
  const act=cmActive(),who=[...new Set(CM().clients.map(c=>c.designer).concat(CM().posts.map(p=>p.who)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')),pf=ui.cmPrioF||'',n=cmFiltersActive(),open=ui.cmFOpen;
  return `<div class="cm-fbar">
    <div class="cm-frow"><label class="cm-q">${ic('search')}<input type="search" id="cmQ" value="${esc(ui.cmQ||'')}" placeholder="${mode==='ent'?'Buscar cliente, tema o copy…':'Buscar cliente…'}"></label>
      ${mode==='ent'?'':`<label class="cm-sort"><span>Ordenar</span><select id="cmSort">${opts(CM_SORTS,ui.cmSort||'az')}</select></label>`}
      <button class="btn sm ${open||n?'on':''}" id="cmFT">⚙︎ Filtros${n?` <b class="cm-n">${n}</b>`:''}</button></div>
    <div class="pd-chips cm-fl"><button class="chip ${!pf?'on':''}" data-pf="">Todas las urgencias</button>${CM_PRIO.map(([k,e,l])=>`<button class="chip ${pf===k?'on':''}" data-pf="${k}">${e} ${l} (${act.filter(c=>cmPrio(c)[0]===k).length})</button>`).join('')}</div>
    <div class="cm-fmore" ${open?'':'hidden'}>
      ${mode==='ent'?'':`<label class="field">Estado<select id="cmStF">${opts(CM_STF,ui.cmStF||'')}</select></label>`}
      <label class="field">Red social<select id="cmNetF"><option value="">Todas</option>${opts(CM_NETS.map(([k,l])=>[k,l]),ui.cmNetF||'')}</select></label>
      <label class="field">Quién diseña<select id="cmWhoF"><option value="">Todos</option>${opts(who,ui.cmWhoF||'')}</select></label>
      ${n?'<button class="btn sm" id="cmFClr">✕ Quitar filtros</button>':''}
    </div></div>`;
}
function cmBindFilters(B,re){
  const q=$('#cmQ',B);let qt;q.oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>{ui.cmQ=q.value.trim();const pos=q.selectionStart;re();const n=$('#cmQ');if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(_){}}},250)};
  if($('#cmSort',B))$('#cmSort',B).onchange=e=>{ui.cmSort=e.target.value;saveUI();re()};
  ['cmStF','cmNetF','cmWhoF'].forEach(k=>{const e=$('#'+k,B);if(e)e.onchange=()=>{ui[k]=e.value;saveUI();re()}});
  $('#cmFT',B).onclick=()=>{ui.cmFOpen=!ui.cmFOpen;re()};
  if($('#cmFClr',B))$('#cmFClr',B).onclick=()=>{['cmPrioF','cmStF','cmNetF','cmWhoF','cmQ'].forEach(k=>ui[k]='');saveUI();re()};
  $$('[data-pf]',B).forEach(b=>b.onclick=()=>{ui.cmPrioF=b.dataset.pf;saveUI();re()});
}
function cmBoard(B){
  if(!CM().clients.length){B.innerHTML=`<div class="panel cm-empty"><div style="font-size:40px">📱</div><h3>Aquí vas a manejar las redes de tus clientes</h3>
    <p class="muted">Crea cada cliente con su plan del mes y sus redes. Después planeas sus publicaciones, las mandas a aprobar y llevas todo al día.<br>Si ya tienes tus clientes o tu parrilla en Excel, impórtalos.</p>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn primary" id="cmE1">＋ Crear mi primer cliente</button><button class="btn" id="cmE2">${ic('upload')} Importar desde Excel</button></div></div>`;
    $('#cmE1').onclick=()=>cmEditClient();$('#cmE2').onclick=cmImportPick;return}
  const view=ui.cmView||'cards',t=today(),wk=addDays(t,6),mk=cmMonth(),late=CM().posts.filter(cmLate).length,apr=CM().posts.filter(p=>p.status==='Para aprobar').length;
  B.innerHTML=`<div class="cm-sum">
      <button class="md-st cm-stb" data-quick="all"><b>${cmActive().length}</b><small>clientes activos</small></button>
      <button class="md-st cm-stb" data-quick="week"><b>${CM().posts.filter(p=>p.date>=t&&p.date<=wk&&!cmDone(p)).length}</b><small>por entregar esta semana</small></button>
      <button class="md-st cm-stb" data-quick="apr"><b class="${apr?'warn':''}">${apr}</b><small>esperando aprobación</small></button>
      <button class="md-st cm-stb" data-quick="late"><b class="${late?'neg':''}">${late}</b><small>atrasadas</small></button>
    </div>
    <div class="seg cm-view"><button data-vw="cards" class="${view==='cards'?'on':''}">🗂️ Por cliente</button><button data-vw="ent" class="${view==='ent'?'on':''}">📦 Entregas por fecha</button></div>
    <div id="cmVB"></div>`;
  $$('[data-vw]',B).forEach(b=>b.onclick=()=>{ui.cmView=b.dataset.vw;saveUI();cmBoard(B)});
  $$('[data-quick]',B).forEach(b=>b.onclick=()=>{const k=b.dataset.quick;['cmPrioF','cmStF','cmNetF','cmWhoF','cmQ'].forEach(x=>ui[x]='');
    if(k==='all'){ui.cmView='cards';ui.cmSort='az'}else if(k==='apr'){ui.cmView='cards';ui.cmStF='apr';ui.cmSort='apr'}else{ui.cmView='ent';ui.cmRange=k==='late'?'late':'week'}saveUI();cmBoard(B)});
  const V=$('#cmVB',B);(view==='ent'?cmEntregas:cmCards)(V);
}
function cmCards(V){
  const re=()=>cmCards(V),t=today(),wk=addDays(t,6),mk=cmMonth(),q=mdNorm(ui.cmQ||''),pf=ui.cmPrioF||'',st=ui.cmStF||'',nf=ui.cmNetF||'',wf=ui.cmWhoF||'',sort=ui.cmSort||'az';
  const info=c=>{const P=cmPostsOf(c.id,mk),done=P.filter(cmDone).length,tot=cmPlanTotal(c)||P.length,all=CM().posts.filter(p=>p.client===c.id);
    return {P,done,tot,pct:tot?Math.min(100,Math.round(done/tot*100)):0,late:all.filter(cmLate).length,ap:all.filter(p=>p.status==='Para aprobar').length,adj:all.filter(p=>p.status==='Ajustes').length,
      week:all.filter(p=>p.date>=t&&p.date<=wk&&!cmDone(p)).length,nx:cmNextOf(c.id)}};
  let C=cmActive().map(c=>({c,i:info(c)}));
  C=C.filter(({c,i})=>(!pf||cmPrio(c)[0]===pf)&&(!q||mdNorm(c.name+' '+(c.desc||'')).includes(q))&&(!nf||(c.nets||{})[nf])&&(!wf||c.designer===wf||CM().posts.some(p=>p.client===c.id&&p.who===wf))&&
    (!st||(st==='late'?i.late:st==='apr'?i.ap:st==='adj'?i.adj:st==='week'?i.week:!i.late&&!i.ap&&!i.adj)));
  const nxk=i=>i.nx?i.nx.date+(i.nx.time||'99'):'9999';
  C.sort((a,b)=>sort==='prio'?cmPrioRank(a.c)-cmPrioRank(b.c)||cmAZ(a.c,b.c):sort==='next'?nxk(a.i).localeCompare(nxk(b.i))||cmAZ(a.c,b.c):sort==='late'?b.i.late-a.i.late||cmPrioRank(a.c)-cmPrioRank(b.c)||cmAZ(a.c,b.c):sort==='apr'?b.i.ap-a.i.ap||cmAZ(a.c,b.c):sort==='prog'?a.i.pct-b.i.pct||cmAZ(a.c,b.c):cmAZ(a.c,b.c));
  const off=CM().clients.filter(c=>c.active===false).sort(cmAZ);
  let lastL='';
  V.innerHTML=cmFilterBar(V,'cards')+`
    <div class="cm-mh"><button class="btn icon sm" data-mm="-1">‹</button><b>${cap(parseISO(mk+'-01').toLocaleDateString('es-CO',{month:'long',year:'numeric'}))}</b><button class="btn icon sm" data-mm="1">›</button><span class="small muted">· ${C.length} de ${cmActive().length} clientes</span></div>
    ${!C.length?'<div class="panel small muted">Ningún cliente coincide con estos filtros.</div>':''}
    <div class="cm-grid">${C.map(({c,i})=>{const L=(c.name||'?').trim().charAt(0).toUpperCase(),hdr=sort==='az'&&L!==lastL?`<div class="cm-letter">${esc(L)}</div>`:'';lastL=L;const nx=i.nx;
      return hdr+`<button class="cm-card" data-cl="${c.id}" style="--cc:${c.color}">
        <div class="cm-ch"><span class="cm-av">${esc(L)}</span><div style="flex:1;min-width:0"><b>${esc(c.name)}</b><small>${CM_NETS.filter(([k])=>(c.nets||{})[k]).map(([k,,s])=>s).join(' · ')||'Sin redes'}</small></div>${cmPrioTag(c,`data-cpr="${c.id}"`)}</div>
        ${c.desc?`<div class="cm-desc">${esc(c.desc)}</div>`:''}
        <div class="cm-prog"><div><i style="width:${i.pct}%"></i></div><span>${i.done}/${i.tot||0}</span></div>
        <div class="cm-tags">${i.ap?`<span class="cm-tag amb">⏳ ${i.ap} por aprobar</span>`:''}${i.adj?`<span class="cm-tag amb">✎ ${i.adj} en ajustes</span>`:''}${i.late?`<span class="cm-tag red">⚠️ ${i.late} atrasada${i.late>1?'s':''}</span>`:''}${!i.ap&&!i.late&&!i.adj?'<span class="cm-tag ok">Al día ✓</span>':''}</div>
        <div class="cm-next small">${nx?`Próxima entrega: <b class="${nx.date<t?'neg':''}">${nx.date===t?'Hoy':fmtDayShort(nx.date)}${nx.time?' · '+fmtTime(nx.time):''}</b> · ${esc(nx.format||'')} <i style="color:${cmStColor(nx.status)}">(${esc(nx.status)})</i>`:'<span class="muted">Sin entregas pendientes</span>'}</div>
      </button>`}).join('')}</div>
    ${off.length?`<details class="cm-off"><summary>${off.length} cliente${off.length>1?'s':''} en pausa</summary>${off.map(c=>`<button class="link" data-cl="${c.id}">${esc(c.name)}</button>`).join(' · ')}</details>`:''}`;
  cmBindFilters(V,re);
  $$('[data-cl]',V).forEach(b=>b.onclick=()=>{ui.cmClient=b.dataset.cl;ui.cmFt='contenido';RENDER.clientes()});
  $$('[data-cpr]',V).forEach(b=>b.onclick=e=>{e.stopPropagation();cmPrioPick(b.dataset.cpr,re)});
  $$('[data-mm]',V).forEach(b=>b.onclick=()=>{const d=parseISO(mk+'-01');d.setMonth(d.getMonth()+ +b.dataset.mm);ui.cmMonth=iso(d).slice(0,7);re()});
}
function cmEntregas(V){
  const re=()=>cmEntregas(V),t=today(),rg=ui.cmRange||'week',q=mdNorm(ui.cmQ||''),pf=ui.cmPrioF||'',nf=ui.cmNetF||'',wf=ui.cmWhoF||'',grp=ui.cmGroup||'date';
  const end=rg==='today'?t:rg==='week'?addDays(t,6):rg==='15'?addDays(t,14):rg==='month'?iso(new Date(parseISO(t).getFullYear(),parseISO(t).getMonth()+1,0)):'9999';
  const act=new Set(cmActive().map(c=>c.id));
  let P=CM().posts.filter(p=>act.has(p.client)&&!cmDone(p)&&p.date&&(rg==='late'?p.date<t:(rg==='all'||p.date>=t||cmLate(p))&&p.date<=end));
  P=P.filter(p=>{const c=cmClient(p.client);return (!pf||cmPrio(c)[0]===pf)&&(!nf||(p.nets||[]).includes(nf))&&(!wf||p.who===wf)&&(!q||mdNorm([c.name,p.title,p.copy,p.format,p.pillar].join(' ')).includes(q))});
  P.sort((a,b)=>grp==='prio'?cmPrioRank(cmClient(a.client))-cmPrioRank(cmClient(b.client))||(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')):grp==='client'?cmAZ(cmClient(a.client),cmClient(b.client))||(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')):(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99'))||cmPrioRank(cmClient(a.client))-cmPrioRank(cmClient(b.client)));
  const gk=p=>grp==='prio'?cmPrio(cmClient(p.client))[0]:grp==='client'?p.client:(p.date<t?'late':p.date),
    gl=k=>grp==='prio'?(x=>`${x[1]} Prioridad ${x[2].toLowerCase()}`)(CM_PRIO.find(x=>x[0]===k)):grp==='client'?esc(cmClient(k).name):k==='late'?'⚠️ Atrasadas':k===t?'Hoy':k===addDays(t,1)?'Mañana':cap(fmtDayShort(k));
  const G=[];P.forEach(p=>{const k=gk(p);let g=G.find(x=>x.k===k);if(!g)G.push(g={k,L:[]});g.L.push(p)});
  V.innerHTML=cmFilterBar(V,'ent')+`
    <div class="cm-erow"><div class="pd-chips cm-fl">${CM_RANGES.map(([k,l])=>`<button class="chip ${rg===k?'on':''}" data-rg="${k}">${l}</button>`).join('')}</div>
      <label class="cm-sort"><span>Agrupar</span><select id="cmGrp">${opts([['date','Por fecha'],['prio','Por urgencia'],['client','Por cliente (A – Z)']],grp)}</select></label></div>
    <div class="small muted" style="margin:0 2px 10px">${P.length} ${P.length===1?'entrega pendiente':'entregas pendientes'} · no incluye lo ya programado o publicado</div>
    ${G.length?G.map(g=>`<div class="panel cm-eg ${g.k==='late'?'late':''}"><h3 class="md-h3">${gl(g.k)} <span class="small muted">· ${g.L.length}</span></h3>${g.L.map(p=>{const c=cmClient(p.client);return `<div class="cm-ent" style="--cc:${c.color}"><div class="cm-eh">${grp==='prio'?'':cmPrioTag(c)}${grp==='client'?'':`<b>${esc(c.name)}</b>`}</div>${cmRow(p,false)}</div>`}).join('')}</div>`).join(''):'<div class="panel cm-empty"><div style="font-size:34px">🎉</div><h3>No hay entregas pendientes aquí</h3><p class="muted">Cambia el rango de fechas o los filtros para ver más.</p></div>'}`;
  cmBindFilters(V,re);
  $$('[data-rg]',V).forEach(b=>b.onclick=()=>{ui.cmRange=b.dataset.rg;saveUI();re()});
  $('#cmGrp',V).onchange=e=>{ui.cmGroup=e.target.value;saveUI();re()};
  cmBindRows(V,re);
}

/* ---------- fila de publicación ---------- */
function cmRow(p,showClient=true){const c=cmClient(p.client);
  return `<div class="cm-row ${cmLate(p)?'late':''}" style="--cc:${c.color}">
    ${showClient?`<span class="cm-cl">${esc(c.name)}</span>`:''}
    <div class="cm-rm" data-pe="${p.id}"><b>${esc(p.title||p.format||'Publicación')}</b><small>${p.date?fmtDayShort(p.date):'Sin fecha'}${p.time?' · '+fmtTime(p.time):''} · ${esc(p.format||'')}${cmNetsTxt(p)?' · '+cmNetsTxt(p):''}${p.who?' · '+esc(p.who):''}</small>
      ${p.status==='Ajustes'&&p.feedback?`<small class="cm-fb">💬 ${esc(p.feedback)}</small>`:''}</div>
    ${p.link?`<a class="btn icon sm" href="${esc(p.link)}" target="_blank" rel="noopener" title="Abrir diseño">🎨</a>`:''}
    <button class="cm-st" data-pst="${p.id}" style="--sc:${cmStColor(p.status)}" title="Toca para pasar al siguiente estado">${esc(p.status)}</button>
  </div>`}
function cmBindRows(B,re){
  $$('[data-pe]',B).forEach(b=>b.onclick=()=>cmEditPost(b.dataset.pe));
  $$('[data-pst]',B).forEach(b=>b.onclick=e=>{e.stopPropagation();const p=CM().posts.find(x=>x.id===b.dataset.pst);if(!p)return;
    const i=CM_ST.findIndex(s=>s[0]===p.status);cmSetStatus(p,CM_ST[(i+1)%CM_ST.length][0]);save();re()});
}
function cmSetStatus(p,s){p.status=s;p.upd=Date.now();if(s==='Para aprobar')p.sentAt=p.sentAt||today();if(s==='Aprobado')p.okAt=today();if(s==='Publicado')p.pubAt=today();}

/* ---------- calendario (semana) ---------- */
function cmCal(B){
  const t=today(),base=ui.cmWeek||addDays(t,-((parseISO(t).getDay()+6)%7)),days=[...Array(7)].map((_,i)=>addDays(base,i)),f=ui.cmFilter||'';
  const C=cmActive(),P=CM().posts.filter(p=>p.date>=days[0]&&p.date<=days[6]&&(!f||p.client===f));
  B.innerHTML=`<div class="cm-mh"><button class="btn icon sm" data-wk="-7">‹</button><b>Semana del ${fmtShort(days[0])} al ${fmtShort(days[6])}</b><button class="btn icon sm" data-wk="7">›</button>${base!==addDays(t,-((parseISO(t).getDay()+6)%7))?'<button class="btn sm" data-wk="0">Esta semana</button>':''}</div>
    <div class="pd-chips cm-fl"><button class="chip ${!f?'on':''}" data-cf="">Todos</button>${C.map(c=>`<button class="chip ${f===c.id?'on':''}" data-cf="${c.id}" style="--cc:${c.color}"><i class="dot" style="--c:${c.color}"></i>${esc(c.name)}</button>`).join('')}</div>
    <div class="cm-week">${days.map(d=>{const L=P.filter(p=>p.date===d).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
      return `<div class="cm-day ${d===t?'today':''}"><div class="cm-dh"><b>${cap(fmtWeekday(d))}</b> ${parseISO(d).getDate()}<button class="cm-add" data-nd="${d}" title="Agregar">＋</button></div>
        ${L.map(p=>{const c=cmClient(p.client);return `<button class="cm-ev ${cmLate(p)?'late':''}" data-pe="${p.id}" style="--cc:${c.color}"><b>${cmPrio(c)[0]==='alta'?'🔴 ':''}${esc(c.name)}</b><span>${p.time?fmtTime(p.time)+' · ':''}${esc(p.format||'')}${cmNetsTxt(p)?' · '+cmNetsTxt(p):''}</span><i style="--sc:${cmStColor(p.status)}">${esc(p.status)}</i></button>`}).join('')||'<div class="cm-none">—</div>'}</div>`}).join('')}</div>`;
  $$('[data-wk]',B).forEach(b=>b.onclick=()=>{const v=+b.dataset.wk;ui.cmWeek=v?addDays(base,v):null;cmCal(B)});
  $$('[data-cf]',B).forEach(b=>b.onclick=()=>{ui.cmFilter=b.dataset.cf;cmCal(B)});
  $$('[data-nd]',B).forEach(b=>b.onclick=()=>cmEditPost(null,{date:b.dataset.nd,client:f}));
  $$('[data-pe]',B).forEach(b=>b.onclick=()=>cmEditPost(b.dataset.pe));
}

/* ---------- aprobaciones ---------- */
function cmApprovalText(c,L){
  return `Hola${c.contact?' '+c.contact.split(' ')[0]:''} 👋 Te comparto las publicaciones para aprobar:\n\n`+L.map((p,i)=>`${i+1}. ${p.date?cap(fmtDayShort(p.date)):'Sin fecha'}${p.time?' · '+fmtTime(p.time):''} · ${p.format||''}${cmNetsTxt(p)?' ('+cmNetsTxt(p)+')':''}${p.title?'\n   '+p.title:''}${p.copy?'\n   Copy: '+p.copy:''}${p.hashtags?'\n   '+p.hashtags:''}${p.link?'\n   Diseño: '+p.link:''}`).join('\n\n')+`\n\n¿Me confirmas si las aprobamos o si quieres algún ajuste? 🙌`;
}
function cmApr(B){
  const P=CM().posts.filter(p=>p.status==='Para aprobar'),A=CM().posts.filter(p=>p.status==='Ajustes'),by={};P.forEach(p=>(by[p.client]=by[p.client]||[]).push(p));
  B.innerHTML=`${!P.length&&!A.length?'<div class="panel cm-empty"><div style="font-size:36px">🎉</div><h3>No hay nada esperando aprobación</h3><p class="muted">Cuando pases una publicación a "Para aprobar", aparece aquí agrupada por cliente, lista para enviar por WhatsApp o correo.</p></div>':''}
    ${Object.entries(by).sort((a,b)=>cmPrioRank(cmClient(a[0]))-cmPrioRank(cmClient(b[0]))||cmAZ(cmClient(a[0]),cmClient(b[0]))).map(([cid,L])=>{const c=cmClient(cid),days=Math.max(...L.map(p=>p.sentAt?daysBetween(p.sentAt,today()):0));L.sort((a,b)=>(a.date||'').localeCompare(b.date||''));
      return `<div class="panel cm-ap" style="--cc:${c.color}"><div class="cm-aph"><span class="cm-av">${esc(c.name.charAt(0).toUpperCase())}</span><div style="flex:1;min-width:0"><b>${esc(c.name)}</b> ${cmPrioTag(c)}<small class="muted" style="display:block">${L.length} para aprobar${days>=2?` · <span style="color:#dc2626">enviadas hace ${days} días</span>`:''}</small></div></div>
        <div class="cm-apb"><button class="btn sm" data-wa="${cid}">💬 Copiar para WhatsApp</button>${c.email?`<button class="btn sm" data-ml="${cid}">✉️ Enviar por correo</button>`:''}${c.phone?`<a class="btn sm" target="_blank" rel="noopener" data-wl="${cid}" href="#">Abrir WhatsApp</a>`:''}</div>
        ${L.map(p=>`<div class="cm-apr">${cmRow(p,false)}<div class="cm-apk"><button class="btn sm primary" data-ok="${p.id}">✓ Aprobó</button><button class="btn sm" data-chg="${p.id}">✎ Pidió cambios</button></div></div>`).join('')}</div>`}).join('')}
    ${A.length?`<div class="panel"><h3 class="md-h3">✎ En ajustes (${A.length})</h3>${A.map(p=>cmRow(p)).join('')}</div>`:''}`;
  const L=cid=>P.filter(p=>p.client===cid);
  $$('[data-wa]',B).forEach(b=>b.onclick=async()=>{const c=cmClient(b.dataset.wa);try{await navigator.clipboard.writeText(cmApprovalText(c,L(c.id)));toast('📋 Copiado. Pégalo en el chat de WhatsApp del cliente')}catch(_){prompt('Copia este mensaje:',cmApprovalText(c,L(c.id)))}});
  $$('[data-ml]',B).forEach(b=>b.onclick=()=>{const c=cmClient(b.dataset.ml);location.href=`mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent('Publicaciones para aprobar · '+c.name)}&body=${encodeURIComponent(cmApprovalText(c,L(c.id)))}`});
  $$('[data-wl]',B).forEach(a=>{const c=cmClient(a.dataset.wl),n=String(c.phone).replace(/\D/g,'');a.href=`https://wa.me/${n.length===10?'57'+n:n}?text=${encodeURIComponent(cmApprovalText(c,L(c.id)))}`});
  $$('[data-ok]',B).forEach(b=>b.onclick=()=>{const p=CM().posts.find(x=>x.id===b.dataset.ok);cmSetStatus(p,'Aprobado');p.feedback='';save();toast('✅ Aprobada');cmApr(B)});
  $$('[data-chg]',B).forEach(b=>b.onclick=()=>{const p=CM().posts.find(x=>x.id===b.dataset.chg),v=prompt('¿Qué cambios pidió el cliente?',p.feedback||'');if(v===null)return;cmSetStatus(p,'Ajustes');p.feedback=v.trim();save();cmApr(B)});
  cmBindRows(B,()=>cmApr(B));
}

/* ---------- ficha del cliente ---------- */
function cmFicha(B){
  const c=cmClient(ui.cmClient),ft=ui.cmFt||'contenido',mk=cmMonth(),P=cmPostsOf(c.id,mk).sort((a,b)=>((a.date||'9')+(a.time||'')).localeCompare((b.date||'9')+(b.time||''))),tot=cmPlanTotal(c),done=P.filter(cmDone).length;
  const cnt=k=>P.filter(p=>k==='reels'?/reel|tiktok/i.test(p.format||''):k==='stories'?/historia/i.test(p.format||''):!/reel|tiktok|historia/i.test(p.format||'')).length;
  B.innerHTML=`<div class="cm-fh" style="--cc:${c.color}"><button class="btn icon sm" id="cmBack">‹</button><span class="cm-av lg">${esc(c.name.charAt(0).toUpperCase())}</span>
      <div style="flex:1;min-width:0"><h2>${esc(c.name)}${c.active===false?' <small class="muted">(en pausa)</small>':''} ${cmPrioTag(c,'id="cmPrT" role="button"')}</h2><div class="small muted">${CM_NETS.filter(([k])=>(c.nets||{})[k]).map(([k,l])=>`${l} ${esc(c.nets[k].startsWith('@')||c.nets[k].startsWith('http')?c.nets[k]:'@'+c.nets[k])}`).join(' · ')||'Sin redes registradas'}</div>${c.web?`<a class="cm-web" href="${esc(cmUrl(c.web))}" target="_blank" rel="noopener">🌐 ${esc(c.web.replace(/^https?:\/\/(www\.)?/,''))}</a>`:`<button class="cm-web add" data-addweb type="button">🌐 ＋ Agregar página web</button>`}</div>
      <button class="btn sm" id="cmEd">${ic('edit')} Editar</button></div>
    ${c.desc?`<div class="cm-about" style="--cc:${c.color}">${esc(c.desc).replace(/\n/g,'<br>')}</div>`:`<button class="cm-about empty" id="cmAddDs">＋ Agrega una descripción de la marca para saber de qué se trata</button>`}
    <div class="seg cm-ft">${[['contenido','📅 Contenido'],['marca','🎨 Su marca'],['reco','💡 Recomendaciones'],['datos','📇 Datos'],['notas','📝 Notas']].map(([k,l])=>`<button data-ft="${k}" class="${ft===k?'on':''}">${l}</button>`).join('')}</div>
    <div id="cmFB"></div>`;
  $('#cmBack').onclick=()=>{ui.cmClient=null;RENDER.clientes()};
  $$('[data-addweb]',B).forEach(b=>b.onclick=()=>{const v=prompt('Página web de '+c.name+':',c.web||'');if(v===null)return;c.web=v.trim().replace(/\/+$/,'');c.upd=Date.now();save();toast(c.web?'🌐 Página web guardada':'Página web quitada');cmFicha(B)});
  if($('#cmAddDs'))$('#cmAddDs').onclick=()=>cmEditClient(c.id,'desc');
  $('#cmPrT').onclick=()=>cmPrioPick(c.id,()=>cmFicha(B));$('#cmEd').onclick=()=>cmEditClient(c.id);
  $$('[data-ft]',B).forEach(b=>b.onclick=()=>{ui.cmFt=b.dataset.ft;cmFicha(B)});
  const F_=$('#cmFB',B),pl=c.plan||{},br=c.brand||{};
  if(ft==='contenido'){
    F_.innerHTML=`<div class="cm-mh"><button class="btn icon sm" data-mm="-1">‹</button><b>${cap(parseISO(mk+'-01').toLocaleDateString('es-CO',{month:'long',year:'numeric'}))}</b><button class="btn icon sm" data-mm="1">›</button></div>
      <div class="cm-plan">${[['posts','Posts y carruseles'],['reels','Reels y TikToks'],['stories','Historias']].map(([k,l])=>{const goal=k==='reels'?(+pl.reels||0)+(+pl.tiktoks||0):+pl[k]||0,n=cnt(k);return goal||n?`<div class="md-st"><b>${n}${goal?'/'+goal:''}</b><small>${l}</small></div>`:''}).join('')}<div class="md-st"><b>${done}/${tot||P.length}</b><small>listas (programadas o publicadas)</small></div></div>
      <div class="panel">${P.length?P.map(p=>cmRow(p,false)).join(''):`<div class="small muted">No hay publicaciones planeadas en este mes.</div>`}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn sm primary" id="cmAddP">＋ Publicación</button>${tot?`<button class="btn sm" id="cmPlanM">✨ Armar la parrilla del mes según su plan</button>`:''}</div></div>`;
    $$('[data-mm]',F_).forEach(b=>b.onclick=()=>{const d=parseISO(mk+'-01');d.setMonth(d.getMonth()+ +b.dataset.mm);ui.cmMonth=iso(d).slice(0,7);cmFicha(B)});
    $('#cmAddP').onclick=()=>cmEditPost(null,{client:c.id});
    if($('#cmPlanM'))$('#cmPlanM').onclick=()=>cmAutoPlan(c,mk,()=>cmFicha(B));
    cmBindRows(F_,()=>cmFicha(B));
  }else if(ft==='marca'){
    const row=(l,v,ph)=>`<div class="cm-kv"><span>${l}</span><div>${v?esc(v).replace(/\n/g,'<br>'):`<i class="muted">${ph}</i>`}</div></div>`;
    F_.innerHTML=`<div class="panel">${row('🗣️ Tono de voz',br.tone,'Ej: cercano, alegre, sin tecnicismos')}<div class="cm-kv"><span>🎨 Colores</span><div>${(br.palette||[]).length?`<div class="cm-pal">${br.palette.map(c=>`<button class="cm-sw" data-cp="${esc(cmPalTxt(c))}" title="Toca para copiar"><i style="background:${esc(c.hex||'#ccc')}"></i><div><b>${esc(c.name||'Color')}</b><small>RGB ${esc(c.rgb||'—')}</small><small>CMYK ${esc(c.cmyk||'—')}</small><small>${esc((c.hex||'').toUpperCase())}</small></div></button>`).join('')}</div>`:'<i class="muted">Agrega sus colores con su código RGB y CMYK</i>'}</div></div>${row('🔤 Tipografías',cmFonts(br),'Ej: Recoleta para títulos, Poppins para textos')}${row('#️⃣ Hashtags',br.hashtags,'Los que usa siempre')}${row('🚫 Evitar',br.avoid,'Palabras, temas o estilos que no quiere')}${row('🧱 Pilares de contenido',(br.pillars||[]).join(' · '),'Ej: Educativo · Producto · Testimonios')}
      <div class="cm-kv"><span>🔗 Enlaces</span><div>${(br.links||'').split(/\n+/).filter(Boolean).map(u=>`<a href="${esc(u.trim())}" target="_blank" rel="noopener">${esc(u.trim().replace(/^https?:\/\//,'').slice(0,60))}</a>`).join('<br>')||'<i class="muted">Drive, Canva, manual de marca…</i>'}</div></div>
      <button class="btn sm" id="cmEd2" style="margin-top:10px">${ic('edit')} Editar su marca</button></div>`;
    $('#cmEd2').onclick=()=>cmEditClient(c.id,'marca');
    $$('[data-cp]',F_).forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.cp);toast('📋 Color copiado')}catch(_){prompt('Copia el color:',b.dataset.cp)}});
  }else if(ft==='datos'){
    const row=(l,v)=>v?`<div class="cm-kv"><span>${l}</span><div>${v}</div></div>`:'';
    F_.innerHTML=`<div class="panel"><div class="cm-kv"><span>🌐 Página web</span><div>${c.web?`<a href="${esc(cmUrl(c.web))}" target="_blank" rel="noopener">${esc(c.web.replace(/^https?:\/\//,''))}</a> <button class="link" data-addweb>Cambiar</button>`:'<button class="link" data-addweb>＋ Agregar página web</button>'}</div></div>${row('👤 Contacto',esc(c.contact||''))}${row('📱 WhatsApp',c.phone?`<a href="https://wa.me/${(n=>n.length===10?'57'+n:n)(String(c.phone).replace(/\D/g,''))}" target="_blank" rel="noopener">${esc(c.phone)}</a>`:'')}${row('✉️ Correo',c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'')}
      ${row('📦 Plan mensual',[pl.posts&&`${pl.posts} posts`,pl.reels&&`${pl.reels} reels`,pl.tiktoks&&`${pl.tiktoks} TikToks`,pl.stories&&`${pl.stories} historias`].filter(Boolean).join(' · '))}${row('📆 Desde',c.start?fmtLong(c.start):'')}${row('🎨 Diseña',esc(c.designer||''))}
      ${row('🔐 Accesos',esc(c.access||''))}<p class="small muted" style="margin:10px 0 0">Por seguridad, DanniOS no guarda contraseñas: anota solo <b>dónde</b> están (por ejemplo, "en mi gestor de contraseñas" o "Meta Business Suite").</p>
      <button class="btn sm" id="cmEd3" style="margin-top:10px">${ic('edit')} Editar datos</button></div>`;
    $('#cmEd3').onclick=()=>cmEditClient(c.id);
  }else if(ft==='reco'){
    const R=(c.recos||[]).slice().sort((a,b)=>CM_RST.findIndex(x=>x[0]===a.status)-CM_RST.findIndex(x=>x[0]===b.status)||b.date.localeCompare(a.date)),pend=R.filter(r=>r.status==='Por proponer');
    F_.innerHTML=`<div class="panel"><div class="small muted" style="margin-bottom:10px">Ideas y sugerencias para mejorar sus redes y su marca: horarios, formatos, campañas, cosas que deberían cambiar… Anótalas aquí y lleva el registro de cuáles le propusiste y cuáles aceptó.</div>
      <div class="cm-nn"><input type="date" id="cmRD" value="${today()}"><textarea id="cmRT" rows="3" placeholder="Escribe o graba con 🎙️. Ej: Publicar los reels a las 7 p. m., que es cuando más interactúa su público."></textarea><div class="cm-nb"><button class="btn sm cm-mic" id="cmRM" type="button">${ic('mic')} <span>Grabar</span></button><button class="btn sm primary" id="cmRA">Guardar</button></div></div>
      <div class="small muted cm-nhint" id="cmRH" hidden>🎙️ Te escucho… Toca <b>Detener</b> cuando termines, revisa el texto y pulsa <b>Guardar</b>.</div>
      ${R.length?`<div class="cm-rsum">${CM_RST.map(([k,col])=>{const n=R.filter(r=>r.status===k).length;return n?`<span style="--sc:${col}">${n} ${k.toLowerCase()}</span>`:''}).join('')}${pend.length?`<button class="btn sm" id="cmRCp">💬 Copiar las ${pend.length} por proponer</button>`:''}</div>`:''}
      ${R.map(r=>`<div class="cm-reco"><div class="cm-rh"><small>${fmtLong(r.date)}</small><button class="cm-st" data-rst="${r.id}" style="--sc:${cmRColor(r.status)}" title="Toca para cambiar el estado">${esc(r.status)}</button></div>
        <div>${esc(r.text).replace(/\n/g,'<br>')}</div>${r.answer?`<div class="cm-rans">💬 ${esc(r.answer)}</div>`:''}
        <div class="cm-rb"><button class="link" data-rans="${r.id}">${r.answer?'Editar':'Anotar'} respuesta del cliente</button> · <button class="link" data-red="${r.id}">Editar</button> · <button class="link" data-rdel="${r.id}">Borrar</button></div></div>`).join('')||'<div class="small muted" style="margin-top:10px">Aún no hay recomendaciones para este cliente.</div>'}</div>`;
    cmMicBind($('#cmRT'),$('#cmRM'),$('#cmRH'));
    const get=id=>(c.recos||[]).find(r=>r.id===id);
    $('#cmRA').onclick=()=>{if(typeof mdRecog!=='undefined'&&mdRecog)mdRecog.stop();const t=val('cmRT');if(!t)return toast('Escribe o graba la recomendación primero','bad');
      c.recos=c.recos||[];c.recos.push({id:uid(),date:val('cmRD')||today(),text:t,status:'Por proponer',answer:''});c.upd=Date.now();save();toast('💡 Recomendación guardada');cmFicha(B)};
    $$('[data-rst]',F_).forEach(b=>b.onclick=()=>{const r=get(b.dataset.rst),i=CM_RST.findIndex(x=>x[0]===r.status);r.status=CM_RST[(i+1)%CM_RST.length][0];if(r.status==='Propuesta')r.sent=today();c.upd=Date.now();save();cmFicha(B)});
    $$('[data-rans]',F_).forEach(b=>b.onclick=()=>{const r=get(b.dataset.rans),v=prompt('¿Qué respondió el cliente?',r.answer||'');if(v===null)return;r.answer=v.trim();c.upd=Date.now();save();cmFicha(B)});
    $$('[data-red]',F_).forEach(b=>b.onclick=()=>{const r=get(b.dataset.red),v=prompt('Editar recomendación:',r.text);if(v===null||!v.trim())return;r.text=v.trim();c.upd=Date.now();save();cmFicha(B)});
    $$('[data-rdel]',F_).forEach(b=>b.onclick=()=>{if(!confirm('¿Borrar esta recomendación?'))return;c.recos=c.recos.filter(r=>r.id!==b.dataset.rdel);save();cmFicha(B)});
    if($('#cmRCp'))$('#cmRCp').onclick=async()=>{const txt=`Hola${c.contact?' '+c.contact.split(' ')[0]:''} 👋 Te comparto algunas recomendaciones para ${c.name}:\n\n`+pend.map((r,i)=>`${i+1}. ${r.text}`).join('\n\n')+`\n\n¿Qué te parecen? Quedo atenta 🙌`;
      try{await navigator.clipboard.writeText(txt)}catch(_){prompt('Copia este mensaje:',txt)}
      if(confirm('📋 Copiado. Pégalo en WhatsApp o en un correo.\n\n¿Las marco como "Propuesta"?')){pend.forEach(r=>{r.status='Propuesta';r.sent=today()});c.upd=Date.now();save();cmFicha(B)}};
  }else{
    const N=(c.notes||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));
    F_.innerHTML=`<div class="panel"><div class="cm-nn"><input type="date" id="cmND" value="${today()}"><textarea id="cmNT" rows="3" placeholder="Escribe o graba con 🎙️: reunión, lo que pidió el cliente, ideas para su cuenta…"></textarea><div class="cm-nb"><button class="btn sm cm-mic" id="cmNM" type="button">${ic('mic')} <span>Grabar</span></button><button class="btn sm primary" id="cmNA">Guardar nota</button></div></div>
      <div class="small muted cm-nhint" id="cmNH" hidden>🎙️ Te escucho… habla con calma. Toca <b>Detener</b> cuando termines, revisa el texto y pulsa <b>Guardar nota</b>.</div>
      ${N.map(n=>`<div class="cm-note"><small>${fmtLong(n.date)}</small><div>${esc(n.text).replace(/\n/g,'<br>')}</div><button class="link" data-nd="${n.id}">Borrar</button></div>`).join('')||'<div class="small muted" style="margin-top:10px">Aún no hay notas.</div>'}</div>`;
    const mic=$('#cmNM'),ta=$('#cmNT');
    mic.onclick=()=>{if(!VSR){toast('Toca el campo y usa el 🎤 del teclado para dictar');ta.focus();return}
      mdDictate(ta,mic);setTimeout(()=>{const on=mic.classList.contains('rec');$('span',mic).textContent=on?'Detener':'Grabar';$('#cmNH').hidden=!on},80)};
    new MutationObserver(()=>{const on=mic.classList.contains('rec');$('span',mic).textContent=on?'Detener':'Grabar';$('#cmNH').hidden=!on}).observe(mic,{attributes:true,attributeFilter:['class']});
    $('#cmNA').onclick=()=>{if(typeof mdRecog!=='undefined'&&mdRecog)mdRecog.stop();const t=val('cmNT');if(!t)return toast('Escribe o graba la nota primero','bad');c.notes=c.notes||[];c.notes.push({id:uid(),date:val('cmND')||today(),text:t});save();toast('📝 Nota guardada');cmFicha(B)};
    $$('[data-nd]',F_).forEach(b=>b.onclick=()=>{if(!confirm('¿Borrar esta nota?'))return;c.notes=c.notes.filter(n=>n.id!==b.dataset.nd);save();cmFicha(B)});
  }
}
function cmAutoPlan(c,mk,re){
  const pl=c.plan||{},want=[...Array(+pl.posts||0)].map(()=>'Post').concat([...Array(+pl.reels||0)].map(()=>'Reel'),[...Array(+pl.tiktoks||0)].map(()=>'Video TikTok'));
  const have=cmPostsOf(c.id,mk).filter(p=>!/historia/i.test(p.format||'')).length,need=want.slice(have);
  if(!need.length)return toast('Este mes ya tiene todas las publicaciones de su plan');
  const d0=parseISO(mk+'-01'),last=new Date(d0.getFullYear(),d0.getMonth()+1,0).getDate(),days=[];
  for(let i=1;i<=last;i++){const d=new Date(d0.getFullYear(),d0.getMonth(),i);if(d.getDay()!==0&&iso(d)>=today())days.push(iso(d))}
  if(!days.length)return toast('Ese mes ya pasó: elige el mes actual o uno futuro');
  if(!confirm(`Voy a crear ${need.length} publicaciones como "Idea", repartidas en ${cap(d0.toLocaleDateString('es-CO',{month:'long'}))} (de lunes a sábado, desde hoy). Después ajustas fechas y contenido. ¿Sigo?`))return;
  const nets=CM_NETS.filter(([k])=>(c.nets||{})[k]).map(([k])=>k),pil=(c.brand||{}).pillars||[];
  need.forEach((f,i)=>{const d=days[Math.min(days.length-1,Math.floor((i+0.5)*days.length/need.length))];
    CM().posts.push({id:uid(),client:c.id,date:d,time:'',nets:f==='Video TikTok'?['tt']:nets.filter(n=>n!=='tt').length?nets.filter(n=>n!=='tt'):nets,format:f,status:'Idea',title:'',pillar:pil.length?pil[i%pil.length]:'',copy:'',hashtags:(c.brand||{}).hashtags||'',link:'',who:c.designer||'',created:Date.now()})});
  save();toast(`✨ Creé ${need.length} publicaciones para ${c.name}`);re();
}

function cmPrioPick(id,re){const c=cmClient(id);
  openModal('Prioridad · '+c.name,`<div class="cm-prpick">${CM_PRIO.map(([k,e,l,d])=>`<button class="cm-pro p-${k} ${cmPrio(c)[0]===k?'on':''}" data-pk="${k}"><span>${e}</span><div><b>${l}</b><small>${d}</small></div></button>`).join('')}</div>`,()=>{
    $$('[data-pk]').forEach(b=>b.onclick=()=>{c.prio=b.dataset.pk;c.upd=Date.now();save();closeModal(true);toast(`${cmPrio(c)[1]} ${c.name}: prioridad ${cmPrio(c)[2].toLowerCase()}`);re()})})}

/* ---------- formularios ---------- */
function cmEditClient(id,focus){
  const isNew=!id,c=isNew?{name:'',color:CM_COLORS[CM().clients.length%CM_COLORS.length],nets:{},plan:{},brand:{},active:true}:cmClient(id),n=c.nets||{},p=c.plan||{},b=c.brand||{};
  openModal(isNew?'Nuevo cliente':c.name,`
    <div class="grid2"><label class="field">Nombre del cliente<input type="text" id="kN" value="${esc(c.name)}"></label><label class="field">Color<input type="color" id="kCo" value="${c.color}" style="width:100%"></label></div>
    <label class="field">¿De qué se trata la marca?<textarea id="kDs" rows="3" placeholder="Ej: Cafetería de especialidad en Laureles. Venden café de origen, postres caseros y brunch. Su público: jóvenes profesionales que trabajan desde cafés.">${esc(c.desc||'')}</textarea></label>
    <label class="field">🌐 Página web<input type="text" inputmode="url" id="kW" value="${esc(c.web||'')}" placeholder="Ej: www.cafearoma.com"></label>
    <div class="field">Prioridad<div class="cm-prsel">${CM_PRIO.map(([k,e,l,d])=>`<label class="cm-pro p-${k}"><input type="radio" name="kPr" value="${k}" ${cmPrio(c)[0]===k?'checked':''}><span>${e}</span><div><b>${l}</b><small>${d}</small></div></label>`).join('')}</div></div>
    <div class="subhead" style="margin-top:4px">Redes que manejas</div>
    <div class="grid3">${CM_NETS.map(([k,l])=>`<label class="field">${l}<input type="text" id="kn_${k}" value="${esc(n[k]||'')}" placeholder="@usuario"></label>`).join('')}</div>
    <div class="subhead">Plan del mes</div>
    <div class="grid3 cm-pl">${[['posts','Posts y carruseles'],['reels','Reels'],['tiktoks','TikToks'],['stories','Historias']].map(([k,l])=>`<label class="field">${l}<input type="number" min="0" inputmode="numeric" id="kp_${k}" value="${esc(p[k]||'')}"></label>`).join('')}</div>
    <div class="subhead">Contacto</div>
    <div class="grid2"><label class="field">Persona de contacto<input type="text" id="kC" value="${esc(c.contact||'')}"></label><label class="field">WhatsApp<input type="text" inputmode="tel" id="kP" value="${esc(c.phone||'')}"></label>
      <label class="field">Correo<input type="text" inputmode="email" id="kE" value="${esc(c.email||'')}"></label><label class="field">Cliente desde<input type="date" id="kS" value="${esc(c.start||'')}"></label>
      <label class="field">Quién diseña<input type="text" id="kD" value="${esc(c.designer||'')}" list="cmTeam" placeholder="Ej: Laura / Yo"></label><label class="field">Dónde están los accesos<input type="text" id="kA" value="${esc(c.access||'')}" placeholder="Ej: gestor de contraseñas"></label></div>
    <datalist id="cmTeam">${CM().team.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    <div class="subhead" id="kBr">Su marca</div>
    <label class="field">Tono de voz<input type="text" id="kT" value="${esc(b.tone||'')}" placeholder="Ej: cercano, alegre, sin tecnicismos"></label>
    <div class="field">Colores <span class="small muted">· uno por línea, con su código RGB y CMYK. Si eliges el color o escribes el RGB, calculo un CMYK aproximado; si tienes el CMYK oficial del manual de marca, escríbelo encima.</span>
      <div id="kPal" class="cm-palf">${(b.palette||[]).map(cmPalRow).join('')}</div>
      <button type="button" class="btn sm" id="kPalAdd" style="margin-top:6px">＋ Agregar color</button></div>
    <label class="field">Tipografías<input type="text" id="kCl" value="${esc(cmFonts(b))}" placeholder="Ej: Recoleta para títulos, Poppins para textos"></label>
    <label class="field">Pilares de contenido (separados por coma)<input type="text" id="kPi" value="${esc((b.pillars||[]).join(', '))}" placeholder="Educativo, Producto, Testimonios"></label>
    <label class="field">Hashtags de siempre<input type="text" id="kH" value="${esc(b.hashtags||'')}"></label>
    <label class="field">Evitar<input type="text" id="kV" value="${esc(b.avoid||'')}" placeholder="Palabras, temas o estilos que no quiere"></label>
    <label class="field">Enlaces (uno por línea: Drive, Canva, manual de marca)<textarea id="kL" rows="2">${esc(b.links||'')}</textarea></label>
    ${isNew?'':`<label class="check-line"><input type="checkbox" id="kOff" ${c.active===false?'checked':''}> Cliente en pausa (no aparece en el tablero)</label>`}
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="kDel">Eliminar</button>'}</div><button class="btn" id="kX">Cancelar</button><button class="btn primary" id="kOk">Guardar</button></div>`,()=>{
    cmBindPal($('#modalBody'));
    if(focus==='desc')setTimeout(()=>$('#kDs').focus(),60);
    if(focus==='marca')setTimeout(()=>{const e=$('#kBr');e&&e.scrollIntoView({block:'start'});$('#kT').focus()},60);
    $('#kX').onclick=()=>closeModal();
    if($('#kDel'))$('#kDel').onclick=()=>{const n=CM().posts.filter(x=>x.client===c.id).length;
      if(!confirm(`¿Eliminar a ${c.name}${n?` y sus ${n} publicaciones`:''}? Si solo dejó de ser tu cliente por ahora, mejor márcalo "en pausa" y conservas su historial.`))return;
      CM().clients=CM().clients.filter(x=>x.id!==c.id);CM().posts=CM().posts.filter(x=>x.client!==c.id);ui.cmClient=null;save();closeModal(true);RENDER.clientes()};
    $('#kOk').onclick=()=>{const name=val('kN');if(!name)return toast('Escribe el nombre del cliente','bad');
      const o=isNew?{id:uid(),created:Date.now(),notes:[]}:c;
      Object.assign(o,{name,desc:$('#kDs').value.trim(),web:val('kW').replace(/\/+$/,''),color:$('#kCo').value,contact:val('kC'),phone:val('kP'),email:val('kE'),start:val('kS'),designer:val('kD'),access:val('kA'),
        nets:Object.fromEntries(CM_NETS.map(([k])=>[k,val('kn_'+k).replace(/^https?:\/\/(www\.)?(instagram|facebook|tiktok)\.com\//,'').replace(/\/$/,'')]).filter(x=>x[1])),
        plan:Object.fromEntries(['posts','reels','tiktoks','stories'].map(k=>[k,+val('kp_'+k)||0]).filter(x=>x[1])),
        brand:{tone:val('kT'),fonts:val('kCl'),palette:cmReadPal(),pillars:val('kPi').split(',').map(s=>s.trim()).filter(Boolean),hashtags:val('kH'),avoid:val('kV'),links:$('#kL').value.trim()},
        prio:($('[name=kPr]:checked')||{}).value||'media',active:!($('#kOff')&&$('#kOff').checked),upd:Date.now()});
      if(o.designer&&!CM().team.includes(o.designer))CM().team.push(o.designer);
      if(isNew){CM().clients.push(o);ui.cmClient=o.id;ui.cmFt='contenido'}save();closeModal(true);RENDER.clientes();toast(isNew?'✅ Cliente creado':'Guardado')};
  },true);
}
function cmEditPost(id,pre={}){
  const C=CM().clients.filter(c=>c.active!==false||c.id===pre.client).sort(cmAZ);
  if(!C.length)return toast('Primero crea un cliente','bad');
  const isNew=!id,p=isNew?{client:pre.client||(C.length===1?C[0].id:''),date:pre.date||today(),time:'',nets:[],format:'Post',status:'Idea',title:'',pillar:'',copy:'',hashtags:'',link:'',who:'',feedback:''}:CM().posts.find(x=>x.id===id);
  if(!p)return;let nets=(p.nets||[]).slice();
  if(isNew&&p.client){const c=cmClient(p.client);nets=CM_NETS.filter(([k])=>(c.nets||{})[k]).map(([k])=>k);p.hashtags=(c.brand||{}).hashtags||'';p.who=c.designer||''}
  const pil=cl=>((cmClient(cl).brand||{}).pillars||[]);
  openModal(isNew?'Nueva publicación':'Publicación · '+cmClient(p.client).name,`
    <div class="grid2"><label class="field">Cliente<select id="qC"><option value="">Elige…</option>${opts(C.map(c=>[c.id,c.name]),p.client)}</select></label><label class="field">Estado<select id="qS">${opts(CM_ST.map(s=>s[0]),p.status)}</select></label>
      <label class="field">Fecha<input type="date" id="qD" value="${esc(p.date||'')}"></label><label class="field">Hora<input type="time" id="qT" value="${esc(p.time||'')}"></label>
      <label class="field">Formato<select id="qF">${opts(CM_FMT,p.format)}</select></label><label class="field">Pilar<input type="text" id="qPi" value="${esc(p.pillar||'')}" list="qPil"></label></div>
    <datalist id="qPil">${pil(p.client).map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    <div class="field">Redes<div class="md-chips" style="margin-top:6px">${cmNetChips(nets,'data-qn')}</div></div>
    <label class="field">Tema o idea<input type="text" id="qTi" value="${esc(p.title||'')}" placeholder="Ej: Reel lanzamiento de temporada"></label>
    <label class="field">Copy<textarea id="qCo" rows="4">${esc(p.copy||'')}</textarea></label>
    <label class="field">Hashtags<input type="text" id="qH" value="${esc(p.hashtags||'')}"></label>
    <div class="grid2"><label class="field">Enlace del diseño (Drive, Canva…)<input type="text" id="qL" value="${esc(p.link||'')}"></label><label class="field">Quién lo diseña<input type="text" id="qW" value="${esc(p.who||'')}" list="cmTeam2"></label></div>
    <datalist id="cmTeam2">${CM().team.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
    <label class="field" id="qFbW" style="${p.status==='Ajustes'||p.feedback?'':'display:none'}">Cambios que pidió el cliente<textarea id="qFb" rows="2">${esc(p.feedback||'')}</textarea></label>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="qDel">Eliminar</button> <button class="btn" id="qDup">Duplicar</button>'}</div><button class="btn" id="qX">Cancelar</button><button class="btn primary" id="qOk">Guardar</button></div>`,()=>{
    $$('[data-qn]').forEach(b=>b.onclick=()=>{const k=b.dataset.qn,i=nets.indexOf(k);if(i>=0)nets.splice(i,1);else nets.push(k);b.classList.toggle('on',i<0)});
    $('#qS').onchange=()=>{$('#qFbW').style.display=$('#qS').value==='Ajustes'?'':'none'};
    $('#qC').onchange=()=>{const c=cmClient($('#qC').value);$('#qPil').innerHTML=pil(c.id).map(x=>`<option value="${esc(x)}">`).join('');
      if(isNew){nets=CM_NETS.filter(([k])=>(c.nets||{})[k]).map(([k])=>k);$$('[data-qn]').forEach(b=>b.classList.toggle('on',nets.includes(b.dataset.qn)));if(!val('qH'))$('#qH').value=(c.brand||{}).hashtags||'';if(!val('qW'))$('#qW').value=c.designer||''}};
    $('#qX').onclick=()=>closeModal();
    if($('#qDel'))$('#qDel').onclick=()=>{if(!confirm('¿Eliminar esta publicación?'))return;CM().posts=CM().posts.filter(x=>x.id!==p.id);save();closeModal(true);RENDER.clientes()};
    if($('#qDup'))$('#qDup').onclick=()=>{const d={...p,id:uid(),status:'Idea',created:Date.now(),feedback:'',sentAt:null,okAt:null,pubAt:null};CM().posts.push(d);save();closeModal(true);RENDER.clientes();cmEditPost(d.id)};
    $('#qOk').onclick=()=>{const cl=$('#qC').value;if(!cl)return toast('Elige el cliente','bad');
      const o=isNew?{id:uid(),created:Date.now()}:p,st=$('#qS').value;
      Object.assign(o,{client:cl,date:val('qD'),time:val('qT'),format:$('#qF').value,pillar:val('qPi'),nets:nets.slice(),title:val('qTi'),copy:$('#qCo').value.trim(),hashtags:val('qH'),link:val('qL'),who:val('qW'),feedback:$('#qFb').value.trim()});
      if(o.status!==st||isNew){o.status=o.status||'Idea';cmSetStatus(o,st)}o.upd=Date.now();
      if(o.who&&!CM().team.includes(o.who))CM().team.push(o.who);
      if(isNew)CM().posts.push(o);save();closeModal(true);RENDER.clientes();toast('Guardado')};
  },true);
}

/* ---------- Excel ---------- */
let xlsxP=null;
function loadXLSX(){if(window.XLSX)return Promise.resolve(window.XLSX);if(xlsxP)return xlsxP;
  const b=(document.getElementById('xlsx-lib')||{}).textContent||'';
  xlsxP=new Promise((res,rej)=>{if(!b.trim()){xlsxP=null;return rej(new Error('sin lector'))}
    const bin=atob(b.trim()),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    const s=document.createElement('script');s.src=URL.createObjectURL(new Blob([u],{type:'text/javascript'}));s.onload=()=>window.XLSX?res(window.XLSX):(xlsxP=null,rej(new Error('lector')));s.onerror=()=>{xlsxP=null;rej(new Error('lector'))};document.head.appendChild(s)});
  return xlsxP}
const CM_COLS=['Cliente','Fecha','Hora','Redes','Formato','Estado','Pilar','Tema','Copy','Hashtags','Enlace diseño','Diseña','Comentarios','ID'];
const CM_CCOLS=['Cliente','Descripción','Página web','Prioridad','Instagram','Facebook','TikTok','Posts al mes','Reels al mes','TikToks al mes','Historias al mes','Contacto','WhatsApp','Correo','Diseña','Tono de voz','Colores','Tipografías','Hashtags','Pilares','En pausa'];
function cmExcelMenu(){
  const C=CM().clients.slice().sort(cmAZ),mk=cmMonth();
  openModal('Excel',`
    <div class="subhead" style="margin-top:0">⬇️ Descargar a Excel</div>
    <div class="grid2"><label class="field">Cliente<select id="xC"><option value="">Todos los clientes</option>${opts(C.map(c=>[c.id,c.name]),ui.cmClient||'')}</select></label>
      <label class="field">Periodo<select id="xP"><option value="mes">Mes de ${cap(parseISO(mk+'-01').toLocaleDateString('es-CO',{month:'long'}))}</option><option value="prox">Próximos 30 días</option><option value="todo">Todo</option></select></label></div>
    <p class="small muted" style="margin:0 0 10px">Un archivo con la parrilla (fecha, redes, formato, estado, copy, enlace del diseño…) y la lista de clientes. Sirve para compartirlo con quien diseña o con el cliente.</p>
    <button class="btn primary" id="xDl">${ic('download')} Descargar Excel</button>
    <div class="subhead">⬆️ Importar desde Excel</div>
    <p class="small muted" style="margin:0 0 10px">Sube un Excel con una hoja <b>Contenido</b> y/o una hoja <b>Clientes</b>, con las mismas columnas del archivo que descargas. Si una fila trae <b>ID</b>, actualizo esa publicación; si no, la creo. Los clientes que no existan se crean solos. Antes de guardar te muestro qué va a cambiar.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="xIm">${ic('upload')} Elegir archivo</button><button class="btn" id="xTp">Descargar plantilla vacía</button></div>
    <p class="small muted" style="margin:12px 0 0">El Excel se lee y se crea solo en tu dispositivo. Edítalo donde quieras (Excel, Numbers o Google Sheets) y vuelve a importarlo: así puedes trabajar la parrilla en la hoja de cálculo y traer los cambios a DanniOS.</p>`,()=>{
    $('#xDl').onclick=()=>cmExport(val('xC'),$('#xP').value);
    $('#xIm').onclick=()=>{closeModal();cmImportPick()};
    $('#xTp').onclick=()=>cmExport(null,'plantilla');
  });
}
async function cmExport(cid,per){
  let X;try{X=await loadXLSX()}catch(e){return toast('No pude abrir el lector de Excel','bad')}
  const t=today(),mk=cmMonth();let P=CM().posts.filter(p=>!cid||p.client===cid);
  if(per==='mes')P=P.filter(p=>(p.date||'').startsWith(mk));else if(per==='prox')P=P.filter(p=>p.date>=t&&p.date<=addDays(t,30));else if(per==='plantilla')P=[];
  P.sort((a,b)=>(cmClient(a.client).name+a.date+(a.time||'')).localeCompare(cmClient(b.client).name+b.date+(b.time||'')));
  const rows=P.map(p=>[cmClient(p.client).name,p.date?parseISO(p.date):'',p.time||'',(p.nets||[]).map(n=>(CM_NETS.find(x=>x[0]===n)||[])[1]).join(', '),p.format||'',p.status||'',p.pillar||'',p.title||'',p.copy||'',p.hashtags||'',p.link||'',p.who||'',p.feedback||'',p.id]);
  const ws=X.utils.aoa_to_sheet([CM_COLS,...rows],{cellDates:true,dateNF:'yyyy-mm-dd'});
  ws['!cols']=[18,12,8,22,12,13,14,30,50,30,30,14,30,16].map(w=>({wch:w}));ws['!autofilter']={ref:X.utils.encode_range({s:{c:0,r:0},e:{c:CM_COLS.length-1,r:Math.max(1,rows.length)}})};
  const CL=(per==='plantilla'?[]:CM().clients.filter(c=>!cid||c.id===cid)).map(c=>{const n=c.nets||{},p=c.plan||{},b=c.brand||{};return [c.name,c.desc||'',c.web||'',cmPrio(c)[2],n.ig||'',n.fb||'',n.tt||'',p.posts||'',p.reels||'',p.tiktoks||'',p.stories||'',c.contact||'',c.phone||'',c.email||'',c.designer||'',b.tone||'',(b.palette||[]).map(cmPalTxt).join('\n'),cmFonts(b),b.hashtags||'',(b.pillars||[]).join(', '),c.active===false?'Sí':'']});
  const ws2=X.utils.aoa_to_sheet([CM_CCOLS,...CL]);ws2['!cols']=CM_CCOLS.map((h,i)=>({wch:i===0?20:i>11?24:14}));
  const ws3=X.utils.aoa_to_sheet([['Opciones válidas'],['Estado: '+CM_ST.map(s=>s[0]).join(' · ')],['Formato: '+CM_FMT.join(' · ')],['Redes: Instagram, Facebook, TikTok (separadas por coma)'],['Fecha: AAAA-MM-DD · Hora: HH:MM (24 h)'],['ID: déjalo como está para actualizar; vacío para crear una nueva']]);ws3['!cols']=[{wch:90}];
  const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,'Contenido');X.utils.book_append_sheet(wb,ws2,'Clientes');X.utils.book_append_sheet(wb,ws3,'Ayuda');
  const nm=per==='plantilla'?'Plantilla Go-To.xlsx':`Go-To ${cid?cmClient(cid).name+' ':''}${per==='mes'?mk:per==='prox'?'próximos 30 días':'todo'}.xlsx`;
  X.writeFile(wb,nm.replace(/[\\/:*?"<>|]/g,''));toast('⬇️ Excel descargado');
}
function cmImportPick(){const i=document.createElement('input');i.type='file';i.accept='.xlsx,.xls,.csv,.numbers';i.onchange=()=>i.files[0]&&cmImport(i.files[0]);i.click()}
const cmKey=s=>mdNorm(s).replace(/[^a-z0-9]/g,'');
function cmCellDate(v){if(v instanceof Date&&!isNaN(v))return iso(new Date(v.getFullYear(),v.getMonth(),v.getDate()+(v.getHours()>=12?1:0)));
  const s=String(v||'').trim();if(!s)return '';let m;
  if((m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)))return `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;
  if((m=s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/))){const y=m[3].length===2?'20'+m[3]:m[3];return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}
  return ''}
function cmCellTime(v){if(v instanceof Date&&!isNaN(v))return String(v.getHours()).padStart(2,'0')+':'+String(v.getMinutes()).padStart(2,'0');
  if(typeof v==='number'&&v<1){const m=Math.round(v*1440);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
  const s=mdNorm(String(v||'')).trim(),m=s.match(/^(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?\s?m\.?|p\.?\s?m\.?)?/);if(!m||!s)return '';let h=+m[1];const pm=m[3]&&m[3].startsWith('p');if(pm&&h<12)h+=12;if(m[3]&&!pm&&h===12)h=0;return h<24?String(h).padStart(2,'0')+':'+(m[2]||'00'):''}
async function cmImport(file){
  let X;try{X=await loadXLSX()}catch(e){return toast('No pude abrir el lector de Excel','bad')}
  let wb;try{wb=X.read(await file.arrayBuffer(),{cellDates:true})}catch(e){return toast('No pude leer ese archivo. Guárdalo como .xlsx e inténtalo de nuevo','bad')}
  const sheetBy=re=>wb.SheetNames.find(n=>re.test(mdNorm(n))),rowsOf=n=>n?X.utils.sheet_to_json(wb.Sheets[n],{defval:'',raw:true}):[];
  const map=r=>{const o={};Object.entries(r).forEach(([k,v])=>o[cmKey(k)]=v);return o};
  let cs=sheetBy(/client/),ps=sheetBy(/contenido|parrilla|publicac|calendario|posts/);
  if(!ps&&!cs){const first=rowsOf(wb.SheetNames[0]).map(map);if(first.length&&('fecha' in first[0]||'formato' in first[0]))ps=wb.SheetNames[0];else if(first.length&&'cliente' in first[0])cs=wb.SheetNames[0]}
  const CR=rowsOf(cs).map(map).filter(r=>String(r.cliente||'').trim()),PR=rowsOf(ps).map(map).filter(r=>String(r.cliente||'').trim()&&(r.fecha||r.tema||r.copy||r.formato));
  if(!CR.length&&!PR.length)return toast('No encontré filas con la columna "Cliente". Usa la plantilla de DanniOS','bad');
  const byName={};CM().clients.forEach(c=>byName[cmKey(c.name)]=c);
  const newC=[...new Set([...CR,...PR].map(r=>String(r.cliente).trim()).filter(n=>!byName[cmKey(n)]))];
  const fmtOf=v=>{const k=cmKey(v);return CM_FMT.find(f=>cmKey(f)===k)||(/reel/.test(k)?'Reel':/carru/.test(k)?'Carrusel':/histor|stor/.test(k)?'Historia':/tiktok|video/.test(k)?'Video TikTok':/live|vivo/.test(k)?'Live':'Post')};
  const stOf=v=>{const k=cmKey(v);return (CM_ST.find(s=>cmKey(s[0])===k)||[])[0]||(/aprobad/.test(k)?'Aprobado':/aprob|revis/.test(k)?'Para aprobar':/ajust|cambi/.test(k)?'Ajustes':/dise/.test(k)?'En diseño':/program/.test(k)?'Programado':/public/.test(k)?'Publicado':'Idea')};
  const netsOf=v=>{const k=mdNorm(v);return CM_NETS.filter(([c,l,s])=>k.includes(mdNorm(l))||new RegExp('\\b'+s.toLowerCase()+'\\b').test(k)).map(x=>x[0])};
  let upd=0,add=0;const ops=PR.map(r=>{const id=String(r.id||'').trim(),ex=id&&CM().posts.find(p=>p.id===id);ex?upd++:add++;return {r,ex}});
  openModal('Importar desde Excel',`<p>Encontré en <b>${esc(file.name)}</b>:</p><ul class="cm-imp">
      ${CR.length?`<li>👥 <b>${CR.length}</b> cliente${CR.length>1?'s':''} en la hoja ${esc(cs)}</li>`:''}
      ${newC.length?`<li>🆕 Se crean <b>${newC.length}</b> cliente${newC.length>1?'s':''} nuevo${newC.length>1?'s':''}: ${newC.slice(0,8).map(esc).join(', ')}${newC.length>8?'…':''}</li>`:''}
      ${add?`<li>➕ <b>${add}</b> publicaciones nuevas</li>`:''}${upd?`<li>✏️ <b>${upd}</b> publicaciones actualizadas (las que tienen ID)</li>`:''}</ul>
    <p class="small muted">No se borra nada: lo que no esté en el Excel queda como está en DanniOS.</p>
    <div class="modal-foot"><button class="btn" id="iX">Cancelar</button><button class="btn primary" id="iOk">Importar</button></div>`,()=>{
    $('#iX').onclick=()=>closeModal();
    $('#iOk').onclick=()=>{
      const getC=name=>{const k=cmKey(name);if(byName[k])return byName[k];const c={id:uid(),created:Date.now(),name:String(name).trim(),color:CM_COLORS[CM().clients.length%CM_COLORS.length],nets:{},plan:{},brand:{},notes:[],active:true};CM().clients.push(c);byName[k]=c;return c};
      CR.forEach(r=>{const c=getC(r.cliente),s=v=>String(v||'').trim(),nn=v=>+String(v||'').replace(/\D/g,'')||0;
        c.nets=c.nets||{};[['instagram','ig'],['facebook','fb'],['tiktok','tt']].forEach(([k,n])=>{if(s(r[k]))c.nets[n]=s(r[k])});
        c.plan=c.plan||{};[['postsalmes','posts'],['reelsalmes','reels'],['tiktoksalmes','tiktoks'],['historiasalmes','stories']].forEach(([k,n])=>{if(s(r[k]))c.plan[n]=nn(r[k])});
        if(s(r.contacto))c.contact=s(r.contacto);if(s(r.whatsapp))c.phone=s(r.whatsapp);if(s(r.correo))c.email=s(r.correo);if(s(r.disena))c.designer=s(r.disena);
        c.brand=c.brand||{};if(s(r.tonodevoz))c.brand.tone=s(r.tonodevoz);if(s(r.colores)){const P=cmPalParse(r.colores);if(P.length)c.brand.palette=P}if(s(r.tipografias))c.brand.fonts=s(r.tipografias);if(s(r.hashtags))c.brand.hashtags=s(r.hashtags);if(s(r.pilares))c.brand.pillars=s(r.pilares).split(',').map(x=>x.trim()).filter(Boolean);
        if(s(r.descripcion))c.desc=s(r.descripcion);if(s(r.paginaweb||r.web||r.sitioweb))c.web=s(r.paginaweb||r.web||r.sitioweb);
        if(s(r.prioridad)){const k=mdNorm(r.prioridad);c.prio=/alt|urg|1|roj/.test(k)?'alta':/baj|3|verd/.test(k)?'baja':'media'}
        if('enpausa' in r)c.active=!/^(si|sí|x|1|true)$/i.test(s(r.enpausa));c.upd=Date.now()});
      ops.forEach(({r,ex})=>{const c=getC(r.cliente),s=v=>String(v||'').trim(),o=ex||{id:uid(),created:Date.now(),status:'Idea'};
        Object.assign(o,{client:c.id,date:cmCellDate(r.fecha)||o.date||'',time:cmCellTime(r.hora)||(ex?o.time:''),nets:s(r.redes)?netsOf(r.redes):(o.nets||CM_NETS.filter(([k])=>(c.nets||{})[k]).map(([k])=>k)),
          format:s(r.formato)?fmtOf(r.formato):(o.format||'Post'),pillar:s(r.pilar)||o.pillar||'',title:s(r.tema)||o.title||'',copy:s(r.copy)||o.copy||'',hashtags:s(r.hashtags)||o.hashtags||'',link:s(r.enlacediseno)||o.link||'',who:s(r.disena)||o.who||'',feedback:s(r.comentarios)||o.feedback||'',upd:Date.now()});
        if(s(r.estado))cmSetStatus(o,stOf(r.estado));if(!ex)CM().posts.push(o)});
      save();closeModal(true);ui.cmClient=null;ui.cmTab='tablero';RENDER.clientes();toast(`✅ Importado: ${add+upd} publicaciones${newC.length?` · ${newC.length} clientes nuevos`:''}`)};
  });
}

/* ---------- vínculo con Pendientes / Calendario / Google Calendar ---------- */
if(typeof LINK_SRC==='object'){
  LINK_SRC.cm={l:'Clientes Go-To',e:'📱',tab:'clientes',area:'goto',list:()=>CM().posts.filter(p=>p.date&&p.status!=='Idea'),
    text:p=>`${cmClient(p.client).name}: ${p.format||'Publicación'}${cmNetsTxt(p)?' · '+cmNetsTxt(p):''}`,info:p=>`${p.status}${p.title?' · '+p.title:''}`,
    done:p=>cmDone(p),setDone:(p,v)=>{cmSetStatus(p,v?(p.status==='Programado'?'Programado':'Publicado'):'Aprobado')},
    open:p=>{setTab('clientes');setTimeout(()=>cmEditPost(p.id),60)}};
  if(typeof LINK_PF==='object')LINK_PF.cm='goto';
}
