/* =========================================================
   SINCRONIZACIÓN ENTRE DISPOSITIVOS (tu propio Google Drive)
   - Tus datos viajan CIFRADOS (AES-256) con tu clave de sincronización:
     Google solo guarda un archivo ilegible en una carpeta oculta de tu Drive.
   - No hay servidores de DanniOS: cada dispositivo habla directo con tu Drive.
   - Los cambios de cada dispositivo se combinan (no se pisan).
   ========================================================= */
const SYNCKEY='dannios_sync', SYNCBASE='dannios_sync_base', SYNCPKCE='dannios_sync_pkce';
const SYNC_FILE='dannios-datos.json', SYNC_SCOPE='https://www.googleapis.com/auth/drive.appdata';
// datos que son de cada dispositivo y no se comparten
const SYNC_LOCAL=['meta.lastMacBackup','meta.lastMacQueue','meta.lastSync','settings.notif.mac'];
let syncTok=null, syncBusy=false, syncTimer=null, syncApplying=false, syncErrShown=0, syncLastErr='';

const SY=()=>{try{return JSON.parse(localStorage.getItem(SYNCKEY)||'null')}catch(e){return null}};
const setSY=c=>{c?localStorage.setItem(SYNCKEY,JSON.stringify(c)):localStorage.removeItem(SYNCKEY)};
const syncOn=()=>{const c=SY();return !!(c&&c.rt&&c.k&&c.on!==false)};
const isWeb=()=>location.protocol==='https:'||location.hostname==='localhost';
const syncRedirect=()=>location.origin+location.pathname;

/* ---------- base64 seguro para textos grandes ---------- */
function sb64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
function sunb64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
const b64url=u8=>sb64(u8).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');

/* ---------- cifrado ---------- */
async function syncDerive(pass,salt){
  const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:250000},k,256));
}
const aesKey=raw=>crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
async function seal(raw,text){const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aesKey(raw),new TextEncoder().encode(text)));return{iv:sb64(iv),ct:sb64(ct)}}
async function unseal(raw,o){const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:sunb64(o.iv)},await aesKey(raw),sunb64(o.ct));return new TextDecoder().decode(pt)}

/* ---------- Google: permisos ---------- */
async function syncConnectGoogle(cid,cs,mode){
  const v=b64url(crypto.getRandomValues(new Uint8Array(32)));
  const ch=b64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))));
  localStorage.setItem(SYNCPKCE,JSON.stringify({v,cid,cs,t:Date.now(),mode:mode||'drive'}));
  const cal=mode==='cal'||(SY()&&SY().cal);
  const p=new URLSearchParams({client_id:cid,redirect_uri:syncRedirect(),response_type:'code',scope:SYNC_SCOPE+(cal?' '+CAL_SCOPE:''),access_type:'offline',prompt:'consent',include_granted_scopes:'true',code_challenge:ch,code_challenge_method:'S256',state:mode==='cal'?'dannios-cal':'dannios-sync'});
  location.href='https://accounts.google.com/o/oauth2/v2/auth?'+p;
}
async function tokenReq(params){
  const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(params)});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error_description||j.error||('Google respondió '+r.status));return j;
}
async function syncToken(){
  if(syncTok&&syncTok.exp>Date.now()+60e3)return syncTok.t;
  const c=SY();if(!c||!c.rt)throw new Error('no conectado');
  const j=await tokenReq({client_id:c.cid,client_secret:c.cs,refresh_token:c.rt,grant_type:'refresh_token'});
  syncTok={t:j.access_token,exp:Date.now()+(j.expires_in||3600)*1000};return syncTok.t;
}
/* al volver de Google con ?code=… */
async function syncHandleReturn(){
  const q=new URLSearchParams(location.search),st=q.get('state');if(st!=='dannios-sync'&&st!=='dannios-cal')return false;
  history.replaceState(null,'',syncRedirect()+location.hash);
  if(q.get('error')){toast('No se conectó con Google: '+esc(q.get('error')),'bad');return true}
  let pk=null;try{pk=JSON.parse(localStorage.getItem(SYNCPKCE)||'null')}catch(e){}
  localStorage.removeItem(SYNCPKCE);
  if(!pk||!q.get('code')){toast('No pude terminar la conexión con Google. Inténtalo de nuevo.','bad');return true}
  try{
    const j=await tokenReq({code:q.get('code'),client_id:pk.cid,client_secret:pk.cs,redirect_uri:syncRedirect(),grant_type:'authorization_code',code_verifier:pk.v});
    if(!j.refresh_token)throw new Error('Google no entregó el permiso permanente. Inténtalo de nuevo.');
    syncTok={t:j.access_token,exp:Date.now()+(j.expires_in||3600)*1000};
    if(st==='dannios-cal'){
      const c=SY();if(!c||!c.k)throw new Error('Primero conecta Google Drive en este dispositivo.');
      if(!String(j.scope||'').includes('calendar.app.created'))throw new Error('No marcaste el permiso de Google Calendar. Inténtalo de nuevo y deja marcadas todas las casillas.');
      c.rt=j.refresh_token;c.cal=true;c.credT=Date.now();setSY(c);
      toast('📅 Conectando Google Calendar… estoy creando tus 4 calendarios DanniOS.','',6000);
      await syncNow({force:true});const r=await gcalRun({manual:true});
      if(started)render();
      if(r)toast('📅 ¡Listo! Google Calendar quedó conectado. Tus otros dispositivos lo reciben solos.','',9000);
      return true;
    }
    setSY({cid:pk.cid,cs:pk.cs,rt:j.refresh_token,on:false});
    syncAskPass(true);
  }catch(e){toast('No pude terminar la conexión con Google: '+esc(e.message),'bad')}
  return true;
}

/* ---------- Drive: carpeta oculta de la app ---------- */
async function gd(url,opt={}){
  const t=await syncToken();opt.headers={...(opt.headers||{}),Authorization:'Bearer '+t};
  const r=await fetch(url,opt);if(r.status===401){syncTok=null}
  if(!r.ok)throw new Error('Google Drive respondió '+r.status);return r;
}
async function driveFind(){
  const r=await gd('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,modifiedTime)&q='+encodeURIComponent(`name='${SYNC_FILE}'`));
  const j=await r.json();return (j.files||[])[0]||null;
}
async function drivePull(){const f=await driveFind();if(!f)return null;const r=await gd(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`);return{id:f.id,doc:await r.json()}}
async function drivePush(id,doc){
  const body=JSON.stringify(doc);
  if(id){await gd(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`,{method:'PATCH',headers:{'Content-Type':'application/json'},body});return id}
  const bd='dannios'+Date.now();
  const mp=`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:SYNC_FILE,parents:['appDataFolder']})}\r\n--${bd}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${bd}--`;
  const r=await gd('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body:mp});
  return (await r.json()).id;
}

/* ---------- combinar cambios de varios dispositivos (3 vías) ---------- */
const sEq=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
const isO=x=>x&&typeof x==='object'&&!Array.isArray(x);
const itemKey=x=>isO(x)&&x.id!=null?'#'+x.id:'='+JSON.stringify(x);
function merge3(b,l,r){
  if(sEq(l,r))return l;
  if(sEq(b,l))return r;
  if(sEq(b,r))return l;
  if(isO(l)&&isO(r)){
    const B=isO(b)?b:{},o={};
    for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const v=merge3(B[k],l[k],r[k]);if(v!==undefined)o[k]=v}
    return o;
  }
  if(Array.isArray(l)&&Array.isArray(r)){
    const B=new Map((Array.isArray(b)?b:[]).map(x=>[itemKey(x),x])),L=new Map(l.map(x=>[itemKey(x),x])),R=new Map(r.map(x=>[itemKey(x),x]));
    const out=[],seen=new Set();
    const add=k=>{if(seen.has(k))return;seen.add(k);const v=merge3(B.get(k),L.get(k),R.get(k));if(v!==undefined)out.push(v)};
    l.forEach(x=>add(itemKey(x)));r.forEach(x=>add(itemKey(x)));
    return out;
  }
  return l===undefined?r:l; // el mismo dato cambió en los dos: gana este dispositivo
}
function pathGet(o,p){return p.split('.').reduce((a,k)=>a==null?undefined:a[k],o)}
function pathSet(o,p,v){const ks=p.split('.'),last=ks.pop();let a=o;for(const k of ks){if(!isO(a[k]))a[k]={};a=a[k]}if(v===undefined)delete a[last];else a[last]=v}
function stripLocal(s){const c=JSON.parse(JSON.stringify(s||{}));SYNC_LOCAL.forEach(p=>pathSet(c,p,undefined));return c}
const isPristine=s=>!((s.tasks&&s.tasks.items||[]).length||(s.finance&&s.finance.tx||[]).length||(s.notes&&s.notes.items||[]).length||(s.content&&s.content.posts||[]).length||(s.personal&&s.personal.appts||[]).length);

/* ---------- sincronizar ---------- */
async function syncNow(opts={}){
  if(!syncOn()||syncBusy)return false;
  if(!opts.force&&document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&document.activeElement.closest('#modal')){scheduleSync(8000);return false}
  syncBusy=true;syncPaint('…');
  try{
    const c=SY();const raw=sunb64(c.k);
    const remote=await drivePull();
    const local=stripLocal(state);
    let base=null;try{base=JSON.parse(localStorage.getItem(SYNCBASE)||'null')}catch(e){}
    let merged=local,remoteData=null;
    if(remote&&remote.doc&&remote.doc.ct){
      try{remoteData=JSON.parse(await unseal(raw,remote.doc))}catch(e){throw new Error('clave')}
      if(remote.doc.cred&&(+remote.doc.credT||0)>(+c.credT||0)){try{const cr=JSON.parse(await unseal(raw,remote.doc.cred));Object.assign(c,{cid:cr.cid,cs:cr.cs,rt:cr.rt,cal:!!cr.cal,credT:+remote.doc.credT});setSY(c);syncTok=null;if(c.cal)scheduleGcal(3000)}catch(e){}}
      merged=merge3(base||{},local,remoteData);
    }
    const changedHere=!sEq(merged,local), changedThere=!remoteData||!sEq(merged,remoteData)||(+c.credT||0)>(+(remote&&remote.doc&&remote.doc.credT)||0);
    if(changedHere){
      const keep={};SYNC_LOCAL.forEach(p=>keep[p]=pathGet(state,p));
      const next=JSON.parse(JSON.stringify(merged));SYNC_LOCAL.forEach(p=>pathSet(next,p,keep[p]));
      syncApplying=true;
      try{localStorage.setItem(KEY,JSON.stringify(next));load();if(started)render()}finally{syncApplying=false}
    }
    if(changedThere){
      const sealed=await seal(raw,JSON.stringify(merged));
      const doc={v:1,app:'DanniOS',salt:c.s,iv:sealed.iv,ct:sealed.ct,at:new Date().toISOString(),by:c.dev||''};
      if(c.credT){doc.credT=c.credT;doc.cred=await seal(raw,JSON.stringify({cid:c.cid,cs:c.cs,rt:c.rt,cal:!!c.cal}))}
      else if(remote&&remote.doc&&remote.doc.cred){doc.credT=remote.doc.credT;doc.cred=remote.doc.cred}
      await drivePush(remote&&remote.id,doc);
    }
    localStorage.setItem(SYNCBASE,JSON.stringify(merged));
    c.last=Date.now();c.err='';setSY(c);syncLastErr='';syncErrShown=0;
    syncPaint();if(changedHere)scheduleGcal(4000);
    return {changedHere,changedThere};
  }catch(e){
    syncLastErr=e.message==='clave'?'La clave de sincronización no coincide con la de tus otros dispositivos.':(!navigator.onLine?'Sin internet: se sincroniza cuando vuelva la conexión.':e.message);
    const c=SY();if(c){c.err=syncLastErr;setSY(c)}
    if(e.message==='clave'||Date.now()-syncErrShown>30*60e3){if(navigator.onLine)toast('☁️ No se pudo sincronizar: '+esc(syncLastErr),'bad');syncErrShown=Date.now()}
    syncPaint();return false;
  }finally{syncBusy=false}
}
function scheduleSync(ms=4000){if(!syncOn()||syncApplying)return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncNow(),ms);if(typeof scheduleGcal==='function')scheduleGcal(ms+6000)}
function syncBoot(){
  syncHandleReturn().then(handled=>{if(!handled&&syncOn())syncNow({force:true})});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')scheduleSync(500);else if(syncOn())syncNow({force:true})});
  window.addEventListener('online',()=>scheduleSync(1000));
  setInterval(()=>{if(syncOn()&&document.visibilityState==='visible')syncNow()},60e3);
}

/* ---------- clave de sincronización ---------- */
function syncAskPass(fresh){
  openModal('🔐 Tu clave de sincronización',`
    <p class="small" style="margin-top:0;line-height:1.6">Con esta clave se cifran tus datos antes de llegar a Google Drive. <b>Debe ser la misma en todos tus dispositivos.</b> Si es la primera vez, invéntala ahora y guárdala en un lugar seguro: si la olvidas, tus otros dispositivos no podrán leer la copia (tus datos de este dispositivo no se pierden).</p>
    <label class="lbl">Clave (mínimo 8 caracteres)</label><input type="password" id="syP" autocomplete="new-password">
    <label class="lbl">Repítela</label><input type="password" id="syP2" autocomplete="new-password">
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn" id="syCancel">Cancelar</button><button class="btn primary" id="syOk">Guardar y sincronizar</button></div>`,
  m=>{
    $('#syCancel').onclick=()=>{if(fresh){setSY(null)}closeModal()};
    $('#syOk').onclick=async()=>{
      const p=$('#syP').value,p2=$('#syP2').value;
      if(p.length<8)return toast('La clave debe tener al menos 8 caracteres','bad');
      if(p!==p2)return toast('Las dos claves no son iguales','bad');
      $('#syOk').disabled=true;$('#syOk').textContent='Conectando…';
      try{await syncSetPass(p);closeModal(true)}catch(e){$('#syOk').disabled=false;$('#syOk').textContent='Guardar y sincronizar';toast(esc(e.message),'bad')}
    };
  });
}
async function syncSetPass(pass){
  const c=SY();if(!c||!c.rt)throw new Error('Primero conecta tu cuenta de Google.');
  syncTok=null;
  const remote=await drivePull();
  let salt;
  if(remote&&remote.doc&&remote.doc.salt){
    salt=sunb64(remote.doc.salt);const raw=await syncDerive(pass,salt);
    let data;try{data=JSON.parse(await unseal(raw,remote.doc))}catch(e){throw new Error('Esa no es la clave que usaste en tus otros dispositivos. Escríbela de nuevo.')}
    c.k=sb64(raw);c.s=remote.doc.salt;
    if(isPristine(state)){ // dispositivo nuevo: trae todo de Drive
      localStorage.setItem(SYNCBASE,JSON.stringify(data));
      const keep={};SYNC_LOCAL.forEach(p=>keep[p]=pathGet(state,p));
      SYNC_LOCAL.forEach(p=>pathSet(data,p,keep[p]));
      localStorage.setItem(KEY,JSON.stringify(data));load();
    } else localStorage.removeItem(SYNCBASE);
  }else{
    salt=crypto.getRandomValues(new Uint8Array(16));c.k=sb64(await syncDerive(pass,salt));c.s=sb64(salt);
    localStorage.removeItem(SYNCBASE);
  }
  c.on=true;c.dev=c.dev||syncDevName();setSY(c);
  const r=await syncNow({force:true});
  render();
  toast(r!==false?'☁️ ¡Listo! Este dispositivo ya se sincroniza solo con tus otros dispositivos.':'Se guardó la conexión, pero la primera sincronización falló. Revisa tu internet.',r!==false?'':'bad',8000);
}
function syncDevName(){const u=navigator.userAgent;return /iPhone/.test(u)?'iPhone':/iPad|Macintosh.*Mobile/.test(u)&&'ontouchend' in document?'iPad':/Mac/.test(u)?'Mac':/Android/.test(u)?'Android':/Windows/.test(u)?'Windows':'Otro'}

/* ---------- código para vincular otro dispositivo ---------- */
async function syncMakeCode(pass){
  const c=SY();const salt=crypto.getRandomValues(new Uint8Array(16));
  const raw=await syncDerive(pass,salt);
  if(c.s){const test=await syncDerive(pass,sunb64(c.s));if(sb64(test)!==c.k)throw new Error('Esa no es tu clave de sincronización.')}
  const sealed=await seal(raw,JSON.stringify({cid:c.cid,cs:c.cs,rt:c.rt,cal:!!c.cal,credT:c.credT||0}));
  return 'DANNIOS-'+sb64(new TextEncoder().encode(JSON.stringify({s:sb64(salt),iv:sealed.iv,ct:sealed.ct})));
}
async function syncUseCode(code,pass){
  code=String(code||'').replace(/\s+/g,'');if(!code.startsWith('DANNIOS-'))throw new Error('Ese no parece un código de DanniOS. Cópialo completo.');
  let o;try{o=JSON.parse(new TextDecoder().decode(sunb64(code.slice(8))))}catch(e){throw new Error('El código está incompleto. Cópialo completo otra vez.')}
  let cred;try{cred=JSON.parse(await unseal(await syncDerive(pass,sunb64(o.s)),o))}catch(e){throw new Error('La clave no coincide con la de tu otro dispositivo.')}
  setSY({cid:cred.cid,cs:cred.cs,rt:cred.rt,cal:!!cred.cal,credT:cred.credT||0,on:false});
  await syncSetPass(pass);
}

/* ---------- panel en Ajustes ---------- */
function syncAgo(t){if(!t)return'nunca';const m=Math.round((Date.now()-t)/60e3);return m<1?'hace un momento':m<60?`hace ${m} min`:new Date(t).toLocaleString('es-CO',{dateStyle:'medium',timeStyle:'short'})}
function syncPaint(busy){
  const el=document.getElementById('syncDot');if(el){const c=SY();el.textContent=busy?'☁️ …':!syncOn()?'':c&&c.err?'☁️ ⚠️':'☁️ ✓';el.title=busy?'Sincronizando…':c&&c.err?c.err:'Sincronizado '+syncAgo(c&&c.last)}
  const st=document.getElementById('syncStat');if(st)st.innerHTML=syncStatHTML();
}
function syncStatHTML(){const c=SY();if(!syncOn())return'';
  return c.err?`<b style="color:var(--warn)">⚠️ ${esc(c.err)}</b>`:`<b style="color:var(--good)">✅ Sincronizado</b> ${syncAgo(c.last)}`}
function syncPanelHTML(){
  const c=SY();
  if(syncOn())return `<div class="panel" id="syncPanel"><h3>☁️ Tus dispositivos</h3>
    <p class="small" style="margin-top:0;line-height:1.8">Este dispositivo (<b>${esc(c.dev||syncDevName())}</b>) se sincroniza solo con tu Google Drive, cifrado con tu clave.<br>Estado: <span id="syncStat">${syncStatHTML()}</span></p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary sm" id="syNow">🔄 Sincronizar ahora</button><button class="btn sm" id="syCode">📲 Agregar otro dispositivo</button><button class="btn ghost sm" id="syOff">Desconectar este dispositivo</button></div>
    <p class="small muted">Se sincronizan todos tus datos. Las fotos y archivos adjuntos se quedan en el dispositivo donde los agregaste.</p>
    ${gcPanelHTML()}</div>`;
  return `<div class="panel" id="syncPanel"><h3>☁️ Tus dispositivos</h3>
    <p class="small" style="margin-top:0;line-height:1.6">Ten DanniOS en tu Mac, iPhone y iPad con la misma información. Tus datos se guardan <b>cifrados</b> en una carpeta oculta de <b>tu</b> Google Drive y cada dispositivo se pone al día solo.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${isWeb()?'<button class="btn primary sm" id="syGo">Conectar con Google Drive</button>':''}<button class="btn sm" id="syHave">📲 Tengo un código de otro dispositivo</button></div>
    ${isWeb()?'':'<p class="small muted" style="margin-bottom:0">La conexión con Google se hace desde la dirección web de DanniOS. Aquí puedes usar un código creado en otro dispositivo ya conectado.</p>'}</div>`;
}
function bindSyncPanel(){
  bindGcPanel();
  if($('#syNow'))$('#syNow').onclick=async()=>{const r=await syncNow({force:true});if(r)toast(r.changedHere?'☁️ Listo: trajimos cambios de tus otros dispositivos':'☁️ Todo al día')};
  if($('#syOff'))$('#syOff').onclick=()=>{if(!confirm('¿Desconectar este dispositivo? Tus datos se quedan aquí y en tus otros dispositivos; solo dejará de sincronizarse.'))return;setSY(null);localStorage.removeItem(SYNCBASE);RENDER.ajustes();syncPaint();toast('Este dispositivo ya no se sincroniza')};
  if($('#syCode'))$('#syCode').onclick=()=>openModal('📲 Agregar otro dispositivo',`
    <ol class="small" style="line-height:1.7;padding-left:18px;margin-top:0">
      <li>En el otro dispositivo abre la dirección de DanniOS (y si es iPhone o iPad, agrégala a la pantalla de inicio y ábrela desde ahí).</li>
      <li>Ve a <b>Ajustes → Tus dispositivos → Tengo un código</b>.</li>
      <li>Escribe aquí tu clave de sincronización y pulsa <b>Crear código</b>. Cópialo y pégalo allá. En aparatos Apple, lo que copias en uno se puede pegar en el otro.</li></ol>
    <label class="lbl">Tu clave de sincronización</label><input type="password" id="syCP">
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn primary" id="syCMake">Crear código</button></div>
    <div id="syCOut"></div>`,()=>{
      $('#syCMake').onclick=async()=>{try{const code=await syncMakeCode($('#syCP').value);
        $('#syCOut').innerHTML=`<label class="lbl">Tu código (no lo compartas con nadie)</label><textarea id="syCTxt" rows="4" readonly style="width:100%;font-size:11px">${code}</textarea><button class="btn primary sm" id="syCCopy" style="margin-top:8px">📋 Copiar código</button>`;
        $('#syCCopy').onclick=async()=>{try{await navigator.clipboard.writeText(code);toast('📋 Código copiado')}catch(e){$('#syCTxt').select();document.execCommand('copy');toast('📋 Código copiado')}};
      }catch(e){toast(esc(e.message),'bad')}};
    });
  if($('#syHave'))$('#syHave').onclick=()=>openModal('📲 Vincular este dispositivo',`
    <p class="small" style="margin-top:0">En tu dispositivo ya conectado ve a <b>Ajustes → Tus dispositivos → Agregar otro dispositivo</b>, crea el código y pégalo aquí.</p>
    <label class="lbl">Código</label><textarea id="syHC" rows="4" style="width:100%;font-size:11px" placeholder="DANNIOS-…"></textarea>
    <label class="lbl">Tu clave de sincronización</label><input type="password" id="syHP">
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn primary" id="syHOk">Vincular</button></div>`,()=>{
      $('#syHOk').onclick=async()=>{$('#syHOk').disabled=true;$('#syHOk').textContent='Vinculando…';
        try{await syncUseCode($('#syHC').value,$('#syHP').value);closeModal(true)}catch(e){setSY(null);$('#syHOk').disabled=false;$('#syHOk').textContent='Vincular';toast(esc(e.message),'bad')}};
    });
  if($('#syGo'))$('#syGo').onclick=()=>openModal('☁️ Conectar con Google Drive',`
    <p class="small" style="margin-top:0;line-height:1.6">Pega los dos datos de tu proyecto de Google (te expliqué en el chat cómo crearlos). Solo se hace <b>una vez</b>: tus otros dispositivos se vinculan con un código.</p>
    <label class="lbl">ID de cliente</label><input id="syCid" placeholder="…apps.googleusercontent.com" autocomplete="off">
    <label class="lbl">Secreto de cliente</label><input id="syCs" placeholder="GOCSPX-…" autocomplete="off">
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn primary" id="syCOk">Continuar con Google</button></div>`,()=>{
      $('#syCOk').onclick=()=>{const cid=$('#syCid').value.trim(),cs=$('#syCs').value.trim();
        if(!/apps\.googleusercontent\.com$/.test(cid))return toast('El ID de cliente termina en «apps.googleusercontent.com». Revísalo.','bad');
        if(cs.length<10)return toast('Falta el secreto de cliente','bad');
        syncConnectGoogle(cid,cs)};
    });
}
