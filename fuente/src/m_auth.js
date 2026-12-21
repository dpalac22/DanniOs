
/* =========================================================
   ACCESO CON USUARIO Y CLAVE
   (la clave se guarda solo como "huella" PBKDF2, nunca en texto)
   ========================================================= */
const AUTHKEY='miPanel_auth', SESSKEY='miPanel_unlocked';
function getAuth(){try{return JSON.parse(localStorage.getItem(AUTHKEY)||'null')}catch(e){return null}}
function setAuth(a){a?localStorage.setItem(AUTHKEY,JSON.stringify(a)):localStorage.removeItem(AUTHKEY)}
function isUnlocked(){if(!getAuth())return true;try{return sessionStorage.getItem(SESSKEY)==='1'}catch(e){return false}}
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pbkdf2(pass,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
  return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:200000},k,256))}
async function makeSecret(pass){const salt=crypto.getRandomValues(new Uint8Array(16));return{salt:b64(salt),hash:await pbkdf2(pass,salt)}}
async function checkSecret(pass,sec){return !!sec&&(await pbkdf2(pass,unb64(sec.salt)))===sec.hash}
const normCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function newRecoveryCode(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(12));return [...r].map(x=>a[x%a.length]).join('').replace(/(.{4})(?=.)/g,'$1-')}
const pwField=(id,ph,ac)=>`<div class="pw"><input type="password" id="${id}" placeholder="${ph||''}" autocomplete="${ac||'new-password'}"><button type="button" data-eye="${id}" title="Mostrar/ocultar">👁</button></div>`;
function bindEyes(root){$$('[data-eye]',root).forEach(b=>b.onclick=()=>{const i=$('#'+b.dataset.eye);i.type=i.type==='password'?'text':'password'})}
function showRecoveryCode(code,after){
  openModal('Tu código de recuperación',`<p style="margin:0">Si algún día olvidas tu clave, con este código podrás crear una nueva. <b>Anótalo en papel o guárdalo en tus Notas</b>; no se volverá a mostrar.</p>
    <div class="code">${code}</div>
    <label class="check-line"><input type="checkbox" id="rcOk"> Ya lo anoté en un lugar seguro</label>
    <div class="modal-foot"><button class="btn primary" id="rcDone" disabled>Listo</button></div>`,()=>{
    $('#rcOk').onchange=e=>$('#rcDone').disabled=!e.target.checked;
    $('#rcDone').onclick=()=>{closeModal();after&&after()};
  });
}

let failCount=0,waitUntil=0;
const LOGIN_PHRASES=[
  'Hoy también cuenta, aunque sea un paso pequeño.',
  'Cuidar de otros empieza por cuidarte a ti.',
  'Respira. Lo importante se va ordenando.',
  'Tu calma también es productividad.',
  'No tienes que hacerlo todo hoy; solo lo siguiente.',
  'Lo que haces con amor deja huella.',
  'Descansar también es parte del plan.',
  'Un día organizado es un día más liviano.',
  'Celebra lo que ya lograste esta semana.',
  'Escucharte también es un trabajo importante.',
  'Paso a paso también se llega lejos.',
  'Hoy elige una cosa y hazla con calma.',
];
function loginArt(){
  const h=new Date().getHours(),greet=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches';
  const P=(state&&state.profile)||{name:'Danni'},doy=Math.floor((new Date()-new Date(new Date().getFullYear(),0,0))/864e5);
  const pets=((state&&state.pets&&state.pets.list)||[]).map(p=>p.name).filter(Boolean);
  return `<div class="login-art"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span>
    <div class="lbrand"><div class="logo">D</div><span>DanniOS</span></div>
    <div class="hello-wrap">
      <div class="me-av sm"><div>${P.photo?`<img src="${P.photo}" alt="">`:esc(initials(P.name))}</div></div>
      <div class="hello">${greet},<br><em>${esc(P.name||'Danni')}</em></div>
      <div class="date">${fmtLong(today())}</div>
    </div>
    <div class="quote"><span>Para hoy</span>${LOGIN_PHRASES[doy%LOGIN_PHRASES.length]}</div>
    ${pets.length?`<div class="foot">${ic('paw')} ${esc(pets.join(' y '))} te acompañan</div>`:''}
  </div>`;
}
const ifield=(icon,inner)=>`<div class="ifield">${ic(icon)}${inner}</div>`;
function showLock(mode='login'){
  closeModal();$$('.section').forEach(x=>x.innerHTML='');$('#backupBanner').innerHTML='';$('#topbar').innerHTML='';$('#side').innerHTML='';
  const a=getAuth(),ov=$('#lock');ov.classList.add('open');
  if(mode==='login'){
    ov.innerHTML=`<div class="login">${loginArt()}<div class="login-form">
      <div><h2>Bienvenida de nuevo</h2><p class="muted" style="margin:6px 0 0">Ingresa a tu espacio personal.</p></div>
      <form id="lockForm" autocomplete="on">
        <label class="field">Usuario${ifield('user','<input type="text" id="lU" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="Tu usuario">')}</label>
        <label class="field">Clave<div class="ifield pw">${ic('lock')}<input type="password" id="lP" autocomplete="current-password" placeholder="Tu clave"><button type="button" data-eye="lP" title="Mostrar/ocultar">👁</button></div></label>
        <div class="lerr" id="lErr"></div>
        <button class="btn primary" id="lGo">Entrar</button>
      </form>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        ${a.hint?`<details><summary>Ver pista</summary><div style="margin-top:6px">${esc(a.hint)}</div></details>`:'<span></span>'}
        <button class="link small" id="lForgot">¿Olvidaste tu clave?</button></div>
      <p class="small muted lfoot">🔒 Tus datos se quedan en este computador.</p>
    </div></div>`;
    bindEyes(ov);setTimeout(()=>{const f=$('#lU');if(f)f.focus()},50);
    $('#lockForm').onsubmit=async e=>{e.preventDefault();
      if(Date.now()<waitUntil){$('#lErr').textContent=`Demasiados intentos. Espera ${Math.ceil((waitUntil-Date.now())/1000)} segundos.`;return}
      $('#lGo').disabled=true;$('#lErr').textContent='';
      const okU=$('#lU').value.trim().toLowerCase()===a.user.toLowerCase(),okP=await checkSecret($('#lP').value,a.pass);
      $('#lGo').disabled=false;
      if(okU&&okP){failCount=0;unlock()}
      else{failCount++;if(failCount>=5){waitUntil=Date.now()+30000;failCount=0}
        $('#lErr').textContent='Usuario o clave incorrectos.';$('#lP').value='';$('#lP').focus()}
    };
    $('#lForgot').onclick=()=>showLock('forgot');
  }else{
    ov.innerHTML=`<div class="login">${loginArt()}<div class="login-form">
      <div><h2>Recuperar acceso</h2><p class="muted" style="margin:6px 0 0">Escribe el código de recuperación que anotaste al crear tu clave.</p></div>
      <form id="recForm">
        <label class="field">Código de recuperación${ifield('star','<input type="text" id="rC" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX">')}</label>
        <label class="field">Nueva clave<div class="ifield pw">${ic('lock')}<input type="password" id="rP1" placeholder="Mínimo 6 caracteres" autocomplete="new-password"><button type="button" data-eye="rP1">👁</button></div></label>
        <label class="field">Repite la nueva clave<div class="ifield pw">${ic('lock')}<input type="password" id="rP2" autocomplete="new-password"><button type="button" data-eye="rP2">👁</button></div></label>
        <div class="lerr" id="rErr"></div>
        <button class="btn primary">Crear nueva clave</button>
      </form>
      <button class="link small" id="rBack" style="align-self:flex-start">← Volver</button>
      <p class="small muted lfoot">¿Perdiste también el código? Tus datos no se pierden: están en los respaldos de tu Mac.</p>
    </div></div>`;
    bindEyes(ov);
    $('#rBack').onclick=()=>showLock('login');
    $('#recForm').onsubmit=async e=>{e.preventDefault();
      if(Date.now()<waitUntil){$('#rErr').textContent='Demasiados intentos. Espera unos segundos.';return}
      const p1=$('#rP1').value,p2=$('#rP2').value;
      if(p1.length<6)return $('#rErr').textContent='La clave debe tener al menos 6 caracteres.';
      if(p1!==p2)return $('#rErr').textContent='Las claves no coinciden.';
      if(!(await checkSecret(normCode($('#rC').value),a.rec))){failCount++;if(failCount>=5){waitUntil=Date.now()+30000;failCount=0}return $('#rErr').textContent='Ese código no es correcto.'}
      const code=newRecoveryCode();
      a.pass=await makeSecret(p1);a.rec=await makeSecret(normCode(code));setAuth(a);
      unlock(false);showRecoveryCode(code,()=>toast(`✅ Nueva clave creada. Tu usuario es <b>${esc(a.user)}</b>.`));
    };
  }
}
function unlock(doRender=true){
  try{sessionStorage.setItem(SESSKEY,'1')}catch(e){}
  $('#lock').classList.remove('open');$('#lock').innerHTML='';lastAct=Date.now();
  if(!started)startApp();else if(doRender)render();else render();
}
function lockNow(){try{sessionStorage.removeItem(SESSKEY)}catch(e){}showLock()}
let lastAct=Date.now();
['mousemove','keydown','click','touchstart','scroll'].forEach(ev=>addEventListener(ev,()=>lastAct=Date.now(),{passive:true}));
setInterval(()=>{const a=getAuth();if(a&&+a.lockMin>0&&isUnlocked()&&Date.now()-lastAct>a.lockMin*60000)lockNow()},15000);

function authPanelHTML(){
  const a=getAuth();
  return `<div class="panel">
    <h3>🔒 Acceso con usuario y clave</h3>
    ${a?`<div class="small" style="line-height:2">Estado: <b style="color:var(--good)">Activo ✅</b><br>Usuario: <b>${esc(a.user)}</b><br>
        Bloquear automáticamente si no la uso durante: <select id="aLock" style="padding:4px 8px">${opts([['0','Nunca'],['5','5 minutos'],['15','15 minutos'],['30','30 minutos'],['60','1 hora']],String(a.lockMin??15))}</select></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn" id="aChange">Cambiar usuario o clave</button><button class="btn" id="aRec">Nuevo código de recuperación</button><button class="btn ghost" id="aOff">Quitar acceso</button></div>`
    :`<p class="small muted" style="margin-top:0">Crea un usuario y una clave. Cada vez que abras la app tendrás que ingresarlos.</p>
      <div class="grid2"><label class="field">Usuario<input type="text" id="aU" autocomplete="username" autocapitalize="off"></label>
      <label class="field">Pista para recordar la clave (opcional)<input type="text" id="aH" placeholder="No escribas la clave aquí"></label>
      <label class="field">Clave${pwField('aP1','Mínimo 6 caracteres')}</label>
      <label class="field">Repite la clave${pwField('aP2')}</label></div>
      <button class="btn primary" id="aCreate" style="margin-top:12px">🔒 Crear acceso</button>`}
    <p class="small muted" style="margin-bottom:0">La clave impide que otra persona que use tu Mac o tu navegador entre a la app. Tus datos no quedan cifrados: así nunca los pierdes aunque olvides la clave. Los archivos de respaldo de tu carpeta los protege la contraseña de tu Mac.</p>
  </div>`;
}
function bindAuthPanel(){
  const el=$('#sec-ajustes');bindEyes(el);const a=getAuth();
  if(!a){
    $('#aCreate').onclick=async()=>{
      const u=$('#aU').value.trim(),p1=$('#aP1').value,p2=$('#aP2').value,h=$('#aH').value.trim();
      if(!u)return toast('Escribe un usuario','bad');
      if(p1.length<6)return toast('La clave debe tener al menos 6 caracteres','bad');
      if(p1!==p2)return toast('Las claves no coinciden','bad');
      if(h&&h.toLowerCase().includes(p1.toLowerCase()))return toast('La pista no puede contener la clave','bad');
      const code=newRecoveryCode();
      setAuth({user:u,pass:await makeSecret(p1),rec:await makeSecret(normCode(code)),hint:h,lockMin:15});
      try{sessionStorage.setItem(SESSKEY,'1')}catch(e){}
      showRecoveryCode(code,()=>{render();toast('🔒 Acceso creado. La próxima vez que abras la app te pedirá usuario y clave.')});
    };
    return;
  }
  $('#aLock').onchange=e=>{a.lockMin=+e.target.value;setAuth(a);toast('Guardado')};
  const askCurrent=(title,extra,onOk)=>openModal(title,`<label class="field">Clave actual${pwField('cP','','current-password')}</label>${extra}<div class="lerr" id="cErr"></div>
    <div class="modal-foot"><button class="btn" id="cCancel">Cancelar</button><button class="btn primary" id="cOk">Confirmar</button></div>`,b=>{
      bindEyes(b);$('#cCancel').onclick=closeModal;
      $('#cOk').onclick=async()=>{if(!(await checkSecret($('#cP').value,a.pass)))return $('#cErr').textContent='La clave actual no es correcta.';onOk(b)};
    });
  $('#aChange').onclick=()=>askCurrent('Cambiar usuario o clave',`
    <label class="field">Usuario<input type="text" id="nU" value="${esc(a.user)}" autocapitalize="off"></label>
    <label class="field">Nueva clave (déjala vacía para no cambiarla)${pwField('nP1')}</label>
    <label class="field">Repite la nueva clave${pwField('nP2')}</label>
    <label class="field">Pista (opcional)<input type="text" id="nH" value="${esc(a.hint||'')}"></label>`,async()=>{
      const u=$('#nU').value.trim(),p1=$('#nP1').value,p2=$('#nP2').value,h=$('#nH').value.trim();
      if(!u)return $('#cErr').textContent='Escribe un usuario.';
      if(p1&&p1.length<6)return $('#cErr').textContent='La nueva clave debe tener al menos 6 caracteres.';
      if(p1!==p2)return $('#cErr').textContent='Las claves nuevas no coinciden.';
      if(h&&p1&&h.toLowerCase().includes(p1.toLowerCase()))return $('#cErr').textContent='La pista no puede contener la clave.';
      a.user=u;a.hint=h;if(p1)a.pass=await makeSecret(p1);setAuth(a);closeModal();renderSettings();toast('✅ Datos de acceso actualizados');
    });
  $('#aRec').onclick=()=>askCurrent('Nuevo código de recuperación','<p class="small muted" style="margin:0">El código anterior dejará de funcionar.</p>',async()=>{
      const code=newRecoveryCode();a.rec=await makeSecret(normCode(code));setAuth(a);showRecoveryCode(code)});
  $('#aOff').onclick=()=>askCurrent('Quitar usuario y clave','<p class="small muted" style="margin:0">La app volverá a abrirse sin pedir clave. Tus datos no se tocan.</p>',()=>{
      setAuth(null);closeModal();render();toast('Acceso con clave desactivado')});
}
