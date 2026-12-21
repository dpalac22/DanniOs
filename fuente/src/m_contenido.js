
/* =========================================================
   CONTENIDO
   ========================================================= */
function postCard(p,kind='post'){
  const net=NETWORKS[p.network]||'#999';
  return `<div class="card ${kind==='idea'?'idea':''}" draggable="true" data-kind="${kind}" data-id="${p.id}" style="--st:${kind==='idea'?'var(--accent)':stColor(p.status)}">
    <div class="card-title">${esc(p.title)||'<span class="muted">(sin título)</span>'}</div>
    <div class="chips">${p.network?`<span class="chip net" style="--c:${net}">${NET_SHORT[p.network]||esc(p.network)}</span>`:''}${p.format?`<span class="chip">${esc(p.format)}</span>`:''}${(()=>{const m=kind==='post'&&p.status==='Publicado'&&igMatch(p);return m?`<span class="chip" title="Resultado real en Instagram: ${fmtN(m.reach)} de alcance, ${fmtN(m.saves)} guardados">👥 ${fmtN(m.reach)}</span>`:''})()}</div>
    ${kind==='post'?`<button class="status" data-cycle title="Clic para avanzar al siguiente estado">${esc(p.status)}</button>`:''}
  </div>`;
}

function renderContent(){
  const el=$('#sec-contenido'), ws=ui.week, days=[...Array(7)].map((_,i)=>addDays(ws,i)), we=days[6];
  const posts=state.content.posts.filter(p=>p.date>=ws&&p.date<=we&&postPf(p)===curPf());
  const toRecord=posts.filter(p=>p.status==='Idea'||p.status==='Guion').length;
  const ready=posts.filter(p=>p.status==='Grabado'||p.status==='Programado').length;
  const pub=posts.filter(p=>p.status==='Publicado').length;
  const t=today();
  el.innerHTML=`
  <div class="stats">
    <div class="stat" style="--c:var(--accent)"><div class="lbl">Posts esta semana</div><div class="val">${posts.length}</div><div class="sub">${Object.keys(NETWORKS).map(n=>{const c=posts.filter(p=>p.network===n).length;return c?`${NET_SHORT[n]} ${c}`:''}).filter(Boolean).join(' · ')||'Sin posts aún'}</div></div>
    <div class="stat" style="--c:#a78bfa"><div class="lbl">Faltan por grabar</div><div class="val">${toRecord}</div><div class="sub">En Idea o Guion</div></div>
    <div class="stat" style="--c:#60a5fa"><div class="lbl">Grabados / programados</div><div class="val">${ready}</div><div class="sub">Listos para salir</div></div>
    <div class="stat" style="--c:#34d399"><div class="lbl">Publicados</div><div class="val">${pub}</div><div class="sub">${posts.length?Math.round(pub/posts.length*100):0}% de la semana</div></div>
  </div>
  <div class="toolbar">
    <button class="btn icon" id="wPrev" title="Semana anterior">‹</button>
    <h2>${fmtShort(ws)} – ${fmtShort(we)} ${parseISO(we).getFullYear()}</h2>
    <button class="btn icon" id="wNext" title="Semana siguiente">›</button>
    <button class="btn sm" id="wToday">Esta semana</button>
    <div class="spacer"></div>
    <button class="btn primary" id="newPost">+ Nuevo post</button>
  </div>
  <div class="planner">
    <div>
      <div class="week">${days.map(d=>`
        <div class="day ${d===t?'today':''}">
          <div class="day-head"><div><div class="dname">${fmtWeekday(d)}</div><div class="dnum">${parseISO(d).getDate()}</div></div><button class="add-mini" data-addday="${d}" title="Añadir post este día">+</button></div>
          <div class="day-body drop" data-date="${d}">${state.content.posts.filter(p=>p.date===d&&postPf(p)===curPf()).map(p=>postCard(p)).join('')}</div>
        </div>`).join('')}
      </div>
      <div class="legend">${STATUSES.map(([s,c])=>`<span><i class="dot" style="--c:${c}"></i>${s}</span>`).join('')}<span class="muted">· Arrastra las tarjetas entre días · Clic en el estado para avanzarlo</span></div>
    </div>
    <aside class="panel ideas">
      <div class="panel-head"><h3>💡 Banco de ideas</h3><span class="small muted">${state.content.ideas.filter(i=>postPf(i)===curPf()).length}</span></div>
      <div style="display:flex;gap:6px"><input type="text" id="ideaQuick" placeholder="Escribe una idea y pulsa Enter" style="flex:1"><button class="btn icon" id="ideaAdd" title="Añadir con detalles">+</button></div>
      <div class="ideas-list drop" data-drop="ideas">${state.content.ideas.filter(i=>postPf(i)===curPf()).map(i=>postCard(i,'idea')).join('')||'<div class="empty">Guarda aquí ideas sueltas y luego arrástralas a un día del calendario. También puedes arrastrar un post de vuelta aquí.</div>'}</div>
    </aside>
  </div>`;

  $('#wPrev').onclick=()=>{ui.week=addDays(ui.week,-7);renderContent()};
  $('#wNext').onclick=()=>{ui.week=addDays(ui.week,7);renderContent()};
  $('#wToday').onclick=()=>{ui.week=mondayOf(today());renderContent()};
  $('#newPost').onclick=()=>editPost(null,days.includes(t)?t:ws);
  $$('[data-addday]',el).forEach(b=>b.onclick=()=>editPost(null,b.dataset.addday));
  const q=$('#ideaQuick');
  q.onkeydown=e=>{if(e.key==='Enter'&&q.value.trim()){state.content.ideas.unshift({id:uid(),pf:newPf('danni'),title:q.value.trim(),network:'',format:'',notes:''});save();renderContent();$('#ideaQuick').focus()}};
  $('#ideaAdd').onclick=()=>editIdea(null);

  $$('.card',el).forEach(c=>{
    c.onclick=e=>{if(e.target.closest('[data-cycle]'))return; c.dataset.kind==='post'?editPost(c.dataset.id):editIdea(c.dataset.id)};
    c.ondragstart=e=>{e.dataTransfer.setData('text/plain',c.dataset.kind+':'+c.dataset.id);e.dataTransfer.effectAllowed='move';setTimeout(()=>c.classList.add('dragging'),0)};
    c.ondragend=()=>c.classList.remove('dragging');
  });
  $$('[data-cycle]',el).forEach(b=>b.onclick=e=>{
    e.stopPropagation();const p=state.content.posts.find(x=>x.id===b.closest('.card').dataset.id);
    const i=STATUSES.findIndex(s=>s[0]===p.status);p.status=STATUSES[(i+1)%STATUSES.length][0];save();renderContent();
  });
  $$('.drop',el).forEach(z=>{
    z.ondragover=e=>{e.preventDefault();z.classList.add('over')};
    z.ondragleave=e=>{if(!z.contains(e.relatedTarget))z.classList.remove('over')};
    z.ondrop=e=>{e.preventDefault();z.classList.remove('over');
      const [kind,id]=(e.dataTransfer.getData('text/plain')||'').split(':');if(!id)return;
      moveItem(kind,id,z.dataset.date||null);
    };
  });
}

function moveItem(kind,id,date){
  const C=state.content;
  if(kind==='post'){
    const p=C.posts.find(x=>x.id===id);if(!p)return;
    if(date)p.date=date;
    else{C.posts=C.posts.filter(x=>x!==p);C.ideas.unshift({id:p.id,pf:postPf(p),title:p.title,network:p.network,format:p.format,notes:p.notes||''});toast('Movido al banco de ideas')}
  }else if(kind==='idea'){
    if(!date)return;
    const i=C.ideas.find(x=>x.id===id);if(!i)return;
    C.ideas=C.ideas.filter(x=>x!==i);
    C.posts.push({id:i.id,pf:postPf(i),title:i.title,network:i.network||'Instagram',format:i.format||'Reel',status:'Idea',date,notes:i.notes||''});
    toast(`Idea programada para el ${fmtShort(date)}`);
  }
  save();renderContent();
}

function postForm(p,withDate,withStatus){
  return `<label class="field">Título<input type="text" id="fTitle" value="${esc(p.title)}" placeholder="Ej: 5 errores al empezar en TikTok"></label>
  <div class="grid2">
    <label class="field">Red social<select id="fNet"><option value="">—</option>${opts(Object.keys(NETWORKS),p.network)}</select></label>
    <label class="field">Formato<select id="fFmt"><option value="">—</option>${opts(FORMATS,p.format)}</select></label>
    ${withStatus?`<label class="field">Estado<select id="fSt">${opts(STATUSES.map(s=>s[0]),p.status)}</select></label>`:''}
    ${withDate?`<label class="field">Fecha<input type="date" id="fDate" value="${p.date||''}"></label>`:''}
  </div>
  ${pfSelectHTML('fPf',p.pf||newPf('danni'),'Perfil (cuenta)')}
  <label class="field">Notas / guion<textarea id="fNotes" placeholder="Hook, puntos clave, copy, hashtags…">${esc(p.notes)}</textarea></label>`;
}

function editPost(id,date,preset){
  const isNew=!id, p=isNew?{title:'',network:'Instagram',format:'Reel',status:'Idea',date,notes:'',...(preset||{})}:state.content.posts.find(x=>x.id===id);
  openModal(isNew?'Nuevo post':'Editar post',postForm(p,true,true)+`
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="fDel">Eliminar</button><button class="btn" id="fToIdea">Devolver al banco de ideas</button>'}</div>
    <button class="btn" id="fCancel">Cancelar</button><button class="btn primary" id="fSave">Guardar</button></div>`,b=>{
    $('#fCancel').onclick=closeModal;
    $('#fSave').onclick=()=>{
      const v={title:$('#fTitle').value.trim(),network:$('#fNet').value,format:$('#fFmt').value,status:$('#fSt').value,date:$('#fDate').value||today(),notes:$('#fNotes').value,pf:$('#fPf').value};
      if(!v.title)return toast('Ponle un título al post','bad');
      if(isNew)state.content.posts.push({id:uid(),...v});else Object.assign(p,v);
      if(v.date<ui.week||v.date>addDays(ui.week,6))ui.week=mondayOf(v.date);
      save();closeModal(true);renderContent();
    };
    if(!isNew){
      $('#fDel').onclick=()=>{if(confirm('¿Eliminar este post?')){state.content.posts=state.content.posts.filter(x=>x!==p);save();closeModal();renderContent()}};
      $('#fToIdea').onclick=()=>{closeModal();moveItem('post',p.id,null)};
    }
  });
}

function editIdea(id){
  const isNew=!id, p=isNew?{title:'',network:'',format:'',notes:''}:state.content.ideas.find(x=>x.id===id);
  openModal(isNew?'Nueva idea':'Editar idea',postForm(p,false,false)+`
    ${isNew?'':`<div class="panel" style="padding:12px;display:flex;gap:8px;align-items:end;flex-wrap:wrap"><label class="field" style="flex:1">Programar en el calendario para<input type="date" id="fSched" value="${today()}"></label><button class="btn" id="fSchedBtn">📅 Programar</button></div>`}
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="fDel">Eliminar</button>'}</div>
    <button class="btn" id="fCancel">Cancelar</button><button class="btn primary" id="fSave">Guardar</button></div>`,b=>{
    const read=()=>({title:$('#fTitle').value.trim(),network:$('#fNet').value,format:$('#fFmt').value,notes:$('#fNotes').value,pf:$('#fPf').value});
    $('#fCancel').onclick=closeModal;
    $('#fSave').onclick=()=>{const v=read();if(!v.title)return toast('Escribe la idea','bad');
      if(isNew)state.content.ideas.unshift({id:uid(),...v});else Object.assign(p,v);save();closeModal();renderContent()};
    if(!isNew){
      $('#fDel').onclick=()=>{if(confirm('¿Eliminar esta idea?')){state.content.ideas=state.content.ideas.filter(x=>x!==p);save();closeModal();renderContent()}};
      $('#fSchedBtn').onclick=()=>{Object.assign(p,read());const d=$('#fSched').value||today();ui.week=mondayOf(d);closeModal();moveItem('idea',p.id,d)};
    }
  });
}
