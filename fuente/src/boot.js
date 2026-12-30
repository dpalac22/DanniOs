
/* =========================================================
   ARRANQUE
   ========================================================= */
RENDER.contenido=renderContent;
RENDER.finanzas=renderFinance;
RENDER.pendientes=renderTasks;

/* Carga única de los movimientos de Bancolombia (ago–nov 2026) que Danni compartió.
   Se aplica una sola vez; si ya estaban importados, no se duplican. */
function applySeed(){
  if(state.meta.seedBancolombia1)return 0;
  const el=document.getElementById('seed-bancolombia');if(!el)return 0;
  let rows;try{rows=JSON.parse(el.textContent)}catch(e){return 0}
  const acc=F().accounts.find(a=>/bancolombia/i.test(a))||F().accounts[0];
  const existing=new Map();F().tx.forEach(t=>{const k=[t.date,Math.round(t.amount*100),t.account,(t.desc||'').toLowerCase()].join('|');existing.set(k,(existing.get(k)||0)+1)});
  const batch=uid(),add=[];
  rows.forEach(([date,desc,amt])=>{const type=amt<0?'gasto':'ingreso',amount=Math.abs(amt);
    const k=[date,Math.round(amount*100),acc,desc.toLowerCase()].join('|');
    if(existing.get(k)>0){existing.set(k,existing.get(k)-1);return}
    add.push({id:uid(),created:Date.now(),date,desc,type,amount,currency:'COP',account:acc,category:autoCat(desc,type,amount),note:'',batch})});
  F().tx.push(...add);if(add.length)F().lastImport={id:batch,count:add.length,account:acc,date:today()};
  state.meta.seedBancolombia1=true;save();return add.length;
}
let started=false,lastDay=today();
function startApp(){
  started=true;dailySnapshot();
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  const seeded=applySeed();
  const pfNew=pfMigrate();
  const moved=carryOver();
  setTab(ui.tab);
  if(pfNew)setTimeout(()=>toast('✨ Ahora DanniOS tiene perfiles: Personal, Wë Wellnëss, Danni Padu y Go-To. Cámbialos arriba a la izquierda. Tu información se conservó completa.','',10000),800);
  if(moved)toast(`↪ ${moved} ${moved===1?'tarea pendiente se trasladó':'tareas pendientes se trasladaron'} a hoy`);
  if(seeded)toast(`💰 Cargué ${seeded} movimientos de tu cuenta Bancolombia (agosto a noviembre de 2026). Los encuentras en Finanzas, mes a mes.`,'',9000);
  initMacBackup();renderAffirm();afArm();syncBoot();gcBoot();setTimeout(syncPaint,50);
  setTimeout(()=>{checkReminders();weeklyCheck()},2500);
  setTimeout(igAutoSync,4000);setInterval(igAutoSync,3600e3);
  setInterval(()=>{checkReminders();weeklyCheck()},30000);
  if(state.settings.notif.mac)setTimeout(readMacHelper,3000);setInterval(()=>{if(state.settings.notif.mac)readMacHelper()},120e3);
  setInterval(()=>{if(state.settings.notif.mac)writeMacQueue()},3600e3);
  setInterval(()=>{if(today()!==lastDay){lastDay=today();ui.taskDay=today();const n=carryOver();render();if(n)toast(`↪ ${n} tareas trasladadas a hoy`)}},60000);
}
load();
if(isUnlocked())startApp();else showLock();
window.addEventListener('storage',e=>{if(e.key===KEY){load();render()}});
const DANNIOS_BUILD='__DANNIOS_BUILD__';
let swReg=null,updPending=false;
if('serviceWorker' in navigator&&window.isSecureContext&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>swReg=r).catch(()=>{});
function updBanner(){if($('#updBar'))return;const d=document.createElement('div');d.id='updBar';d.className='upd-bar';
  d.innerHTML='<span>✨ Hay una versión nueva de DanniOS</span><button class="btn sm primary" id="updGo">Actualizar</button>';document.body.appendChild(d);$('#updGo').onclick=()=>location.reload()}
async function checkUpdate(auto){
  if(!DANNIOS_BUILD||DANNIOS_BUILD.startsWith('__')||!window.isSecureContext||location.protocol==='file:'||!navigator.onLine)return;
  try{if(swReg)swReg.update().catch(()=>{});
    const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).v;
    if(v&&v!==DANNIOS_BUILD){updPending=true;
      const busy=$('#modal')&&$('#modal').classList.contains('open')||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'');
      let tried='';try{tried=sessionStorage.getItem('dannios_upd')||''}catch(_){}
      if(auto&&!busy&&tried!==v){try{sessionStorage.setItem('dannios_upd',v)}catch(_){}save&&save();location.reload()}else updBanner()}}catch(_){}}
setTimeout(()=>checkUpdate(true),2500);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate(true)});
setInterval(()=>checkUpdate(false),5*60*1000);