
/* =========================================================
   NOTAS E IDEAS (arriba del Inicio)
   ========================================================= */
const NOTE_TYPES={idea:{e:'💡',l:'Idea'},nota:{e:'📝',l:'Nota'},recordar:{e:'⏰',l:'Para recordar'}};
const NOTES=()=>{state.notes=state.notes||{items:[]};return state.notes};
function notesFiltered(){
  const N=NOTES().items,fa=ui.noteArea??null,ft=ui.noteType||'',q=mkNorm(ui.noteQ||'');
  return N.filter(n=>pfMatch(notePfs(n))&&(ui.noteAll?true:!n.done)&&(fa===null||(n.area||'')===fa)&&(!ft||n.type===ft)&&(!q||mkNorm(n.text).includes(q)))
    .sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||(a.done?1:0)-(b.done?1:0)||(b.updated||b.created||0)-(a.updated||a.created||0));
}
function noteCard(n){
  const ar=areaOf(n.area),t=today(),late=n.remind&&!n.done&&n.remind<=t,ty=NOTE_TYPES[n.type]||NOTE_TYPES.nota;
  return `<div class="note ${n.done?'done':''} ${n.pinned?'pinned':''}" data-note="${n.id}" style="--ac:${ar.color}">
    <div class="note-top"><span class="note-type">${ty.e} ${ty.l}</span>${n.area?`<span class="note-area">${ar.emoji} ${esc(ar.name)}</span>`:''}${!n.area&&curPf()==='all'?pfChip(notePfs(n)[0],true):''}${n.pinned?'<span class="note-pin" title="Fijada">📌</span>':''}</div>
    <div class="note-text">${esc(n.text)}</div>
    <div class="note-foot">
      ${n.remind?`<span class="note-rem ${late?'late':''}">⏰ ${fmtShort(n.remind)} · ${relDays(n.remind)}</span>`:`<span class="small muted">${n.created?relDays(iso(new Date(n.created))):''}</span>`}
      <span class="note-acts">
        <button data-npin title="${n.pinned?'Desfijar':'Fijar arriba'}">📌</button>
        ${n.done?'':`<button data-ntask title="Convertir en pendiente de hoy">✅</button>`}
        ${n.type==='idea'&&n.area==='redes'&&!n.done?`<button data-nidea title="Enviar al banco de ideas de Contenido">🎬</button>`:''}
        <button data-ndone title="${n.done?'Recuperar':'Archivar (ya no la necesito)'}">${n.done?'↩':'🗂'}</button>
        <button data-nedit title="Editar">✎</button>
        <button data-ndel title="Eliminar">✕</button>
      </span></div></div>`;
}
function notesPanelHTML(){
  const N=NOTES().items.filter(n=>pfMatch(notePfs(n))),act=N.filter(n=>!n.done),A=areasIn(),sel=NOTES().lastArea??'',ty=NOTES().lastType||'idea';
  const L=notesFiltered(),show=ui.noteMore?L:L.slice(0,8);
  return `<div class="panel notes-panel" id="notesBox">
    <div class="panel-head"><span class="ph-icon">${ic('bulb')}</span><div style="margin-right:auto"><h3 style="margin:0">Notas e ideas</h3><div class="small muted">${act.length?`${act.length} activa${act.length>1?'s':''} · ${act.filter(n=>n.type==='idea').length} ideas · ${act.filter(n=>n.type==='recordar').length} para recordar`:'Anota lo que no quieres olvidar'}</div></div>
      <input type="search" id="nQ" placeholder="Buscar en notas…" value="${esc(ui.noteQ||'')}" style="width:190px;padding:7px 10px"></div>
    <div class="note-new">
      <textarea id="nText" rows="1" placeholder="Escribe una idea, nota o algo que debas recordar… (Enter para guardar · Shift+Enter nueva línea)"></textarea><button class="vz-inl" id="nVoz" type="button" title="Dictar por voz">${ic('mic')}</button>
      <div class="note-opts">
        <div class="seg">${Object.entries(NOTE_TYPES).map(([k,v])=>`<button data-nt="${k}" class="${ty===k?'on':''}">${v.e} ${v.l}</button>`).join('')}</div>
        <div class="area-pick" style="margin:0">${A.map(a=>`<button class="area-chip ${sel===a.id?'on':''}" data-na="${a.id}" style="--ac:${a.color}">${a.emoji} ${esc(a.name)}</button>`).join('')}<button class="area-chip ${sel===''?'on':''}" data-na="" style="--ac:#94a3b8">📌 Sin área</button></div>
        <label class="small muted nrem-l" style="display:flex;gap:6px;align-items:center;margin-left:auto">Recordarme el<input type="date" id="nRem" style="padding:5px 8px"></label>
        <button class="btn primary sm" id="nAdd">Guardar</button>
      </div>
    </div>
    ${N.length?`<div class="note-filters">
      <div class="fchips"><button class="fchip ${ui.noteArea==null?'on':''}" data-nfa="__all" style="--c:var(--accent)">Todas</button>${[...A,NO_AREA].filter(a=>N.some(n=>(n.area||'')===a.id&&(ui.noteAll||!n.done))).map(a=>`<button class="fchip ${ui.noteArea===a.id?'on':''}" data-nfa="${a.id}" style="--c:${a.color}">${a.emoji} ${esc(a.name)} <b>${N.filter(n=>(n.area||'')===a.id&&!n.done).length}</b></button>`).join('')}</div>
      <select id="nFt" style="padding:6px 9px;font-size:12.5px"><option value="">Todos los tipos</option>${opts(Object.entries(NOTE_TYPES).map(([k,v])=>[k,v.e+' '+v.l]),ui.noteType||'')}</select>
      <label class="check-line small"><input type="checkbox" id="nAll" ${ui.noteAll?'checked':''}> Ver archivadas (${N.filter(n=>n.done).length})</label></div>`:''}
    <div class="notes-grid">${show.map(noteCard).join('')||(N.length?'<div class="empty" style="grid-column:1/-1">Nada con ese filtro.</div>':'')}</div>
    ${L.length>8?`<div style="text-align:center;margin-top:10px"><button class="link small" id="nMore">${ui.noteMore?'Ver menos':`Ver todas (${L.length})`}</button></div>`:''}
  </div>`;
}
const notePfCtx=()=>ui.tab==='inicio'?(ui.homePf||'all'):(ui.pf||'all');
function rerenderNotes(focus){const box=$('#notesBox');if(!box)return;box.outerHTML=withPf(notePfCtx(),notesPanelHTML);bindNotes();if(focus){const f=$(focus);if(f){f.focus();if(f.setSelectionRange)f.setSelectionRange(f.value.length,f.value.length)}}}
function bindNotes(){
  const box=$('#notesBox');if(!box)return;const M=NOTES();
  const nv=$('#nVoz');if(nv)nv.onclick=()=>voiceQuick();
  const ta=$('#nText');const grow=()=>{ta.style.height='auto';ta.style.height=Math.min(ta.scrollHeight,180)+'px'};ta.oninput=grow;
  const addNote=()=>{const text=ta.value.trim();if(!text)return ta.focus();
    const ar0=M.lastArea??'',arOk=ar0===''||withPf(notePfCtx(),areasIn).some(a=>a.id===ar0)?ar0:'';M.items.push({id:uid(),text,type:M.lastType||'idea',area:arOk,...(arOk?{}:{pf:withPf(notePfCtx(),()=>newPf())}),remind:val('nRem')||'',pinned:false,done:false,created:Date.now()});
    save();rerenderNotes('#nText');const f=$('#notesBox .note');if(f){f.classList.add('flash');setTimeout(()=>f.classList.remove('flash'),900)}};
  ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();addNote()}};
  $('#nAdd').onclick=addNote;
  $$('[data-nt]',box).forEach(b=>b.onclick=()=>{M.lastType=b.dataset.nt;save();$$('[data-nt]',box).forEach(x=>x.classList.toggle('on',x===b));if(b.dataset.nt==='recordar'&&!val('nRem'))$('#nRem').value=addDays(today(),1);ta.focus()});
  $$('[data-na]',box).forEach(b=>b.onclick=()=>{M.lastArea=b.dataset.na;save();$$('[data-na]',box).forEach(x=>x.classList.toggle('on',x===b));ta.focus()});
  $$('[data-nfa]',box).forEach(b=>b.onclick=()=>{ui.noteArea=b.dataset.nfa==='__all'?null:b.dataset.nfa;rerenderNotes()});
  if($('#nFt'))$('#nFt').onchange=e=>{ui.noteType=e.target.value;rerenderNotes()};
  if($('#nAll'))$('#nAll').onchange=e=>{ui.noteAll=e.target.checked;rerenderNotes()};
  if($('#nMore'))$('#nMore').onclick=()=>{ui.noteMore=!ui.noteMore;rerenderNotes()};
  $('#nQ').oninput=e=>{ui.noteQ=e.target.value;clearTimeout(window._nq);window._nq=setTimeout(()=>rerenderNotes('#nQ'),250)};
  $$('[data-note]',box).forEach(c=>{const n=M.items.find(x=>x.id===c.dataset.note);
    $('[data-npin]',c).onclick=()=>{n.pinned=!n.pinned;save();rerenderNotes()};
    $('[data-ndone]',c).onclick=()=>{n.done=!n.done;n.updated=Date.now();save();rerenderNotes();if(n.done)toast('🗂 Archivada. Puedes verla con "Ver archivadas"')};
    $('[data-ndel]',c).onclick=()=>{if(confirm('¿Eliminar esta nota?')){M.items=M.items.filter(x=>x!==n);save();rerenderNotes()}};
    $('[data-nedit]',c).onclick=()=>editNote(n);
    $('.note-text',c).ondblclick=()=>editNote(n);
    if($('[data-ntask]',c))$('[data-ntask]',c).onclick=()=>{T().items.push({id:uid(),text:n.text.split('\n')[0].slice(0,140),date:today(),area:n.area||'',...(n.area?{}:{pf:notePfs(n)[0]}),done:false,created:Date.now(),notes:n.text.includes('\n')?n.text:''});
      n.done=true;n.updated=Date.now();save();rerenderNotes();toast('✅ Agregada a tus pendientes de hoy (y archivada aquí)')};
    if($('[data-nidea]',c))$('[data-nidea]',c).onclick=()=>{state.content.ideas.unshift({id:uid(),pf:(()=>{const c=curPf();return c!=='all'&&secIn('contenido',c)?c:(notePfs(n).find(p=>secIn('contenido',p))||'danni')})(),title:n.text.split('\n')[0].slice(0,140),network:'',format:'',notes:n.text});n.done=true;n.updated=Date.now();save();rerenderNotes();toast('🎬 Enviada al banco de ideas de Contenido')};
  });
}
function editNote(n){
  let type=n.type,area=n.area||'';
  openModal('Editar nota',`<label class="field">Texto<textarea id="enT" style="min-height:140px">${esc(n.text)}</textarea></label>
    <div class="field">Tipo<div class="seg" id="enTy">${Object.entries(NOTE_TYPES).map(([k,v])=>`<button type="button" data-ent="${k}" class="${type===k?'on':''}">${v.e} ${v.l}</button>`).join('')}</div></div>
    <div class="field">Área<div class="area-pick" style="margin:0">${[...AREAS(),NO_AREA].map(a=>`<button type="button" class="area-chip ${area===a.id?'on':''}" data-ena="${a.id}" style="--ac:${a.color}">${a.emoji} ${esc(a.name)}</button>`).join('')}</div></div>
    <div id="enPfBox" style="${area?'display:none':''}">${pfSelectHTML('enPf',notePfs(n)[0],'Perfil de esta nota (sin área)')}</div>
    <div class="grid2"><label class="field">Recordarme el (opcional)<input type="date" id="enR" value="${n.remind||''}"></label><label class="field">&nbsp;<span class="check-line"><input type="checkbox" id="enP" ${n.pinned?'checked':''}> Fijar arriba</span></label></div>
    <div class="modal-foot"><button class="btn" id="enX">Cancelar</button><button class="btn primary" id="enOk">Guardar</button></div>`,()=>{
    $$('[data-ent]').forEach(b=>b.onclick=()=>{type=b.dataset.ent;$$('[data-ent]').forEach(x=>x.classList.toggle('on',x===b))});
    $$('[data-ena]').forEach(b=>b.onclick=()=>{area=b.dataset.ena;$('#enPfBox').style.display=area?'none':'';$$('[data-ena]').forEach(x=>x.classList.toggle('on',x===b))});
    $('#enX').onclick=()=>closeModal();
    $('#enOk').onclick=()=>{const t=$('#enT').value.trim();if(!t)return toast('La nota está vacía','bad');Object.assign(n,{text:t,type,area,remind:val('enR'),pinned:$('#enP').checked,updated:Date.now()});if(area)delete n.pf;else n.pf=$('#enPf').value;save();closeModal(true);rerenderNotes()};
  },true);
}