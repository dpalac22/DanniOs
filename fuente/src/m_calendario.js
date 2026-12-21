
/* =========================================================
   CALENDARIO COMPLETO (reúne todo)
   ========================================================= */
const SRC={
  tarea:{l:'Pendientes',c:'#f59e0b',tab:'pendientes'},
  salud:{l:'Salud',c:'#ef4444',tab:'salud'},
  ninas:{l:'Las niñas',c:'#a855f7',tab:'ninas'},
  evento:{l:'Eventos',c:'#2f6bff',tab:'calendario'},
  paciente:{l:'Pacientes',c:'#14b8a6',tab:'pacientes'},
  empresa:{l:'Empresas',c:'#0ea5e9',tab:'empresas'},
  ugc:{l:'UGC y marcas',c:'#f97316',tab:'ugc'},
  mercado:{l:'Mercado',c:'#22c55e',tab:'mercado'},
  pagos:{l:'Pagos pendientes',c:'#e11d48',tab:'finanzas'},
  nota:{l:'Notas para recordar',c:'#eab308',tab:'inicio'},
  contenido:{l:'Contenido',c:'#ec4899',tab:'contenido'},
  psico:{l:'Fechas de psicología',c:'#d4a14a',tab:'fechas'},
};
function sessionDates(p,a,b){
  if(p.status!=='Activo'||!p.nextDate)return[];
  const out=[];let d=p.nextDate,i=0;
  while(d<=b&&i<80){if(d>=a)out.push(d);i++;
    if(p.freq==='Semanal')d=addDays(d,7);else if(p.freq==='Quincenal')d=addDays(d,14);else if(p.freq==='Mensual')d=addMonthsDate(p.nextDate,i);else break;}
  return out;
}
function eventsBetween(a,b){
  const out=[],inR=d=>d&&d>=a&&d<=b;recurEnsure(a,b);
  T().items.forEach(x=>inR(x.date)&&!x.lk&&out.push({pf:taskPfs(x),src:'tarea',rec:!!x.recId,date:x.date,time:x.time,title:(x.prio?'⭐ ':'')+(x.recId?'🔁 ':'')+(x.area?areaOf(x.area).emoji+' ':'')+x.text,color:x.area?areaOf(x.area).color:null,sub:x.area?areaOf(x.area).name:'',done:x.done,go:()=>{ui.taskDay=x.date;setTab('pendientes')}}));
  state.personal.appts.forEach(x=>inR(x.date)&&x.status!=='Cancelada'&&out.push({pf:'personal',src:'salud',date:x.date,time:x.time,title:`Cita: ${x.specialty||'médica'}${x.doctor?' · '+x.doctor:''}`,sub:x.place,done:x.status==='Realizada',go:()=>editAppt(x.id)}));
  state.personal.exams.forEach(x=>inR(x.date)&&out.push({pf:'personal',src:'salud',date:x.date,time:x.time,title:'Examen: '+x.name,sub:x.place,done:x.status==='Realizado',go:()=>editExam(x.id)}));
  state.personal.events.forEach(x=>inR(x.date)&&out.push({pf:x.pf||'personal',src:'evento',date:x.date,time:x.time,title:x.title,sub:x.notes,color:x.color,go:()=>editEvent(x.id)}));
  state.pets.records.forEach(x=>inR(x.date)&&out.push({pf:'personal',src:'ninas',date:x.date,time:x.time,title:`${petOf(x.petId).name}: ${x.title||x.type}`,sub:x.vet,done:x.status==='Realizado',go:()=>editPetRecord(x.id)}));
  state.patients.list.forEach(p=>{
    sessionDates(p,a,b).forEach(d=>out.push({pf:'we',src:'paciente',date:d,time:p.nextTime,title:'Sesión: '+p.name,sub:p.mode,go:()=>{ui.patient=p.id;ui.ptStatus='';setTab('pacientes')}}));
    (p.tasks||[]).forEach(k=>inR(k.due)&&out.push({pf:'we',src:'paciente',date:k.due,title:`${p.name}: ${k.text}`,done:k.done,go:()=>{ui.patient=p.id;ui.ptStatus='';setTab('pacientes')}}));
  });
  state.companies.list.forEach(c=>{
    (c.acts||[]).forEach(a=>inR(a.date)&&a.status!=='Cancelada'&&out.push({pf:'we',src:'empresa',date:a.date,time:a.time,title:`${c.name}: ${a.title||a.type}`,sub:a.type,done:a.status==='Realizada',go:()=>{ui.company=c.id;setTab('empresas')}}));
    (c.tasks||[]).forEach(k=>inR(k.due)&&out.push({pf:'we',src:'empresa',date:k.due,title:`${c.name}: ${k.text}`,done:k.done,go:()=>{ui.company=c.id;setTab('empresas')}}));
  });
  state.ugc.collabs.forEach(c=>{const b=brandOf(c.brandId);
    if(inR(c.due))out.push({pf:'danni',src:'ugc',date:c.due,title:`Entrega ${b.name}: ${c.title}`,sub:c.stage,done:['Entregado','Pagado'].includes(c.stage),go:()=>{ui.ugcTab='tablero';setTab('ugc')}});
    if(inR(c.pubDate))out.push({pf:'danni',src:'ugc',date:c.pubDate,title:`Publicación ${b.name}: ${c.title}`,sub:c.platform,go:()=>{ui.ugcTab='tablero';setTab('ugc')}});
  });
  (F().debts||[]).forEach(d=>inR(d.due)&&!debtDone(d)&&out.push({pf:debtPf(d),src:'pagos',date:d.due,title:`Pago a ${d.to}`,sub:`Saldo ${money(debtLeft(d))}${d.concept?' · '+d.concept:''}`,go:()=>{ui.pf=debtPf(d);ui.finView='debts';setTab('finanzas')}}));
  (state.notes.items||[]).forEach(n=>inR(n.remind)&&out.push({pf:notePfs(n),src:'nota',date:n.remind,title:`${(NOTE_TYPES[n.type]||NOTE_TYPES.nota).e} ${n.text.split('\n')[0].slice(0,80)}`,sub:n.area?areaOf(n.area).name:'',color:n.area?areaOf(n.area).color:null,done:n.done,go:()=>setTab('inicio')}));
  marketDays(a,b).forEach(d=>{const n=MK().list.filter(i=>!i.done).length+mkSuggested().length;out.push({pf:'personal',src:'mercado',date:d,title:'Día de mercado 🛒',sub:n?`${n} productos en la lista`:'Revisa tu despensa',go:()=>{ui.mkTab='despensa';setTab('mercado')}})});
  state.content.posts.forEach(x=>inR(x.date)&&out.push({pf:postPf(x),src:'contenido',date:x.date,title:`${NET_SHORT[x.network]||x.network||''} · ${x.title}`,sub:x.status,done:x.status==='Publicado',go:()=>{ui.pf=postPf(x);ui.week=mondayOf(x.date);setTab('contenido')}}));
  psychDatesBetween(a,b).forEach(x=>out.push({pf:'we',src:'psico',date:x.date,title:x.name,sub:x.idea,go:()=>{ui.psyYear=+x.date.slice(0,4);setTab('fechas')}}));
  return out.filter(e=>pfMatch(e.pf||'personal')).sort((x,y)=>x.date.localeCompare(y.date)||(x.time||'99').localeCompare(y.time||'99'));
}
const evColor=e=>e.color||SRC[e.src].c;

RENDER.calendario=function(){
  const el=$('#sec-calendario'),ym=ui.calMonth,t=today();
  const first=ym+'-01',start=mondayOf(first),days=[...Array(42)].map((_,i)=>addDays(start,i));
  const evs=eventsBetween(days[0],days[41]).filter(e=>!ui.calOff.includes(e.src));
  const byDay={};evs.forEach(e=>(byDay[e.date]=byDay[e.date]||[]).push(e));
  const sel=ui.calDay,selEv=byDay[sel]||[];
  const weeks=days[35].slice(0,7)===ym?6:5;
  el.innerHTML=`
  <div class="toolbar" style="margin-top:0">
    <button class="btn icon" id="cPrev">‹</button><h2>${monthLabel(ym)}</h2><button class="btn icon" id="cNext">›</button>
    <button class="btn sm" id="cToday">Hoy</button>
    <div class="spacer"></div>
    <button class="btn primary" id="cAdd">${ic('plus')} Evento</button>
  </div>
  <div class="fchips" style="margin-bottom:14px">${Object.entries(SRC).map(([k,s])=>`<button class="fchip ${ui.calOff.includes(k)?'':'on'}" data-f="${k}" style="--c:${s.c}"><i class="dot" style="--c:${s.c}"></i>${s.l}</button>`).join('')}</div>
  <div class="cal-layout">
    <div class="panel" style="padding:14px">
      <div class="cal">${['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(d=>`<div class="wd">${d}</div>`).join('')}
      ${days.slice(0,weeks*7).map(d=>{const L=byDay[d]||[];return `<div class="cell ${d.slice(0,7)!==ym?'out':''} ${d===t?'today':''} ${d===sel?'sel':''}" data-d="${d}">
        <span class="n">${+d.slice(8)}</span>
        ${L.slice(0,3).map(e=>`<span class="ev ${e.done?'done':''}" style="--c:${evColor(e)}" title="${esc(e.title)}">${e.time?fmtTime(e.time).replace(' a. m.','a').replace(' p. m.','p')+' ':''}${esc(e.title)}</span>`).join('')}
        ${L.length>3?`<span class="more">+${L.length-3} más</span>`:''}
        <span class="dots">${L.slice(0,6).map(e=>`<i style="--c:${evColor(e)}"></i>`).join('')}</span>
      </div>`}).join('')}</div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>${fmtLong(sel)}</h3><button class="btn sm" id="cAddDay">${ic('plus')} Evento</button></div>
      ${selEv.length?selEv.map((e,i)=>`<button class="dlist-item" data-i="${i}" style="--c:${evColor(e)}"><span class="bar-c"></span><span style="min-width:0;flex:1">
        <span style="display:block;font-weight:550;${e.done?'text-decoration:line-through;color:var(--muted)':''}">${esc(e.title)}</span>
        <span class="small muted">${e.time?fmtTime(e.time)+' · ':''}${SRC[e.src].l}${e.sub?' · '+esc(String(e.sub).slice(0,60)):''}</span></span></button>`).join('')
        :'<div class="empty">Nada para este día.</div>'}
    </div>
  </div>`;
  $('#cPrev').onclick=()=>{ui.calMonth=addMonths(ym,-1);RENDER.calendario()};
  $('#cNext').onclick=()=>{ui.calMonth=addMonths(ym,1);RENDER.calendario()};
  $('#cToday').onclick=()=>{ui.calMonth=t.slice(0,7);ui.calDay=t;RENDER.calendario()};
  $('#cAdd').onclick=()=>editEvent(null,sel);$('#cAddDay').onclick=()=>editEvent(null,sel);
  $$('[data-f]',el).forEach(b=>b.onclick=()=>{const k=b.dataset.f;ui.calOff=ui.calOff.includes(k)?ui.calOff.filter(x=>x!==k):[...ui.calOff,k];saveUI();RENDER.calendario()});
  $$('.cell',el).forEach(c=>{c.onclick=()=>{ui.calDay=c.dataset.d;if(c.dataset.d.slice(0,7)!==ym)ui.calMonth=c.dataset.d.slice(0,7);RENDER.calendario()};c.ondblclick=()=>editEvent(null,c.dataset.d)});
  $$('.dlist-item',el).forEach(b=>b.onclick=()=>selEv[+b.dataset.i].go());
};
function editEvent(id,date){
  const E=state.personal.events,isNew=!id,x=isNew?{title:'',date:date||today(),time:'',color:'#2f6bff',notes:''}:E.find(e=>e.id===id);
  openModal(isNew?'Nuevo evento':'Editar evento',`
    <label class="field">Título<input type="text" id="eT" value="${esc(x.title)}" placeholder="Ej: Cumpleaños de mamá"></label>
    <div class="grid3"><label class="field">Fecha<input type="date" id="eD" value="${x.date}"></label><label class="field">Hora (opcional)<input type="time" id="eH" value="${x.time||''}"></label>
      <label class="field">Color<input type="color" id="eC" value="${x.color||'#2f6bff'}" style="width:100%"></label></div>
    <label class="field">Notas<textarea id="eN">${esc(x.notes||'')}</textarea></label>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="eDel">Eliminar</button>'}</div><button class="btn" id="eX">Cancelar</button><button class="btn primary" id="eS">Guardar</button></div>`,()=>{
    $('#eX').onclick=()=>closeModal();
    $('#eS').onclick=()=>{const v={title:val('eT'),date:val('eD')||today(),time:val('eH'),color:$('#eC').value,notes:$('#eN').value};
      if(!v.title)return toast('Escribe un título','bad');
      if(isNew)E.push({id:uid(),...v});else Object.assign(x,v);save();closeModal(true);ui.calDay=v.date;ui.calMonth=v.date.slice(0,7);render()};
    if(!isNew)$('#eDel').onclick=()=>{if(confirm('¿Eliminar este evento?')){state.personal.events=E.filter(e=>e!==x);save();closeModal(true);render()}};
  });
}