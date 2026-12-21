/* =========================================================
   iPHONE / CELULAR
   Barra de pestañas abajo, buscador que se abre con la lupa
   y botón ＋ para agregar rápido. Solo se ve en pantallas pequeñas.
   ========================================================= */
const MOB_TABS=[['inicio','home','Inicio'],['pendientes','check','Pendientes'],['__add','plus',''],['calendario','calendar','Calendario'],['__more','menu','Más']];
const isPhone=()=>matchMedia('(max-width:700px)').matches;
function mobileBar(){
  let bar=document.getElementById('tabbar');
  if(!bar){bar=document.createElement('nav');bar.id='tabbar';bar.className='tabbar';bar.setAttribute('aria-label','Secciones');document.body.appendChild(bar)}
  const cur=ui.tab,main=['inicio','pendientes','calendario'];
  const pend=T().items.filter(x=>x.date===today()&&!x.done&&taskIn(x)).length;
  bar.innerHTML=MOB_TABS.map(([k,i,l])=>k==='__add'
    ?`<button class="tb-add" data-tb="__add" aria-label="Agregar">${ic('plus')}</button>`
    :`<button class="${k===cur||(k==='__more'&&!main.includes(cur))?'on':''}" data-tb="${k}">${ic(i)}<span>${l}</span>${k==='pendientes'&&pend?`<i class="tb-n">${pend}</i>`:''}</button>`).join('');
  bar.querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{const k=b.dataset.tb;
    if(k==='__more'){$('#side').classList.add('open');$('#scrim').classList.add('open');return}
    if(k==='__add')return quickAdd();
    setTab(k);scrollTo({top:0,behavior:'smooth'})});
  document.body.dataset.tab=cur;
}
function quickAdd(){
  const opt=[['🎙️','Dictar por voz','Habla y DanniOS lo guarda',()=>voiceQuick()],['📝','Pendiente','Algo que tienes que hacer',()=>{setTab('pendientes');setTimeout(()=>{const t=$('#tText');if(t){t.scrollIntoView({block:'center'});t.focus()}},80)}],
    ['💸','Gasto','Lo que acabas de pagar',()=>editTx(null,'gasto')],
    ['💰','Ingreso','Un pago que recibiste',()=>editTx(null,'ingreso')],
    ['💡','Nota o idea','Para no olvidarla',()=>{setTab('inicio');setTimeout(()=>{const t=$('#nText');if(t){t.scrollIntoView({block:'center'});t.focus()}},80)}],
    ['🩺','Cita médica','Con fecha y hora',()=>{setTab('salud');setTimeout(()=>editAppt(null),60)}],
    ['📅','Evento','En el calendario',()=>editEvent(null,today())]];
  openModal('¿Qué quieres agregar?',`<div class="qa-grid">${opt.map((o,i)=>`<button class="qa-item" data-qa="${i}"><span class="qa-e">${o[0]}</span><b>${o[1]}</b><small>${o[2]}</small></button>`).join('')}</div>`,
    m=>m.querySelectorAll('[data-qa]').forEach(b=>b.onclick=()=>{closeModal(true);opt[+b.dataset.qa][3]()}));
}
/* buscador: en el celular se abre con la lupa */
function mobileTop(){
  if(matchMedia('(max-width:700px)').matches){const n=$('#nText');if(n)n.placeholder='Escribe una idea o nota…'}
  const tb=$('#topbar');if(!tb||$('#searchBtn'))return;
  const b=document.createElement('button');b.className='circle-btn search-btn';b.id='searchBtn';b.setAttribute('aria-label','Buscar');b.innerHTML=ic('search');
  const bell=$('#bellBtn');(bell?bell.parentElement:tb).before(b);
  b.onclick=()=>{tb.classList.toggle('searching');if(tb.classList.contains('searching'))setTimeout(()=>$('#gsearch').focus(),30)};
  const gs=$('#gsearch');if(gs)gs.addEventListener('blur',()=>setTimeout(()=>{if(!gs.value)tb.classList.remove('searching')},200));
}
/* el teclado del iPhone no debe tapar lo que escribes */
document.addEventListener('focusin',e=>{if(isPhone()&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))setTimeout(()=>{try{e.target.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}},300)});

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#bellBtn');if(b)document.documentElement.style.setProperty('--bellTop',Math.round(b.getBoundingClientRect().bottom+8)+'px')},true);
/* En el celular: al tocar un paciente o una empresa, bajar directo a su ficha */
document.addEventListener('click',e=>{
  if(!matchMedia('(max-width:700px)').matches)return;
  const b=e.target.closest&&e.target.closest('[data-pt],[data-co]');if(!b)return;
  setTimeout(()=>{const d=document.querySelector('.section.on .pt-layout>:nth-child(2)');
    if(d){const y=d.getBoundingClientRect().top+scrollY-((document.querySelector('.topbar')||{}).offsetHeight||0)-8;scrollTo({top:y,behavior:'smooth'})}},60);
});
