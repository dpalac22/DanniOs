
/* =========================================================
   INICIO (dashboard)
   ========================================================= */
let homeWeeks=8;
function smoothPath(pts){
  if(pts.length<2)return'';let d=`M${pts[0][0]},${pts[0][1]}`;
  for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
    d+=` C${p1[0]+(p2[0]-p0[0])/6},${p1[1]+(p2[1]-p0[1])/6} ${p2[0]-(p3[0]-p1[0])/6},${p2[1]-(p3[1]-p1[1])/6} ${p2[0]},${p2[1]}`}
  return d;
}
function productivityChart(weeks){
  const t=today(),ws=mondayOf(t),data=[...Array(weeks)].map((_,i)=>{const a=addDays(ws,-7*(weeks-1-i)),b=addDays(a,6);
    const items=T().items.filter(x=>x.date>=a&&x.date<=b&&taskIn(x));return{a,plan:items.length,done:items.filter(x=>x.done).length}});
  const W=640,H=230,pl=10,pr=10,pt=40,pb=30,max=Math.max(4,...data.map(d=>d.plan));
  const X=i=>pl+(W-pl-pr)*(weeks===1?.5:i/(weeks-1)),Y=v=>pt+(H-pt-pb)*(1-v/max);
  const pDone=data.map((d,i)=>[X(i),Y(d.done)]),pPlan=data.map((d,i)=>[X(i),Y(d.plan)]);
  const best=data.reduce((bi,d,i)=>d.done>data[bi].done?i:bi,0);
  const tot=data.reduce((a,d)=>a+d.plan,0),dn=data.reduce((a,d)=>a+d.done,0);
  return{pct:tot?Math.round(dn/tot*100):0,svg:`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tareas planeadas y realizadas por semana">
    <defs><pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="var(--line2)"/></pattern>
      <linearGradient id="fadeA" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".18"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
    ${data[best].done?`<rect x="${X(Math.max(0,best-1))}" y="${pt-10}" width="${X(Math.min(weeks-1,best+1))-X(Math.max(0,best-1))}" height="${H-pt-pb+10}" fill="url(#dots)" rx="10"/>`:''}
    <path d="${smoothPath(pDone)} L${X(weeks-1)},${H-pb} L${X(0)},${H-pb} Z" fill="url(#fadeA)"/>
    <path d="${smoothPath(pPlan)}" fill="none" stroke="#ff8f7a" stroke-width="2.5" stroke-linecap="round"/>
    <path d="${smoothPath(pDone)}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
    ${data.map((d,i)=>`<g><circle cx="${X(i)}" cy="${Y(d.done)}" r="${i===best?6:0}" fill="var(--card)" stroke="var(--accent)" stroke-width="2.5"/>
      <rect x="${X(i)-20}" y="${pt-10}" width="40" height="${H-pt-pb+10}" fill="transparent"><title>Semana del ${fmtShort(d.a)}: ${d.done} de ${d.plan} tareas realizadas</title></rect>
      <text x="${X(i)}" y="${H-8}" text-anchor="middle" font-size="11" fill="var(--muted)">${fmtShort(d.a)}</text></g>`).join('')}
    ${data[best].done?`<g transform="translate(${Math.min(W-70,Math.max(70,X(best)))},${Math.max(18,Y(data[best].done)-34)})"><rect x="-62" y="-18" width="124" height="38" rx="12" fill="var(--card)" stroke="var(--line2)"/>
      <text text-anchor="middle" y="-2" font-size="12" font-weight="600" fill="var(--text)">Semana del ${fmtShort(data[best].a)}</text>
      <text text-anchor="middle" y="13" font-size="10.5" fill="var(--muted)">Tu mejor semana · ${data[best].done} hechas</text></g>`:''}
  </svg>`};
}
RENDER.inicio=function(){const hp=ui.homePf||'all';withPf(hp,()=>homeRender(hp))};
function homeRender(hp){
  const el=$('#sec-inicio'),t=today(),P=state.profile,show=k=>secIn(k,hp);
  const tt=T().items.filter(x=>x.date===t&&taskIn(x)),tdone=tt.filter(x=>x.done).length,tPct=tt.length?Math.round(tdone/tt.length*100):0;
  const ws=mondayOf(t),we=addDays(ws,6),posts=state.content.posts.filter(p=>p.date>=ws&&p.date<=we&&pfMatch(postPf(p)));
  const ready=posts.filter(p=>['Grabado','Programado','Publicado'].includes(p.status)).length,cPct=posts.length?Math.round(ready/posts.length*100):0;
  const act=state.patients.list.filter(p=>p.status==='Activo'),ptPend=state.patients.list.reduce((a,p)=>a+(p.tasks||[]).filter(x=>!x.done).length,0);
  const healthPend=state.personal.appts.filter(a=>a.status==='Pendiente').length+state.personal.exams.filter(a=>a.status==='Pendiente').length;
  const ym=t.slice(0,7),{inc,exp}=monthSums(ym),sav=inc>0?Math.round((inc-exp)/inc*100):null;
  const nextPet=state.pets.records.filter(r=>r.status==='Pendiente'&&r.date).sort((a,b)=>a.date.localeCompare(b.date))[0];
  const nextHealth=state.personal.appts.filter(a=>a.status==='Pendiente'&&a.date>=t).sort((a,b)=>a.date.localeCompare(b.date))[0];
  const agenda=eventsBetween(t,addDays(t,45)).filter(e=>!e.done&&e.src!=='tarea'&&e.src!=='contenido').slice(0,5);
  const sp=spentByCat(ym),bud=Object.entries(BUD()).filter(([c,b])=>b>0).map(([c,b])=>({c,name:catOf(c).name,pct:Math.round((sp[c]||0)/b*100)})).sort((a,b)=>b.pct-a.pct).slice(0,5);
  const ch=productivityChart(homeWeeks);
  const nextSess=state.patients.list.flatMap(p=>sessionDates(p,t,addDays(t,60)).map(d=>({d,p}))).sort((a,b)=>a.d.localeCompare(b.d))[0];
  const nextPsy=show('fechas')?psychDatesBetween(t,addDays(t,60))[0]:null;
  const ugcAct=state.ugc.collabs.filter(c=>!['Pagado'].includes(c.stage)),ugcNext=ugcAct.filter(c=>c.due&&!['Entregado','Pagado'].includes(c.stage)).sort((a,b)=>a.due.localeCompare(b.due))[0];
  const coNext=state.companies.list.flatMap(c=>(c.acts||[]).filter(a=>a.date>=t&&a.status!=='Cancelada'&&a.status!=='Realizada').map(a=>({a,c}))).sort((x,y)=>x.a.date.localeCompare(y.a.date))[0];
  const dots=(pct,n=10)=>`<span class="pdots">${[...Array(n)].map((_,i)=>`<i class="${i<Math.round(pct/100*n)?'on':''}"></i>`).join('')}</span>`;
  const tile=(go,tc,icon,title,v,sub,extra='',small=false)=>`<button class="tile" data-go="${go}" style="--tc:${tc}">
    <span class="th"><span class="tic">${ic(icon)}</span>${title}</span><span class="exp">${ic('arrow')}</span>
    <span class="tv ${small?'sm':''}">${v}</span>${extra}<span class="ts">${sub}</span></button>`;
  const hpTabs=`<div class="home-pf">${[ALLPF,...PROFILES()].map(p=>`<button class="pfbtn ${hp===p.id?'on':''}" data-hpf="${p.id}" style="--pc:${p.color}"><span class="e">${p.emoji}</span><span class="n">${esc(p.name)}</span></button>`).join('')}</div>`;
  el.innerHTML=hpTabs+midiaCardHTML()+notesPanelHTML()+`<div class="home">
   <div class="hcol">
    <div class="panel">
      <div class="panel-head"><span class="ph-icon">${ic('pulse')}</span><h3>Tu resumen</h3><span class="small muted">${fmtLong(t)}</span></div>
      <div class="tiles">
        ${tile('pendientes','var(--t1)','check','Pendientes de hoy',`${tdone}<small>/${tt.length}</small>`,tt.length?`${tPct}% completado`:'Sin tareas para hoy',dots(tPct))}
        ${show('contenido')?tile('contenido','var(--t3)','video','Contenido de la semana',`${cPct}%`,posts.length?`${ready} de ${posts.length} grabados o listos`:'Aún no hay posts',dots(cPct)):''}
        ${show('pacientes')?tile('pacientes','var(--t2)','users','Pacientes activos',act.length,`${ptPend} ${ptPend===1?'tarea pendiente':'tareas pendientes'}`):''}
        ${show('empresas')?tile('empresas','var(--t5)','briefcase','Empresas',coNext?esc(coNext.c.name):`${state.companies.list.length}`,coNext?`${fmtDayShort(coNext.a.date)} · ${esc(coNext.a.title||coNext.a.type||'Actividad')}`:'Sin actividades próximas','',!!coNext):''}
        ${show('ugc')?tile('ugc','var(--t4)','bag','UGC y marcas',ugcNext?esc(brandOf(ugcNext.brandId).name):ugcAct.length,ugcNext?`Entrega ${fmtDayShort(ugcNext.due)} · ${relDays(ugcNext.due)}`:`${ugcAct.length===1?'colaboración activa':'colaboraciones activas'}`,'',!!ugcNext):''}
        ${tile('finanzas','var(--t7)','card',hp==='all'?'Ahorro del mes (todo)':'Ahorro del mes',sav===null?money(exp):`${sav}%`,sav===null?'gastado este mes':`Gastos ${money(exp)}`)}
        ${show('salud')?tile('salud','var(--t6)','heart','Citas y salud',nextHealth?esc(nextHealth.specialty||'Cita médica'):`${healthPend} pendientes`,nextHealth?`${fmtDayShort(nextHealth.date)}${nextHealth.time?' · '+fmtTime(nextHealth.time):''}`:'Sin citas próximas','',!!nextHealth):''}
        ${show('ninas')?tile('ninas','var(--t5)','paw','Las niñas',nextPet?esc(petOf(nextPet.petId).name)+': '+esc(nextPet.title||nextPet.type):'Todo al día',nextPet?`${fmtDayShort(nextPet.date)} · ${relDays(nextPet.date)}`:'Sin pendientes veterinarios','',true):''}
      </div>
    </div>
    <div class="panel chart-card" style="margin-top:0">
      <div class="panel-head"><span class="ph-icon">${ic('checkc')}</span><div style="margin-right:auto"><h3 style="margin:0">Productividad</h3><div class="small muted">Tareas planeadas vs. realizadas por semana</div></div>
        <select id="hRange" style="border-radius:99px;padding:7px 14px">${opts([[4,'Último mes'],[8,'Últimos 2 meses'],[12,'Últimos 3 meses']],homeWeeks)}</select></div>
      <div class="chart-wrap">${ch.svg}</div>
      <div class="chart-foot"><div class="legend"><span><i style="--c:#ff8f7a"></i>Planeadas</span><span><i style="--c:var(--accent)"></i>Realizadas</span></div>
        <div class="kpi"><b>${ch.pct}%</b><span>Cumplimiento promedio</span></div></div>
    </div>
    <div class="two-mini">
      <div class="panel">
        <div class="panel-head"><span class="ph-icon">${ic('card')}</span><h3>Presupuesto del mes${hp==='all'?' · Personal':''}</h3></div>
        ${bud.length?bud.map(b=>{const col=b.pct>100?'#ef4444':b.pct>=85?'#f59e0b':'var(--accent)';return `<div class="area-row"><span class="nm">${esc(b.name)}</span><div class="bar"><i style="width:${Math.min(b.pct,100)}%;background:${col}"></i></div><span class="pc">${b.pct}%</span><span class="ar" style="background:${b.pct>=85?'#f59e0b':'var(--accent)'}">${ic(b.pct>=85?'up':'down')}</span></div>`}).join('')
          :`<div class="empty">Define presupuestos en <button class="link" data-go="finanzas">Finanzas</button> para ver aquí cómo vas.</div>`}
      </div>
      <div class="panel">
        <div class="panel-head"><span class="ph-icon">${ic('star')}</span><h3>Próxima fecha especial</h3></div>
        ${nextPsy?`<div class="psy-next" data-go="fechas"><span class="w">${fmtDayShort(nextPsy.date)} · ${relDays(nextPsy.date)}</span><b>${esc(nextPsy.name)}</b><span class="small">💡 ${esc(nextPsy.idea||'')}</span></div>`:'<div class="empty">Sin fechas próximas.</div>'}
      </div>
    </div>
   </div>
   <div class="hcol">
    <div class="panel me-card">
      <div class="me-av"><div>${P.photo?`<img src="${P.photo}" alt="">`:esc(initials(P.name))}</div></div>
      <h2 class="serif" style="font-size:24px">${esc(P.name)}</h2><div class="small muted" style="margin-top:2px">${esc(P.role||'')}</div>
      <div class="me-actions">
        <button data-go="pendientes" title="Pendientes">${ic('check')}</button>
        <button data-go="calendario" title="Calendario">${ic('calendar')}</button>
        <button data-go="pacientes" title="Pacientes">${ic('users')}</button>
        <button id="hEdit" title="Editar perfil">${ic('edit')}</button>
        ${getAuth()?`<button id="hLock" title="Bloquear">${ic('lock')}</button>`:''}
      </div>
      <div class="me-info">
        <div class="me-row"><span class="ri">${ic('users')}</span><div><span>Próxima sesión</span><b>${nextSess?`${esc(nextSess.p.name)} · ${fmtDayShort(nextSess.d)}${nextSess.p.nextTime?' · '+fmtTime(nextSess.p.nextTime):''}`:'Sin sesiones agendadas'}</b></div></div>
        <div class="me-row"><span class="ri">${ic('heart')}</span><div><span>Salud</span><b>${healthPend?`${healthPend} citas o exámenes pendientes`:'Todo al día'}</b></div></div>
        <div class="me-row"><span class="ri">${ic('paw')}</span><div><span>Las niñas</span><b>${state.pets.list.map(p=>esc(p.name)).join(' y ')||'—'}</b></div></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><span class="ph-icon">${ic('calendar')}</span><h3>Mi agenda</h3><button class="link small" data-go="calendario">Ver todo ›</button></div>
      ${agenda.map((e,i)=>`<div class="agenda-row" data-ag="${i}"><div class="d">${fmtDayShort(e.date)}<b>${e.time?fmtTime(e.time):relDays(e.date)}</b></div>
        <div style="min-width:0"><div class="t">${esc(e.title)}</div><div class="s"><i class="dot" style="--c:${evColor(e)}"></i>${SRC[e.src].l}</div></div><span class="arr">${ic('arrow')}</span></div>`).join('')||'<div class="empty">Nada agendado en las próximas semanas.</div>'}
    </div>
   </div>
  </div>`;
  if(typeof bindMidiaCard==='function')bindMidiaCard(el);
  $$('[data-go]',el).forEach(b=>b.onclick=()=>{const k=b.dataset.go;if(SEC_PF[k]&&hp!=='all'&&SEC_PF[k].includes(hp))ui.pf=hp;setTab(k)});
  $$('[data-hpf]',el).forEach(b=>b.onclick=()=>{ui.homePf=b.dataset.hpf;saveUI();RENDER.inicio()});
  bindNotes();
  $('#hEdit').onclick=editProfile;
  if($('#hLock'))$('#hLock').onclick=lockNow;
  $('#hRange').onchange=e=>{homeWeeks=+e.target.value;RENDER.inicio()};
  $$('[data-ag]',el).forEach(r=>r.onclick=()=>agenda[+r.dataset.ag].go());
}