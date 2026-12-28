
/* =========================================================
   MI SEMANA · reporte semanal, seguimiento y recomendaciones
   ========================================================= */
const MOODS=[['😞','Difícil'],['😕','Regular'],['😐','Normal'],['🙂','Buena'],['😄','Muy buena']];
function weekMetrics(a,b){
  const inR=d=>d&&d>=a&&d<=b,ym=b.slice(0,7);
  // pendientes
  const items=T().items.filter(x=>(inR(x.date)||inR(x.origDate))&&taskIn(x));
  const done=items.filter(x=>x.done&&(x.doneAt?inR(iso(new Date(x.doneAt))):inR(x.date)));
  const byArea=[...areasIn(),NO_AREA].map(ar=>{const I=items.filter(x=>(x.area||'')===ar.id),D=done.filter(x=>(x.area||'')===ar.id);return{name:ar.name,emoji:ar.emoji,planned:I.length,done:D.length,pct:I.length?Math.round(D.length/I.length*100):null}}).filter(x=>x.planned);
  const stuck=T().items.filter(x=>taskIn(x)&&!x.done&&x.origDate&&daysBetween(x.origDate,b)>=4).sort((p,q)=>p.origDate.localeCompare(q.origDate));
  // finanzas
  const tx=pfTx().filter(t=>inR(t.date)&&counted(t)),inc=tx.filter(t=>t.type==='ingreso').reduce((s,t)=>s+toCOP(t),0),exp=tx.filter(t=>t.type==='gasto').reduce((s,t)=>s+toCOP(t),0);
  const byCat={};tx.filter(t=>t.type==='gasto').forEach(t=>byCat[t.category]=(byCat[t.category]||0)+toCOP(t));
  const topCats=Object.entries(byCat).sort((p,q)=>q[1]-p[1]).slice(0,3).map(([c,v])=>({name:catOf(c).name,v}));
  const prevW=[...Array(8)].map((_,i)=>{const e=addDays(a,-1-7*i),s=addDays(e,-6);return pfTx().filter(t=>t.date>=s&&t.date<=e&&counted(t)&&t.type==='gasto').reduce((x,t)=>x+toCOP(t),0)}).filter(v=>v>0);
  const avgExp=prevW.length?prevW.reduce((x,y)=>x+y,0)/prevW.length:0;
  const unclassified=pfTx().filter(t=>(t.category==='otros'||t.category==='otros_ing')&&!t.note).length;
  const ms=monthSums(ym),savePct=ms.inc>0?Math.round((ms.inc-ms.exp)/ms.inc*100):null;
  const overBudget=Object.entries(BUD()).filter(([c,v])=>v>0&&(spentByCat(ym)[c]||0)>v).map(([c])=>catOf(c).name);
  // contenido
  const posts=state.content.posts.filter(p=>inR(p.date)&&pfMatch(postPf(p))),pub=posts.filter(p=>p.status==='Publicado').length;
  const nextWeekPosts=state.content.posts.filter(p=>p.date>b&&p.date<=addDays(b,7)&&pfMatch(postPf(p))).length;
  // pacientes
  const act=state.patients.list.filter(p=>p.status==='Activo');
  const updates=state.patients.list.reduce((n,p)=>n+(p.updates||[]).filter(u=>inR(u.date)).length,0);
  const stale=act.filter(p=>{const u=lastUpd(p);return !u||daysBetween(u.date,b)>14}).map(p=>p.name);
  const ptOver=state.patients.list.reduce((n,p)=>n+(p.tasks||[]).filter(k=>!k.done&&k.due&&k.due<=b).length,0);
  // salud
  const P=state.personal,apDone=P.appts.filter(x=>x.status==='Realizada'&&inR(x.date)).length,apOver=P.appts.filter(x=>x.status==='Pendiente'&&x.date&&x.date<a).length;
  const exPend=P.exams.filter(x=>x.status==='Pendiente').length,nextAp=P.appts.filter(x=>x.status==='Pendiente'&&x.date>b).sort((p,q)=>p.date.localeCompare(q.date))[0];
  // las niñas
  const petDone=state.pets.records.filter(r=>r.status==='Realizado'&&inR(r.date)).length,petOver=state.pets.records.filter(r=>r.status==='Pendiente'&&r.date&&r.date<=b);
  // UGC
  const C=state.ugc.collabs,ugcDel=C.filter(c=>inR(c.deliveredDate)).length,ugcPaid=C.filter(c=>c.stage==='Pagado'&&inR(c.paidDate)).reduce((s,c)=>s+(+c.fee||0),0);
  const ugcLate=C.filter(c=>c.due&&c.due<=b&&!['Entregado','Pagado'].includes(c.stage)).length,ugcToCollect=C.filter(c=>c.stage==='Entregado').reduce((s,c)=>s+(+c.fee||0),0);
  // empresas
  const acts=state.companies.list.flatMap(c=>c.acts||[]),coDone=acts.filter(x=>x.status==='Realizada'&&inR(x.date)),coHours=coDone.reduce((s,x)=>s+(+x.hours||0),0);
  const coM=moneySummary(acts),coToBill=coM.toBillDone,coToCollect=coM.toCollect,coPaid=acts.filter(x=>billOf(x)==='Pagado'&&inR(x.paidDate)).reduce((s,x)=>s+(+x.value||0),0);
  const MB=state.market.budget||{},mkWeek=mkSpent(a,b),mkMonthV=mkSpent(ym+'-01',b),mkR=mkRecs(ym).filter(r=>r.kind==='tip').slice(0,2).map(r=>r.text);
  const DL=state.finance.debts||[],dAct=DL.filter(d=>!debtDone(d)),dTot=dAct.reduce((s,d)=>s+(+d.total||0),0),dPaid=dAct.reduce((s,d)=>s+debtPaid(d),0);
  const debts={late:dAct.filter(d=>d.due&&d.due<=b).map(d=>({to:d.to,due:d.due,left:debtLeft(d)})),soon:dAct.filter(d=>d.due&&d.due>b&&d.due<=addDays(b,7)).map(d=>({to:d.to,due:d.due,left:debtLeft(d)})),
    paidWeek:DL.reduce((s,d)=>s+(d.payments||[]).filter(p=>!p.initial&&inR(p.date)).reduce((x,p)=>x+(+p.amount||0),0),0),pct:dTot?Math.round(dPaid/dTot*100):100,
    closed:DL.filter(d=>debtDone(d)&&(d.payments||[]).some(p=>inR(p.date))).map(d=>d.to),left:dTot-dPaid};
  const igW=(state.instagram.accounts||[]).filter(acc=>pfMatch(igPf(acc))).map(acc=>{const P=Object.values(state.instagram.posts||{}).filter(p=>p.acc===acc.id&&inR(p.date)&&p.reach!=null),top=P.slice().sort((x,y)=>(+y.reach||0)-(+x.reach||0))[0];
    return{u:acc.username,n:P.length,reach:P.reduce((s,p)=>s+(+p.reach||0),0),follows:igFollowersDelta(acc.id,7),top:top?{cap:(top.caption||'').split('\n')[0].slice(0,60),reach:top.reach}:null}});
  const NI=state.notes.items||[],notesW={ideas:NI.filter(n=>n.type==='idea'&&n.created&&inR(iso(new Date(n.created)))).length,late:NI.filter(n=>!n.done&&n.remind&&n.remind<=b).map(n=>n.text.split('\n')[0].slice(0,60))};
  const backupDays=state.meta.lastBackup?daysBetween(state.meta.lastBackup,b):null;
  return{tasks:{planned:items.length,done:done.length,pct:items.length?Math.round(done.length/items.length*100):null,stuck:stuck.slice(0,3).map(x=>({text:x.text,days:daysBetween(x.origDate,b)})),stuckN:stuck.length,byArea},
    fin:{inc,exp,avgExp,topCats,unclassified,savePct,overBudget},
    content:{planned:posts.length,pub,nextWeekPosts,ideas:state.content.ideas.filter(i=>pfMatch(postPf(i))).length},
    patients:{active:act.length,updates,stale,ptOver},
    health:{apDone,apOver,exPend,nextAp:nextAp?{date:nextAp.date,name:nextAp.specialty||'Cita'}:null},
    pets:{done:petDone,over:petOver.map(r=>`${petOf(r.petId).name}: ${r.title||r.type}`)},
    ugc:{delivered:ugcDel,paid:ugcPaid,late:ugcLate,toCollect:ugcToCollect,active:C.filter(c=>!['Pagado'].includes(c.stage)).length},
    notes:notesW,ig:igW,debts,market:{week:mkWeek,month:mkMonthV,budget:+MB.m||0,tips:mkR},companies:{done:coDone.length,hours:coHours,toBill:coToBill,toCollect:coToCollect,paid:coPaid},backupDays};
}
function weekRecs(m,prev){
  const R=[],win=(area,text)=>R.push({kind:'win',area,text}),tip=(area,text)=>R.push({kind:'tip',area,text});
  const T_=m.tasks,Fi=m.fin;
  if(T_.pct!==null){
    if(T_.pct>=80)win('Pendientes',`Cumpliste el ${T_.pct}% de lo que planeaste (${T_.done} de ${T_.planned}). ¡Qué buena semana de enfoque!`);
    else if(T_.pct<60)tip('Pendientes',`Completaste ${T_.done} de ${T_.planned} tareas (${T_.pct}%). Prueba elegir máximo 3 prioridades por día y deja lo demás como "si me da el tiempo".`);
    if(prev&&prev.tasks.pct!==null&&T_.pct-prev.tasks.pct>=10)win('Pendientes',`Mejoraste ${T_.pct-prev.tasks.pct} puntos frente a la semana pasada.`);
  }else tip('Pendientes','No registraste pendientes esta semana. Anotar 3 cosas cada mañana te ayuda a ver tu avance.');
  const BA=(T_.byArea||[]).filter(a=>a.planned>=3);
  if(BA.length){const lo=BA.slice().sort((a,b)=>a.pct-b.pct)[0],hi=BA.slice().sort((a,b)=>b.pct-a.pct)[0];
    if(hi.pct>=80)win('Pendientes',`${hi.emoji} ${hi.name} fue tu área más cumplida: ${hi.done} de ${hi.planned} tareas (${hi.pct}%).`);
    if(lo.pct<60)tip('Pendientes',`${lo.emoji} ${lo.name} quedó rezagada: ${lo.done} de ${lo.planned} tareas (${lo.pct}%). Reserva un bloque fijo de tiempo para esa área la próxima semana.`)}
  if(T_.stuck.length)tip('Pendientes',`"${T_.stuck[0].text}" lleva ${T_.stuck[0].days} días trasladándose. Divídela en un paso pequeño, agéndale una hora o decide si de verdad sigue siendo importante.`);
  if(Fi.avgExp>0&&Fi.exp>Fi.avgExp*1.3)tip('Finanzas',`Gastaste ${money(Fi.exp)}, un ${Math.round((Fi.exp/Fi.avgExp-1)*100)}% más que tu promedio semanal${Fi.topCats[0]?`, sobre todo en ${Fi.topCats[0].name}`:''}. Revisa si fue algo puntual o un hábito.`);
  else if(Fi.avgExp>0&&Fi.exp<Fi.avgExp*.8)win('Finanzas',`Gastaste ${money(Fi.exp)}, menos que tu promedio semanal (${money(Fi.avgExp)}). ¡Bien!`);
  if(Fi.overBudget.length)tip('Finanzas',`Este mes ya pasaste el presupuesto de ${Fi.overBudget.join(', ')}. Pausa esos gastos hasta fin de mes o ajusta el presupuesto si no era realista.`);
  if(Fi.savePct!==null){if(Fi.savePct>=20)win('Finanzas',`Vas ahorrando el ${Fi.savePct}% de tus ingresos del mes.`);else if(Fi.savePct<10)tip('Finanzas',`Este mes vas ahorrando el ${Fi.savePct}% de tus ingresos. Una meta sana es ahorrar al menos el 10–20%: separa ese dinero apenas recibas un pago.`)}
  if(Fi.unclassified>10)tip('Finanzas',`Tienes ${Fi.unclassified} movimientos sin clasificar. Dedicarles 10 minutos hace que tus estadísticas sean reales.`);
  const C_=m.content;
  if(C_.planned&&C_.pub===C_.planned)win('Contenido',`Publicaste todo lo planeado (${C_.pub} posts). ¡Constancia!`);
  else if(C_.planned&&C_.pub<C_.planned)tip('Contenido',`Publicaste ${C_.pub} de ${C_.planned} posts. Grabar en bloque (2 o 3 videos en una misma sesión) ayuda a no atrasarse.`);
  if(!C_.nextWeekPosts)tip('Contenido','No tienes posts planeados para la próxima semana. Revisa "Fechas de psicología" para inspirarte.');
  const Pt=m.patients;
  if(Pt.stale.length)tip('Pacientes',`${Pt.stale.slice(0,3).join(', ')}${Pt.stale.length>3?' y otros':''} llevan más de 14 días sin actualización. Unas líneas después de cada sesión te ahorran tiempo después.`);
  else if(Pt.active)win('Pacientes','Todos tus pacientes activos tienen su seguimiento al día.');
  if(Pt.ptOver)tip('Pacientes',`Tienes ${Pt.ptOver} pendiente${Pt.ptOver>1?'s':''} de pacientes vencido${Pt.ptOver>1?'s':''} (informes, llamadas, materiales).`);
  const H=m.health;
  if(H.apOver)tip('Salud',`Hay ${H.apOver} cita${H.apOver>1?'s':''} médica${H.apOver>1?'s':''} con fecha pasada sin marcar. ¿Fuiste? Márcala o reprográmala.`);
  if(H.exPend)tip('Salud',`Tienes ${H.exPend} examen${H.exPend>1?'es':''} pendiente${H.exPend>1?'s':''}. Agéndalo${H.exPend>1?'s':''} esta semana: cuidarte también es prioridad.`);
  if(H.apDone)win('Salud',`Fuiste a ${H.apDone} cita${H.apDone>1?'s':''} médica${H.apDone>1?'s':''}. 💚`);
  if(m.pets.over.length)tip('Las niñas',`Pendiente vencido: ${m.pets.over.slice(0,2).join(', ')}.`);
  if(m.pets.done)win('Las niñas',`Cumpliste ${m.pets.done} cuidado${m.pets.done>1?'s':''} de las niñas. 🐾`);
  const Ug=m.ugc;
  if(Ug.late)tip('UGC',`Tienes ${Ug.late} entrega${Ug.late>1?'s':''} a marcas atrasada${Ug.late>1?'s':''}. Escríbeles hoy con una nueva fecha: la comunicación cuida la relación.`);
  if(Ug.toCollect)tip('UGC',`Tienes ${money(Ug.toCollect)} por cobrar a marcas. Envía la cuenta de cobro y agéndate un recordatorio.`);
  if(Ug.paid)win('UGC',`Recibiste ${money(Ug.paid)} por colaboraciones. 🎉`);
  const Co=m.companies;
  if(Co.done)win('Empresas',`Realizaste ${Co.done} actividad${Co.done>1?'es':''} con empresas${Co.hours?` (${Co.hours} h)`:''}.`);
  if(Co.toBill)tip('Empresas',`Tienes ${money(Co.toBill)} de actividades ya realizadas sin facturar. Envía la factura o cuenta de cobro esta semana.`);
  if(Co.toCollect)tip('Empresas',`Tienes ${money(Co.toCollect)} facturado a empresas pendiente de pago. Haz seguimiento al pago.`);
  if(Co.paid)win('Empresas',`Recibiste ${money(Co.paid)} de empresas. 🎉`);
  if(m.market){const Mk=m.market;if(Mk.budget&&Mk.month>Mk.budget)tip('Mercado',`El mercado del mes va en ${money(Mk.month)}, por encima del presupuesto (${money(Mk.budget)}).`);else if(Mk.budget&&Mk.month)win('Mercado',`El mercado va en ${money(Mk.month)} de ${money(Mk.budget)} este mes.`);(Mk.tips||[]).forEach(x=>tip('Mercado',x))}
  if(m.debts){const D=m.debts;
    D.late.forEach(x=>tip('Pagos',`El pago a ${x.to} venció ${relDays(x.due)} y quedan ${money(x.left)}. Si no puedes pagarlo completo, comunícate y acuerda una nueva fecha.`));
    D.soon.forEach(x=>tip('Pagos',`El pago a ${x.to} vence ${relDays(x.due)} (saldo ${money(x.left)}). Reserva ese dinero desde ya.`));
    if(D.paidWeek)win('Pagos',`Abonaste ${money(D.paidWeek)} a tus pagos pendientes. Llevas el ${D.pct}% del total pagado.`);
    D.closed.forEach(x=>win('Pagos',`¡Terminaste de pagarle a ${x}! 🎉`));}
  (m.ig||[]).forEach(g=>{if(!g.n)tip('Instagram',`No publicaste en @${g.u} esta semana. Una sola publicación ya mantiene activa a tu comunidad.`);
    else{if(g.top)win('Instagram',`En @${g.u}: "${g.top.cap}" fue lo que más alcance tuvo (${fmtN(g.top.reach)}).`);if(g.follows!=null&&g.follows>0)win('Instagram',`@${g.u} ganó ${g.follows} seguidores esta semana.`)}});
  if(m.notes){if(m.notes.ideas>=3)win('Ideas',`Anotaste ${m.notes.ideas} ideas nuevas esta semana. Elige una y conviértela en acción.`);
    m.notes.late.slice(0,2).forEach(t=>tip('Notas',`Tenías para recordar: "${t}". Resuélvelo o ponle una nueva fecha.`))}
  if(m.backupDays===null||m.backupDays>7)tip('Respaldo','Hace más de una semana no hay respaldo de tus datos. Activa el respaldo automático en tu Mac.');
  if(!R.some(r=>r.kind==='win'))win('General','Llegaste al viernes. Reconocer lo que sí hiciste también es parte de avanzar.');
  return R;
}
/* recomendaciones separadas por perfil */
const REC_AREA_PF={Salud:'personal','Las niñas':'personal',Mercado:'personal',Pagos:'personal',Pacientes:'we',Empresas:'we',UGC:'danni'};
const REC_SHARED=['Pendientes','Finanzas','Contenido','Instagram'];
function weekRecsPf(m,prev){
  const out=[];
  weekRecs(m,prev).forEach(r=>{if(REC_SHARED.includes(r.area))return;out.push({...r,pf:REC_AREA_PF[r.area]||'general'})});
  PROFILES().forEach(p=>{const mp=m.pf&&m.pf[p.id];if(!mp)return;
    const pp=prev&&prev.pf&&prev.pf[p.id];
    weekRecs({...m,...mp},pp?{...prev,...pp}:null).forEach(r=>{
      if(!REC_SHARED.includes(r.area))return;
      if((r.area==='Contenido'||r.area==='Instagram')&&!secIn('contenido',p.id))return;
      if(r.area==='Pendientes'&&!mp.tasks.planned&&p.id!=='personal')return;
      if(r.area==='Contenido'&&!mp.content.planned&&!mp.content.ideas&&!(state.content.posts||[]).some(x=>postPf(x)===p.id))return;
      out.push({...r,pf:p.id})})});
  return out;
}
const recPf=r=>r.pf||REC_AREA_PF[r.area]||'general';
function generateReview(end,partial=false){
  const start=addDays(end,-6),list=state.reviews.list,prev=list.filter(r=>r.end<end).sort((a,b)=>b.end.localeCompare(a.end))[0];
  const m=withPf('all',()=>weekMetrics(start,end)),old=list.find(r=>r.end===end);
  m.pf={};PROFILES().forEach(p=>{const mm=withPf(p.id,()=>weekMetrics(start,end));m.pf[p.id]={tasks:mm.tasks,fin:mm.fin,content:mm.content,ig:mm.ig}});
  const r={id:old?old.id:uid(),start,end,partial,created:Date.now(),metrics:m,recs:weekRecsPf(m,prev&&prev.metrics),mood:old?old.mood:null,best:old?old.best:'',improve:old?old.improve:'',intent:old?old.intent:''};
  state.reviews.list=list.filter(x=>x.end!==end&&!(!partial&&x.partial&&x.end>=start&&x.end<=end)).concat(r).sort((a,b)=>b.end.localeCompare(a.end));save();return r;
}
function lastFridayTarget(){
  const t=today(),d=parseISO(t).getDay(),fri=addDays(t,-((d-5+7)%7)),now=new Date();
  if(fri===t&&now.getHours()*60+now.getMinutes()<minsOf(state.settings.weekly.hour))return addDays(fri,-7);
  return fri;
}
function weeklyCheck(){
  if(!started||!isUnlocked()||!state.settings.weekly.on)return;
  const target=lastFridayTarget();
  if(target<(state.meta.created||'2000-01-01'))return;
  if(state.reviews.list.some(r=>r.end===target))return;
  const r=generateReview(target);
  sendNotif('Tu reporte semanal está listo ✿',`Semana del ${fmtShort(r.start)} al ${fmtShort(r.end)}: mira cómo te fue y tus recomendaciones.`,'weekly',()=>{ui.review=r.id;setTab('semana')});
  if(ui.tab==='semana')RENDER.semana();
}
function nextReportText(){const t=today(),d=parseISO(t).getDay(),fri=addDays(t,(5-d+7)%7);const pending=fri===t&&new Date().getHours()*60+new Date().getMinutes()<minsOf(state.settings.weekly.hour);const f=pending||fri!==t?fri:addDays(fri,7);return `${fmtLong(f)}, ${fmtTime(state.settings.weekly.hour)}`}

RENDER.semana=function(){
  const el=$('#sec-semana'),L=state.reviews.list;
  if(!ui.review||!L.find(r=>r.id===ui.review))ui.review=(L[0]||{}).id;
  const r=L.find(x=>x.id===ui.review);
  const trend=L.slice(0,12).reverse();
  el.innerHTML=`
  <div class="toolbar no-print" style="margin-top:0">
    <div><b>${state.settings.weekly.on?`Próximo reporte: ${nextReportText()}`:'El reporte automático está apagado (Ajustes)'}</b><div class="small muted">Cada viernes DanniOS revisa tu semana y te deja recomendaciones.</div></div>
    <div class="spacer"></div>
    <button class="btn" id="rvNow">${ic('pulse')} Generar reporte de esta semana</button>
    ${r?`<button class="btn" id="rvPrint">Imprimir / guardar PDF</button>`:''}
  </div>
  ${L.length?`<div class="sem-layout">
    <div class="panel no-print" style="padding:12px">
      <div class="subhead" style="margin:4px 8px 8px">Historial</div>
      ${L.map(x=>`<button class="pt-item ${x.id===ui.review?'sel':''}" data-rv="${x.id}"><span class="ini" style="--c:${x.metrics.tasks.pct>=80?'#16a34a':x.metrics.tasks.pct>=60?'#f59e0b':'#ec4899'};font-size:18px">${x.mood!=null?MOODS[x.mood][0]:'✿'}</span>
        <span style="flex:1;min-width:0"><b style="display:block">${fmtShort(x.start)} – ${fmtShort(x.end)}${x.partial?' <span class="small muted">(parcial)</span>':''}</b><span class="small muted">${x.metrics.tasks.pct!=null?`${x.metrics.tasks.pct}% tareas`:'Sin tareas'} · ${money(x.metrics.fin.exp)}</span></span></button>`).join('')}
      ${trend.length>1?`<div class="subhead" style="margin:14px 8px 4px">Tendencia de cumplimiento</div><div style="padding:0 6px">${sparkline(trend.map(x=>x.metrics.tasks.pct||0))}</div>`:''}
    </div>
    <div>${r?reviewDetail(r):''}</div></div>`
  :`<div class="panel empty" style="padding:50px 20px"><div style="font-size:34px">✿</div><b>Aún no tienes reportes</b><p class="muted">El primero se genera este viernes a las ${fmtTime(state.settings.weekly.hour)}. También puedes generar uno ahora para ver cómo va tu semana.</p></div>`}`;
  $('#rvNow').onclick=()=>{const t=today(),rr=generateReview(t,parseISO(t).getDay()!==5);ui.review=rr.id;RENDER.semana();toast('Reporte generado con los últimos 7 días')};
  if($('#rvPrint'))$('#rvPrint').onclick=()=>window.print();
  $$('[data-rv]',el).forEach(b=>b.onclick=()=>{ui.review=b.dataset.rv;RENDER.semana()});
  if(r){
    $$('[data-mood]',el).forEach(b=>b.onclick=()=>{r.mood=+b.dataset.mood;save();RENDER.semana()});
    ['best','improve','intent'].forEach(k=>{const i=$('#rv_'+k);if(i)i.onchange=()=>{r[k]=i.value.trim();save();toast('Guardado')}});
    $$('[data-go]',el).forEach(b=>b.onclick=()=>setTab(b.dataset.go));
    if($('#rvDel'))$('#rvDel').onclick=()=>{if(confirm('¿Eliminar este reporte?')){state.reviews.list=L.filter(x=>x!==r);ui.review=null;save();RENDER.semana()}};
  }
};
function sparkline(vals){const W=260,H=60,mx=100,X=i=>8+(W-16)*i/Math.max(1,vals.length-1),Y=v=>H-8-(H-16)*v/mx;
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto"><path d="${smoothPath(vals.map((v,i)=>[X(i),Y(v)]))}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>${vals.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="var(--card)" stroke="var(--accent)" stroke-width="2"><title>${v}%</title></circle>`).join('')}</svg>`}
function reviewByPf(r){
  const groups=[...PROFILES().map(p=>({id:p.id,p})),{id:'general',p:{name:'General',emoji:'✿',color:'#94a3b8'}}];
  const recLine=x=>`<div class="rec ${x.kind}"><span class="pill" style="--c:${x.kind==='win'?'#16a34a':'#7a5af0'}">${x.kind==='win'?'🌟':'💡'} ${esc(x.area)}</span><span>${esc(x.text)}</span></div>`;
  return `<div class="subhead">Tu semana por perfil</div>`+groups.map(g=>{const R=r.recs.filter(x=>recPf(x)===g.id),mp=r.metrics.pf&&r.metrics.pf[g.id];
    if(!R.length&&!(mp&&(mp.tasks.planned||mp.fin.exp||mp.fin.inc||mp.content.planned)))return '';
    const sum=mp?[mp.tasks.planned?`${mp.tasks.done}/${mp.tasks.planned} pendientes (${mp.tasks.pct}%)`:'',(mp.fin.exp||mp.fin.inc)?`gastos ${money(mp.fin.exp)} · ingresos ${money(mp.fin.inc)}`:'',mp.content.planned?`${mp.content.pub}/${mp.content.planned} posts`:''].filter(Boolean).join(' · '):'';
    return `<div class="rv-pf" style="--pc:${g.p.color}"><div class="rv-pf-h"><b>${g.p.emoji} ${esc(g.p.name)}</b>${sum?`<span class="small muted">${sum}</span>`:''}</div>
      ${R.filter(x=>x.kind==='win').map(recLine).join('')}${R.filter(x=>x.kind==='tip').map(recLine).join('')}${R.length?'':'<div class="small muted">Sin novedades esta semana.</div>'}</div>`}).join('');
}
function reviewDetail(r){
  const m=r.metrics,tile=(go,tc,icon,title,v,sub)=>`<button class="tile" data-go="${go}" style="--tc:${tc};min-height:128px"><span class="th"><span class="tic">${ic(icon)}</span>${title}</span><span class="tv" style="font-size:24px">${v}</span><span class="ts">${sub}</span></button>`;
  const wins=r.recs.filter(x=>x.kind==='win'),tips=r.recs.filter(x=>x.kind==='tip');
  return `<div class="panel review-print">
    <div class="panel-head"><span class="ph-icon">${ic('pulse')}</span><div style="margin-right:auto"><h3 style="margin:0;font-family:var(--serif);font-weight:500;font-size:22px">Tu semana del ${fmtShort(r.start)} al ${fmtShort(r.end)}</h3><div class="small muted">Generado el ${new Date(r.created).toLocaleString('es-CO',{dateStyle:'long',timeStyle:'short'})}</div></div>
      <button class="btn ghost sm no-print" id="rvDel">Eliminar</button></div>
    <div class="tiles">
      ${tile('pendientes','var(--t1)','check','Pendientes',m.tasks.pct!=null?m.tasks.pct+'%':'—',`${m.tasks.done} de ${m.tasks.planned} realizadas${m.tasks.stuckN?` · ${m.tasks.stuckN} atrasadas`:''}`)}
      ${(m.tasks.byArea||[]).length?`<div class="panel" style="grid-column:1/-1;box-shadow:none;padding:12px 14px"><div class="small muted" style="margin-bottom:6px">Pendientes por área</div>${m.tasks.byArea.map(a=>`<div class="area-row2" style="cursor:default"><span>${a.emoji}</span><span class="nm">${esc(a.name)}</span><span class="area-prog" style="--ac:var(--accent)"><i style="width:${a.pct||0}%"></i></span><span class="small muted">${a.done}/${a.planned}</span></div>`).join('')}</div>`:''}
      ${tile('finanzas','var(--t7)','card','Finanzas',money(m.fin.exp),`gastado · ingresos ${money(m.fin.inc)}${m.fin.avgExp?` · promedio ${compact(m.fin.avgExp)}`:''}`)}
      ${tile('contenido','var(--t3)','video','Contenido',`${m.content.pub}/${m.content.planned}`,`posts publicados · ${m.content.nextWeekPosts} planeados para la próxima`)}
      ${tile('pacientes','var(--t2)','users','Pacientes',m.patients.updates,`actualizaciones · ${m.patients.active} activos`)}
      ${tile('ugc','var(--t4)','bag','UGC y marcas',m.ugc.delivered,`entregas · cobrado ${money(m.ugc.paid)}`)}
      ${tile('empresas','var(--t5)','briefcase','Empresas',m.companies.done,`actividades · ${m.companies.hours} h${m.companies.toBill?` · ${compact(m.companies.toBill)} por facturar`:''}`)}
      ${tile('salud','var(--t6)','heart','Salud',m.health.apDone,`citas realizadas · ${m.health.exPend} exámenes pendientes`)}
      ${tile('ninas','var(--t1)','paw','Las niñas',m.pets.done,`cuidados realizados${m.pets.over.length?` · ${m.pets.over.length} vencidos`:''}`)}
      ${(m.ig||[]).map(g=>tile('instagram','var(--t5)','insta','@'+g.u,fmtN(g.reach),`alcance · ${g.n} publicaciones${g.follows!=null?` · ${g.follows>=0?'+':''}${g.follows} seguidores`:''}`)).join('')}
      ${m.market?tile('mercado','var(--t7)','cart','Mercado',money(m.market.week),`esta semana · mes ${compact(m.market.month)}${m.market.budget?` de ${compact(m.market.budget)}`:''}`):''}
      ${tile('finanzas','var(--t2)','star','Ahorro del mes',m.fin.savePct!=null?m.fin.savePct+'%':'—',m.fin.overBudget.length?`Excedido: ${m.fin.overBudget.slice(0,2).join(', ')}`:'Presupuestos en orden')}
    </div>
    ${reviewByPf(r)}
    ${typeof midiaWeekHTML==='function'?midiaWeekHTML(r.start,r.end):''}
    <div class="subhead">📝 Mi reflexión</div>
    <div class="small muted" style="margin-bottom:8px">¿Cómo te sentiste esta semana?</div>
    <div class="moods">${MOODS.map((x,i)=>`<button data-mood="${i}" class="${r.mood===i?'on':''}" title="${x[1]}"><span>${x[0]}</span><small>${x[1]}</small></button>`).join('')}</div>
    <div class="grid3" style="margin-top:12px">
      <label class="field">Lo mejor de mi semana<textarea id="rv_best" placeholder="Algo que agradezco o celebro…">${esc(r.best||'')}</textarea></label>
      <label class="field">Lo que quiero mejorar<textarea id="rv_improve" placeholder="Sin juzgarme…">${esc(r.improve||'')}</textarea></label>
      <label class="field">Mi intención para la próxima semana<textarea id="rv_intent" placeholder="Una sola cosa importante…">${esc(r.intent||'')}</textarea></label>
    </div>
  </div>`;
}