
/* =========================================================
   AJUSTES Y RESPALDO
   ========================================================= */
function renderSettings(){RENDER.ajustes()}
RENDER.ajustes=function(){
  const el=$('#sec-ajustes'),f=F(),P=state.profile;let snapDate=null;try{snapDate=localStorage.getItem(SNAP_DATE)}catch(e){}
  const size=(()=>{try{return (localStorage.getItem(KEY)||'').length}catch(e){return 0}})();
  const fsize=Object.values(state.files).reduce((a,x)=>a+(x.size||0),0);
  const dark=document.documentElement.getAttribute('data-theme')==='dark';
  el.innerHTML=`
  <div class="set-grid">
    <div class="panel">
      <h3>👤 Perfil y apariencia</h3>
      <div style="display:flex;gap:14px;align-items:center"><button class="circle-btn" id="sProf" style="width:60px;height:60px">${avatarHTML()}</button>
        <div style="flex:1"><b>${esc(P.name)}</b><div class="small muted">${esc(P.role||'')}</div></div><button class="btn sm" id="sProf2">Editar perfil</button></div>
      <div class="subhead">Tus perfiles</div>
      <div class="pf-list">${PROFILES().map(p=>`<span class="pfchip" style="--pc:${p.color}">${p.emoji} ${esc(p.name)}</span>`).join('')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" id="sPfEdit">Editar perfiles</button><button class="btn sm" id="sPfAreas">Áreas de cada perfil</button>${state.meta.pfV?`<button class="btn ghost sm" id="sPfBk" title="Copia completa de tus datos guardada justo antes de crear los perfiles">⬇ Respaldo de antes de los perfiles</button>`:''}</div>
      <div class="subhead">Apariencia</div>
      <div class="seg"><button data-th="light" class="${dark?'':'on'}">☀️ Claro</button><button data-th="dark" class="${dark?'on':''}">🌙 Oscuro</button></div>
    </div>
    ${syncPanelHTML()}
    ${authPanelHTML()}
    ${notifPanelHTML()}
    <div class="panel" id="macPanel">
      <h3>🖥️ Respaldo automático en tu Mac</h3>
      ${!fsOK?`<p class="small muted" style="margin-top:0">Este navegador no permite guardar automáticamente en una carpeta. Abre DanniOS en <b>Google Chrome</b>, <b>Microsoft Edge</b> o <b>Brave</b> para activarlo. Mientras tanto usa "Descargar respaldo".</p>`
      :macDir?`<div class="small" style="line-height:1.9">
          Carpeta: <b>«${esc(macDir.name)}»</b><br>
          Estado: ${macPerm==='granted'?'<b style="color:var(--good)">Activo ✅</b>, se guarda solo cada vez que cambias algo':'<b style="color:var(--warn)">En pausa</b>: hace falta tu permiso'}<br>
          Último guardado: ${state.meta.lastMacBackup?new Date(state.meta.lastMacBackup).toLocaleString('es-CO',{dateStyle:'medium',timeStyle:'short'}):'—'}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
          ${macPerm==='granted'?'<button class="btn primary" id="mNow">Guardar ahora</button><button class="btn" id="mRest">Restaurar desde la carpeta</button>':'<button class="btn primary" id="mRe">Reactivar</button>'}
          <button class="btn" id="mPick">Cambiar carpeta</button><button class="btn ghost" id="mOff">Desactivar</button></div>`
      :`<p class="small muted" style="margin-top:0">Elige una carpeta de tu Mac y DanniOS guardará ahí una copia de todo, automáticamente, cada vez que hagas un cambio.</p>
        <button class="btn primary" id="mPick">📁 Elegir carpeta en mi Mac</button>`}
      ${fsOK?`<p class="small muted" style="margin-bottom:0">En la carpeta verás <b>DanniOS-respaldo-ULTIMO.json</b> (lo más reciente), un archivo por día de los últimos 60 días y la subcarpeta <b>Archivos</b> con tus adjuntos. 💡 Si usas los <b>avisos con DanniOS cerrado</b>, la carpeta debe estar en tu carpeta de inicio (la de la casita), no en Documentos, Escritorio, Descargas ni iCloud.</p>`:''}
    </div>
    <div class="panel">
      <h3>💾 Respaldo manual</h3>
      <p class="small muted" style="margin-top:0">Descarga un archivo con todos tus datos y adjuntos. Sirve para guardarlo donde quieras o pasar DanniOS a otro computador.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn primary" id="sExp">⬇️ Descargar respaldo</button>
        <label class="btn">⬆️ Restaurar respaldo<input type="file" id="sImp" accept=".json,application/json" hidden></label>
        <button class="btn" id="sCsv">Movimientos en CSV (Excel)</button>
      </div>
      <div class="small muted" style="margin-top:12px;line-height:1.8">
        Último respaldo: <b style="color:var(--text)">${state.meta.lastBackup?fmtLong(state.meta.lastBackup):'nunca'}</b><br>
        Datos: ${(size/1024).toFixed(1)} KB · Archivos adjuntos: ${fmtSize(fsize)} (${Object.keys(state.files).length})<br>
        Almacenamiento protegido contra borrado automático: <b id="persistLbl" style="color:var(--text)">verificando…</b><br>
        Copia automática diaria interna: ${snapDate?`del ${fmtLong(snapDate)} <button class="btn sm" id="sSnap">Restaurar esa copia</button>`:'aún no hay'}
      </div>
    </div>
    <div class="panel">
      <h3>💱 Monedas y cuentas</h3>
      <p class="small muted" style="margin-top:0">Los totales se calculan en pesos (COP). Indica a cuánto equivale cada moneda.</p>
      ${f.currencies.filter(c=>c!=='COP').map(c=>`<div class="rowline"><span style="width:50px;font-weight:600">1 ${c}</span>= <input type="number" data-rate="${c}" value="${f.rates[c]||''}" style="width:130px"> COP</div>`).join('')}
      <div class="subhead">Cuentas</div>
      ${f.accounts.map((a,i)=>`<div class="rowline"><input type="text" data-acc="${i}" value="${esc(a)}"><button class="btn ghost sm" data-accdel="${i}">✕</button></div>`).join('')}
      <div class="rowline"><input type="text" id="newAcc" placeholder="Nueva cuenta (ej: Nequi)"><button class="btn sm" id="addAcc">Añadir</button></div>
    </div>
    <div class="panel">
      <h3>🏷️ Categorías de finanzas</h3>
      <p class="small muted" style="margin-top:0">Las marcadas como "no contar" (ej. pago de tarjeta) no suman en ingresos ni gastos.</p>
      ${f.categories.map((c,i)=>`<div class="rowline"><input type="color" data-ccol="${i}" value="${c.color}"><input type="text" data-cname="${i}" value="${esc(c.name)}">
        <select data-ctype="${i}" style="width:105px">${opts([['gasto','Gasto'],['ingreso','Ingreso'],['ambos','Ambos']],c.type)}</select>
        <label class="check-line small"><input type="checkbox" data-cexc="${i}" ${c.excluded?'checked':''}> no contar</label>
        ${['otros','otros_ing'].includes(c.id)?'<span style="width:30px"></span>':`<button class="btn ghost sm" data-cdel="${i}">✕</button>`}</div>`).join('')}
      <div class="rowline"><input type="text" id="newCat" placeholder="Nueva categoría"><select id="newCatT" style="width:105px">${opts([['gasto','Gasto'],['ingreso','Ingreso']])}</select><button class="btn sm" id="addCat">Añadir</button></div>
    </div>
    <div class="panel">
      <h3>🤖 Reglas de categorización automática</h3>
      <p class="small muted" style="margin-top:0">Si la descripción de un movimiento del banco contiene alguna de estas palabras, se asigna esa categoría al importar. Separa varias palabras con <b>|</b>. Opcional: un rango de monto, para distinguir pagos con la misma descripción (por ejemplo, la cuota del crédito).</p>
      ${f.rules.map((r,i)=>`<div class="rowline"><input type="text" data-rkw="${i}" value="${esc(r.kw)}"><select data-rcat="${i}" style="max-width:170px">${opts(f.categories.map(c=>[c.id,c.name]),r.cat)}</select>
        <span class="small muted" style="display:flex;gap:4px;align-items:center">monto <input type="number" data-rmin="${i}" value="${r.min||''}" placeholder="desde" style="width:92px;padding:6px 8px"> – <input type="number" data-rmax="${i}" value="${r.max||''}" placeholder="hasta" style="width:92px;padding:6px 8px"></span>
        <button class="btn ghost sm" data-rdel="${i}">✕</button></div>`).join('')}
      <div class="rowline"><input type="text" id="newRule" placeholder="Palabras, ej: PANADERIA|PAN"><select id="newRuleC" style="max-width:170px">${opts(f.categories.map(c=>[c.id,c.name]))}</select><button class="btn sm" id="addRule">Añadir</button></div>
      <button class="btn sm" id="reapply" style="margin-top:10px">Volver a aplicar reglas a movimientos en "Otros"</button>
    </div>
    <div class="panel" style="border-color:var(--bad-line)">
      <h3 style="color:var(--bad)">Zona de peligro</h3>
      <p class="small muted" style="margin-top:0">Borra absolutamente todo lo guardado en este navegador (incluidos los archivos adjuntos). Tu acceso con clave se mantiene. Descarga un respaldo antes.</p>
      <button class="btn danger" id="wipe">Borrar todos mis datos</button>
    </div>
  </div>`;
  if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(p=>{const l=$('#persistLbl');if(l)l.textContent=p?'sí ✅':'no (el navegador no lo permitió; por eso es clave el respaldo)'});else $('#persistLbl').textContent='no disponible';
  const re=()=>{save();RENDER.ajustes()};
  $('#sProf').onclick=editProfile;$('#sProf2').onclick=editProfile;
  $('#sPfEdit').onclick=editProfiles;$('#sPfAreas').onclick=editAreas;
  if($('#sPfBk'))$('#sPfBk').onclick=async()=>{const r=await fget('respaldo_antes_de_perfiles');if(!r)return toast('No encontré ese respaldo en este navegador','bad');const u=URL.createObjectURL(r.blob),A=document.createElement('a');A.href=u;A.download='DanniOS_respaldo_antes_de_perfiles.json';A.click();setTimeout(()=>URL.revokeObjectURL(u),4000)};
  $$('[data-th]',el).forEach(b=>b.onclick=()=>{document.documentElement.setAttribute('data-theme',b.dataset.th);try{localStorage.setItem(THEMEKEY,b.dataset.th)}catch(e){}render()});
  bindAuthPanel();bindNotifPanel();bindSyncPanel();
  if($('#mPick'))$('#mPick').onclick=chooseMacFolder;
  if($('#mNow'))$('#mNow').onclick=async()=>{if(await writeMacBackup()){toast('💾 Guardado en tu Mac');RENDER.ajustes()}};
  if($('#mRest'))$('#mRest').onclick=restoreFromMac;
  if($('#mRe'))$('#mRe').onclick=reactivateMac;
  if($('#mOff'))$('#mOff').onclick=()=>{if(confirm('¿Desactivar el respaldo automático? Los archivos que ya están en la carpeta no se borran.'))disableMac()};
  $('#sExp').onclick=exportBackup;
  $('#sImp').onchange=e=>e.target.files[0]&&importBackup(e.target.files[0]);
  $('#sCsv').onclick=()=>{const rows=[['Fecha','Tipo','Monto','Moneda','Monto COP','Categoría','Cuenta','A qué corresponde','Descripción del banco']].concat(f.tx.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(t=>[t.date,t.type,t.amount,t.currency,Math.round(toCOP(t)),catOf(t.category).name,t.account,t.note||'',t.desc]));
    download(`DanniOS-movimientos-${today()}.csv`,'﻿'+rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(';')).join('\r\n'),'text/csv')};
  if($('#sSnap'))$('#sSnap').onclick=()=>{if(confirm('¿Volver a como estaban tus datos al inicio de ese día? Se perderán los cambios hechos después.')){localStorage.setItem(KEY,localStorage.getItem(SNAP));load();render();toast('Copia restaurada')}};
  $$('[data-rate]',el).forEach(i=>i.onchange=()=>{f.rates[i.dataset.rate]=parseFloat(i.value)||0;save()});
  $$('[data-acc]',el).forEach(i=>i.onchange=()=>{const old=f.accounts[i.dataset.acc],v=i.value.trim();if(!v)return re();f.accounts[i.dataset.acc]=v;f.tx.forEach(t=>{if(t.account===old)t.account=v});re()});
  $$('[data-accdel]',el).forEach(b=>b.onclick=()=>{const a=f.accounts[b.dataset.accdel];if(f.tx.some(t=>t.account===a))return toast('Esa cuenta tiene movimientos; cámbiale el nombre en vez de borrarla','bad');if(f.accounts.length<=1)return;f.accounts.splice(b.dataset.accdel,1);re()});
  $('#addAcc').onclick=()=>{const v=val('newAcc');if(v&&!f.accounts.includes(v)){f.accounts.push(v);re()}};
  $$('[data-ccol]',el).forEach(i=>i.onchange=()=>{f.categories[i.dataset.ccol].color=i.value;save()});
  $$('[data-cname]',el).forEach(i=>i.onchange=()=>{if(i.value.trim())f.categories[i.dataset.cname].name=i.value.trim();re()});
  $$('[data-ctype]',el).forEach(i=>i.onchange=()=>{f.categories[i.dataset.ctype].type=i.value;re()});
  $$('[data-cexc]',el).forEach(i=>i.onchange=()=>{f.categories[i.dataset.cexc].excluded=i.checked;save()});
  $$('[data-cdel]',el).forEach(b=>b.onclick=()=>{const c=f.categories[b.dataset.cdel],n=f.tx.filter(t=>t.category===c.id).length;
    if(!confirm(`¿Eliminar la categoría "${c.name}"?${n?` Sus ${n} movimientos pasarán a "Otros".`:''}`))return;
    f.tx.forEach(t=>{if(t.category===c.id)t.category=t.type==='ingreso'?'otros_ing':'otros'});f.categories.splice(b.dataset.cdel,1);delete f.budgets[c.id];f.rules=f.rules.filter(r=>r.cat!==c.id);re()});
  $('#addCat').onclick=()=>{const v=val('newCat');if(!v)return;
    f.categories.splice(f.categories.findIndex(c=>c.id==='otros'),0,{id:uid(),name:v,type:val('newCatT'),color:PALETTE[f.categories.length%PALETTE.length]});re()};
  $$('[data-rkw]',el).forEach(i=>i.onchange=()=>{f.rules[i.dataset.rkw].kw=i.value;save()});
  $$('[data-rcat]',el).forEach(i=>i.onchange=()=>{f.rules[i.dataset.rcat].cat=i.value;save()});
  $$('[data-rdel]',el).forEach(b=>b.onclick=()=>{f.rules.splice(b.dataset.rdel,1);re()});
  $$('[data-rmin]',el).forEach(i=>i.onchange=()=>{f.rules[i.dataset.rmin].min=parseFloat(i.value)||0;save()});
  $$('[data-rmax]',el).forEach(i=>i.onchange=()=>{f.rules[i.dataset.rmax].max=parseFloat(i.value)||0;save()});
  $('#addRule').onclick=()=>{const v=val('newRule');if(v){f.rules.unshift({kw:v,cat:val('newRuleC')});re()}};
  $('#reapply').onclick=()=>{let n=0;f.tx.forEach(t=>{if(t.category==='otros'||t.category==='otros_ing'){const c=autoCat(t.desc,t.type,t.amount);if(c!==t.category){t.category=c;n++}}});save();toast(`${n} movimientos recategorizados`)};
  $('#wipe').onclick=async()=>{if(!confirm('¿Seguro? Se borrará TODO: pacientes, salud, las niñas, contenido, finanzas, pendientes y archivos.'))return;
    if(prompt('Para confirmar escribe BORRAR')!=='BORRAR')return toast('Cancelado');
    await removeFiles(Object.keys(state.files));state=defaults();save();render();toast('Datos borrados')};
};