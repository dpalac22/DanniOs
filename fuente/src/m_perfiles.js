/* =========================================================
   PERFILES: Personal · Wë Wellnëss · Danni Padu · Go-To  (+ la vista "Todo")
   Nada se borra: cada cosa solo recibe una etiqueta de perfil.
   ========================================================= */
const PROFILES_DEF=[
  {id:'personal',name:'Personal',emoji:'💗',color:'#ec4899'},
  {id:'we',name:'Wë Wellnëss',emoji:'🌿',color:'#3fa37a'},
  {id:'danni',name:'Danni Padu',emoji:'✨',color:'#8b6cf0'},
  {id:'goto',name:'Go-To',emoji:'🚀',color:'#f97316'},
];
const ALLPF={id:'all',name:'Todo',emoji:'🌈',color:'#a78bfa'};
const PROFILES=()=>{if(!Array.isArray(state.profiles)||!state.profiles.length)state.profiles=PROFILES_DEF.map(p=>({...p}));return state.profiles};
const pfOf=id=>id==='all'?ALLPF:(PROFILES().find(p=>p.id===id)||PROFILES()[0]);
let PFO=null; // perfil temporal (Inicio y Mi semana lo usan para filtrar sin cambiar el perfil activo)
const curPf=()=>PFO||ui.pf||'all';
const pfMatch=list=>{const c=curPf();if(c==='all')return true;return (Array.isArray(list)?list:[list]).includes(c)};
function withPf(p,fn){const o=PFO;PFO=p;try{return fn()}finally{PFO=o}}
/* secciones que pertenecen a un perfil (las demás son comunes: Inicio, Pendientes, Calendario, Mi semana, Ajustes) */
const SEC_PF={
  salud:['personal'],ninas:['personal'],mercado:['personal'],
  pacientes:['we'],empresas:['we'],banco:['we'],fechas:['we'],
  ugc:['danni'],
  clientes:['goto'],
  contenido:['danni','we','goto'],instagram:['danni','we','goto'],
  finanzas:['personal','we','danni','goto'],
};
const secIn=(k,p)=>!SEC_PF[k]||p==='all'||SEC_PF[k].includes(p);
const pfSections=p=>Object.keys(SEC_PF).filter(k=>SEC_PF[k].includes(p));
/* áreas de pendientes → perfil(es) */
const AREA_PF_DEF={goto:['goto'],wewellness:['we'],redes:['danni','we'],personal:['personal'],casa:['personal'],ninas:['personal']};
const areaPfs=a=>a&&a.id?(Array.isArray(a.pfs)&&a.pfs.length?a.pfs:(AREA_PF_DEF[a.id]||['personal'])):['personal'];
const LINK_PF={salud_cita:'personal',salud_examen:'personal',ninas:'personal',evento:'personal',empresa:'we',ugc:'danni'};
function taskPfs(x){
  if(x.pf)return[x.pf];
  if(x.lk){if(LINK_PF[x.lk.s])return[LINK_PF[x.lk.s]];if(x.lk.s==='pagos'){const d=(F().debts||[]).find(y=>y.id===x.lk.id);return[d&&d.pf||'personal']}}
  return x.area?areaPfs(areaOf(x.area)):['personal'];
}
const taskIn=x=>pfMatch(taskPfs(x));
const areasIn=()=>{const c=curPf();return c==='all'?AREAS():AREAS().filter(a=>areaPfs(a).includes(c))};
const notePfs=n=>n.pf?[n.pf]:(n.area?areaPfs(areaOf(n.area)):['personal']);
const postPf=p=>p.pf||'danni';
const txPf=t=>t.pf||'personal';
const debtPf=d=>d.pf||'personal';
const igPf=a=>a.pf||(/wewell/i.test(a.username||'')?'we':/goto|go_to|go\.to/i.test(a.username||'')?'goto':'danni');
/* perfil para algo nuevo: el activo, o Personal si estás en "Todo" */
const newPf=(fallback='personal')=>{const c=curPf();return c==='all'?fallback:c};
/* presupuestos: cada perfil tiene los suyos (Personal conserva los que ya tenías) */
function BUD(p){p=p||curPf();if(p==='all'||p==='personal')return F().budgets;F().pfBudgets=F().pfBudgets||{};return F().pfBudgets[p]=F().pfBudgets[p]||{}}
const pfChip=(id,small)=>{const p=pfOf(id);return `<span class="pfchip ${small?'sm':''}" style="--pc:${p.color}" title="Perfil ${esc(p.name)}">${p.emoji}${small?'':' '+esc(p.name)}</span>`};
const pfChips=list=>list.map(id=>pfChip(id,true)).join('');
const pfSelectHTML=(id,val,label='Perfil')=>`<label class="field">${label}<select id="${id}">${PROFILES().map(p=>`<option value="${p.id}" ${p.id===val?'selected':''}>${p.emoji} ${esc(p.name)}</option>`).join('')}</select></label>`;

function setPf(p){
  ui.pf=p;
  if(p!=='all'&&!secIn(ui.tab,p))ui.tab='inicio';
  if(p==='all'&&SEC_PF[ui.tab])ui.tab='inicio';
  saveUI();setTab(ui.tab);
}
function pfSwitchHTML(){
  const c=ui.pf||'all';
  return `<div class="pfswitch">${[ALLPF,...PROFILES()].map(p=>`<button class="pfbtn ${c===p.id?'on':''}" data-pf="${p.id}" style="--pc:${p.color}" title="${esc(p.name)}"><span class="e">${p.emoji}</span><span class="n">${esc(p.name)}</span></button>`).join('')}<div class="pfcur" style="--pc:${pfOf(c).color}">${c==='all'?'Viendo todos tus perfiles':'Perfil: <b>'+esc(pfOf(c).name)+'</b>'}</div></div>`;
}
function applyPfTheme(){const p=pfOf(ui.pf||'all');document.documentElement.style.setProperty('--pf',p.color)}

/* ---------- migración única: reparte lo que ya existe (sin borrar nada) ---------- */
async function pfBackupBefore(){
  try{const raw=localStorage.getItem(KEY);if(!raw)return;
    await fput('respaldo_antes_de_perfiles',{name:'respaldo_antes_de_perfiles.json',type:'application/json',size:raw.length,blob:new Blob([raw],{type:'application/json'}),date:new Date().toISOString()})}catch(e){}
}
function pfMigrate(){
  if(state.meta.pfV>=1)return false;
  pfBackupBefore();
  PROFILES();
  // áreas: cada una queda asignada a su perfil
  AREAS().forEach(a=>{if(!Array.isArray(a.pfs)||!a.pfs.length)a.pfs=(AREA_PF_DEF[a.id]||['personal']).slice()});
  // las actividades de Empresas ahora pertenecen a Wë Wellnëss
  try{const C=LINKCFG();if(C.empresa&&!C.empresa.area&&AREAS().some(a=>a.id==='wewellness'))C.empresa.area='wewellness'}catch(e){}
  T().items.forEach(x=>{if(x.lk&&x.lk.s==='empresa'&&!x.area&&AREAS().some(a=>a.id==='wewellness'))x.area='wewellness'});
  // tareas sin área → Personal (se marca explícitamente para que se vean en su perfil)
  T().items.forEach(x=>{if(!x.area&&!x.lk&&!x.pf)x.pf='personal'});
  // Instagram: cada cuenta a su perfil
  (state.instagram.accounts||[]).forEach(a=>{if(!a.pf)a.pf=igPf(a)});
  if(!ui.pf)ui.pf='all';
  state.meta.pfV=1;state.meta.pfDate=today();save();saveUI();
  return true;
}

/* ---------- ajustes de los perfiles ---------- */
function editProfiles(){
  const L=PROFILES().map(p=>({...p}));
  openModal('Tus perfiles',`<p class="small muted" style="margin-top:0">Cambia el nombre, el emoji o el color de cada perfil. Lo que hay dentro de cada uno no cambia.</p>
    ${L.map((p,i)=>`<div class="rowline"><input type="text" data-pe="${i}" value="${esc(p.emoji)}" style="width:52px;text-align:center;flex:none;min-width:0"><input type="text" data-pn="${i}" value="${esc(p.name)}"><input type="color" data-pc="${i}" value="${p.color}" style="width:44px;flex:none;padding:2px"></div>`).join('')}
    <div class="modal-foot"><button class="btn ghost" id="pfReset">Restablecer</button><span class="spacer"></span><button class="btn" id="pfX">Cancelar</button><button class="btn primary" id="pfOk">Guardar</button></div>`,()=>{
    $$('[data-pe]').forEach(e=>e.oninput=()=>L[+e.dataset.pe].emoji=e.value.trim()||'•');
    $$('[data-pn]').forEach(e=>e.oninput=()=>L[+e.dataset.pn].name=e.value);
    $$('[data-pc]').forEach(e=>e.oninput=()=>L[+e.dataset.pc].color=e.value);
    $('#pfReset').onclick=()=>{state.profiles=PROFILES_DEF.map(p=>({...p}));save();closeModal(true);render();toast('Perfiles restablecidos')};
    $('#pfX').onclick=()=>closeModal();
    $('#pfOk').onclick=()=>{if(L.some(p=>!String(p.name).trim()))return toast('Cada perfil necesita un nombre','bad');state.profiles=L.map(p=>({...p,name:p.name.trim()}));save();closeModal(true);render();toast('Perfiles guardados')};
  });
}
