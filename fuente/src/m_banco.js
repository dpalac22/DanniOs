
/* =========================================================
   BANCO TERAPÉUTICO (profesional)
   ========================================================= */
RENDER.banco=function(){
  const el=$('#sec-banco'),B=state.therapy,q=ui.resQ.toLowerCase();
  const items=B.items.filter(x=>(!ui.topic||x.topic===ui.topic)&&(!q||(x.title+' '+(x.tags||'')+' '+(x.desc||'')+' '+(x.files||[]).map(id=>(state.files[id]||{}).name).join(' ')).toLowerCase().includes(q)))
    .sort((a,b)=>(b.created||0)-(a.created||0));
  const size=Object.values(state.files).reduce((a,f)=>a+(f.size||0),0);
  el.innerHTML=`
  <div class="bank">
    <div class="panel" style="padding:12px">
      <div class="subhead" style="margin:4px 8px 8px">Temas</div>
      <button class="topic ${!ui.topic?'on':''}" data-tp=""><span>Todos los recursos</span><span>${B.items.length}</span></button>
      ${B.topics.map(t=>`<button class="topic ${ui.topic===t?'on':''}" data-tp="${esc(t)}"><span>${esc(t)}</span><span>${B.items.filter(x=>x.topic===t).length||''}</span></button>`).join('')}
      <div style="display:flex;gap:6px;margin-top:10px"><input type="text" id="tpNew" placeholder="Nuevo tema" style="flex:1;padding:7px 9px"><button class="btn sm" id="tpAdd">${ic('plus')}</button></div>
      ${ui.topic?`<div style="display:flex;gap:6px;margin-top:8px"><button class="btn ghost sm" id="tpRen">Renombrar tema</button><button class="btn ghost sm" id="tpDel">Eliminar tema</button></div>`:''}
    </div>
    <div>
      <div class="toolbar" style="margin-top:0">
        <input type="search" id="resQ" placeholder="Buscar por título, etiqueta o archivo…" value="${esc(ui.resQ)}" style="flex:1;min-width:200px">
        <button class="btn primary" id="resAdd">${ic('plus')} Nuevo recurso</button>
      </div>
      <div class="dropzone" id="dz">${ic('clip')} Arrastra aquí tus archivos (PDF, Word, imágenes, audios…) para crear un recurso${ui.topic?` en <b>${esc(ui.topic)}</b>`:''}, o <label class="link" style="cursor:pointer">elígelos<input type="file" id="dzIn" multiple hidden></label>.</div>
      <div class="res-grid" style="margin-top:14px">
        ${items.map(x=>{const f=(x.files||[]).map(id=>state.files[id]).filter(Boolean),main=f[0];
          return `<div class="panel res" data-res="${x.id}">
            <div style="display:flex;gap:12px;align-items:center"><span class="ftype" style="--c:${main?fileColor(main.name):x.url?'#2f6bff':'#94a3b8'}">${main?esc(extOf(main.name).slice(0,4).toUpperCase()):x.url?'WEB':'NOTA'}</span>
              <div style="min-width:0"><div style="font-weight:600;line-height:1.3">${esc(x.title)}</div><span class="pill" style="margin-top:4px">${esc(x.topic)}</span></div></div>
            ${x.desc?`<div class="desc">${esc(x.desc)}</div>`:''}
            ${x.tags?`<div class="chips">${x.tags.split(',').map(s=>s.trim()).filter(Boolean).map(s=>`<span class="chip">#${esc(s)}</span>`).join('')}</div>`:''}
            <div style="display:flex;gap:6px;margin-top:auto;flex-wrap:wrap;align-items:center">
              ${main?`<button class="btn sm" data-ro="${x.id}">Abrir</button>`:''}${x.url?`<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">Enlace ↗</a>`:''}
              <span class="small muted" style="margin-left:auto">${f.length?`${f.length} archivo${f.length>1?'s':''}`:''}</span></div>
          </div>`}).join('')}
      </div>
      ${items.length?'':`<div class="empty" style="padding:40px">${B.items.length?'No hay recursos con ese filtro.':'Tu banco está vacío. Agrega fichas, psicoeducación, ejercicios, escalas, formatos…'}</div>`}
      <p class="small muted">Archivos guardados en este navegador: ${fmtSize(size)}. Se copian también a tu carpeta de respaldo del Mac (subcarpeta <b>Archivos</b>).</p>
    </div>
  </div>`;
  $$('[data-tp]',el).forEach(b=>b.onclick=()=>{ui.topic=b.dataset.tp;RENDER.banco()});
  $('#tpAdd').onclick=()=>{const v=val('tpNew');if(v&&!B.topics.includes(v)){B.topics.push(v);ui.topic=v;save();RENDER.banco()}};
  $('#tpNew').onkeydown=e=>{if(e.key==='Enter')$('#tpAdd').click()};
  if($('#tpRen'))$('#tpRen').onclick=()=>{const n=prompt('Nuevo nombre del tema',ui.topic);if(!n||!n.trim()||B.topics.includes(n.trim()))return;const o=ui.topic;B.topics[B.topics.indexOf(o)]=n.trim();B.items.forEach(x=>{if(x.topic===o)x.topic=n.trim()});ui.topic=n.trim();save();RENDER.banco()};
  if($('#tpDel'))$('#tpDel').onclick=()=>{const n=B.items.filter(x=>x.topic===ui.topic).length;if(n)return toast(`Ese tema tiene ${n} recursos. Muévelos a otro tema antes de eliminarlo.`,'bad');if(!confirm('¿Eliminar este tema?'))return;B.topics=B.topics.filter(t=>t!==ui.topic);ui.topic='';save();RENDER.banco()};
  $('#resQ').oninput=e=>{ui.resQ=e.target.value;clearTimeout(window._rq);window._rq=setTimeout(()=>{RENDER.banco();const f=$('#resQ');f.focus();f.setSelectionRange(f.value.length,f.value.length)},300)};
  $('#resAdd').onclick=()=>editResource(null);
  const dz=$('#dz');
  dz.ondragover=e=>{e.preventDefault();dz.classList.add('over')};dz.ondragleave=()=>dz.classList.remove('over');
  dz.ondrop=e=>{e.preventDefault();dz.classList.remove('over');if(e.dataTransfer.files.length)editResource(null,[...e.dataTransfer.files])};
  $('#dzIn').onchange=e=>e.target.files.length&&editResource(null,[...e.target.files]);
  $$('[data-res]',el).forEach(c=>c.onclick=e=>{if(e.target.closest('button,a'))return;editResource(c.dataset.res)});
  $$('[data-ro]',el).forEach(b=>b.onclick=()=>{const x=B.items.find(i=>i.id===b.dataset.ro);openFile(x.files.find(id=>state.files[id]))});
};
function editResource(id,dropped){
  const B=state.therapy,isNew=!id,x=isNew?{title:dropped&&dropped.length===1?dropped[0].name.replace(/\.[^.]+$/,''):'',topic:ui.topic||B.topics[0],tags:'',desc:'',url:'',files:[]}:B.items.find(i=>i.id===id);
  let att;
  openModal(isNew?'Nuevo recurso terapéutico':'Recurso terapéutico',`
    <label class="field">Título<input type="text" id="bT" value="${esc(x.title)}" placeholder="Ej: Registro de pensamientos automáticos"></label>
    <div class="grid2"><label class="field">Tema<select id="bTp">${opts(B.topics,x.topic)}</select></label>
      <label class="field">Etiquetas (separadas por coma)<input type="text" id="bTg" value="${esc(x.tags)}" placeholder="TCC, adultos, tarea para casa"></label></div>
    <label class="field">Descripción / cómo lo uso<textarea id="bD">${esc(x.desc)}</textarea></label>
    <label class="field">Enlace (opcional)<input type="url" id="bU" value="${esc(x.url)}" placeholder="https://…"></label>
    <div class="field">Archivos<div id="bF"></div></div>
    <div class="modal-foot"><div class="left">${isNew?'':'<button class="btn danger" id="bDel">Eliminar</button>'}</div><button class="btn" id="bX">Cancelar</button><button class="btn primary" id="bOk">Guardar</button></div>`,async()=>{
    att=attachEditor($('#bF'),x.files);
    if(dropped&&dropped.length)await att.addNow(dropped);
    $('#bX').onclick=()=>closeModal();
    $('#bOk').onclick=async()=>{const v={title:val('bT'),topic:val('bTp'),tags:val('bTg'),desc:$('#bD').value.trim(),url:val('bU'),files:att.ids};
      if(!v.title)return toast('Ponle un título al recurso','bad');
      if(v.url&&!/^https?:\/\//i.test(v.url))v.url='https://'+v.url;
      await att.commit();if(isNew)B.items.push({id:uid(),created:Date.now(),...v});else Object.assign(x,v);save();closeModal(true);RENDER.banco()};
    if(!isNew)$('#bDel').onclick=async()=>{if(!confirm('¿Eliminar este recurso y sus archivos?'))return;await removeFiles(x.files);B.items=B.items.filter(i=>i!==x);save();closeModal(true);RENDER.banco()};
  },true,()=>att&&att.rollback());
}