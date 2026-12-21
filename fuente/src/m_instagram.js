
/* =========================================================
   INSTAGRAM · conexión con la API oficial (Instagram API con inicio de sesión de Instagram)
   - La clave de acceso se guarda SOLO en este navegador (no va en los respaldos).
   - Se renueva sola cada vez que abres DanniOS (vence si pasan 60 días sin abrirlo).
   ========================================================= */
const IG_BASE='https://graph.instagram.com',IG_TOKKEY='dannios_ig_tokens';
const IG=()=>{state.instagram=state.instagram||{accounts:[],posts:{},followersHist:{},dailyNew:{},metricSets:{}};return state.instagram};
function igTokens(){try{return JSON.parse(localStorage.getItem(IG_TOKKEY)||'{}')}catch(e){return{}}}
function igSetToken(id,tok){const t=igTokens();if(tok)t[id]=tok;else delete t[id];try{localStorage.setItem(IG_TOKKEY,JSON.stringify(t))}catch(e){}}
const igTok=id=>igTokens()[id];
async function igFetch(url){
  let r;try{r=await fetch(url)}catch(e){throw Object.assign(new Error('No hay conexión con Instagram. Revisa tu internet.'),{net:true})}
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.error){const e=j.error||{};throw Object.assign(new Error(e.message||('Error '+r.status)),{code:e.code,sub:e.error_subcode,type:e.type})}
  return j;
}
function igUrl(path,params,token){const u=new URL(IG_BASE+path);Object.entries({...params,access_token:token}).forEach(([k,v])=>u.searchParams.set(k,v));return u.toString()}
const igGet=(path,params,token)=>igFetch(igUrl(path,params,token));
function igErrText(e){
  if(e.net)return e.message;
  if(e.code===190)return 'La clave de acceso venció o no es válida. Genera una nueva en Meta for Developers y vuelve a conectar la cuenta.';
  if(e.code===4||e.code===17||e.code===32||e.code===613)return 'Instagram pidió esperar un poco (límite de consultas). Intenta de nuevo en una hora.';
  if(e.code===10||e.code===200)return 'Falta un permiso. Al generar la clave, acepta los permisos de información básica y de estadísticas (insights).';
  return e.message||'Error desconocido';
}
const igParseTs=s=>new Date(String(s).replace(/([+-]\d\d)(\d\d)$/,'$1:$2'));
const IG_FMT=p=>p.product==='REELS'?'Reel':p.mtype==='CAROUSEL_ALBUM'?'Carrusel':p.mtype==='VIDEO'?'Video':p.product==='STORY'?'Historia':'Imagen';
const IG_FMT_COL={'Reel':'#ec4899','Carrusel':'#7a5af0','Imagen':'#0ea5e9','Video':'#f59e0b'};
const igInter=p=>+p.interactions||((+p.likes||0)+(+p.comments||0)+(+p.saves||0)+(+p.shares||0));
const igRate=p=>+p.reach>0?igInter(p)/p.reach*100:0;
const fmtN=n=>n==null||isNaN(n)?'—':n>=1e6?(n/1e6).toLocaleString('es-CO',{maximumFractionDigits:1})+' M':n>=1e4?(n/1e3).toLocaleString('es-CO',{maximumFractionDigits:1})+' mil':Math.round(n).toLocaleString('es-CO');

/* ---------- conectar / sincronizar ---------- */
async function igConnect(token){
  token=String(token||'').trim().replace(/^Bearer\s+/i,'');
  if(token.length<20)throw new Error('Esa clave parece incompleta. Cópiala completa desde Meta for Developers.');
  const me=await igGet('/me',{fields:'user_id,username,name,account_type,profile_picture_url,followers_count,follows_count,media_count'},token);
  if(me.account_type&&me.account_type==='PERSONAL')throw new Error('Esa cuenta es personal. Cámbiala a cuenta de Creador o Empresa en Instagram.');
  const id=String(me.user_id||me.id);
  const A=IG().accounts;let acc=A.find(a=>a.id===id);
  if(!acc){acc={id,pf:newPf('danni')};A.push(acc)}
  Object.assign(acc,{username:me.username,name:me.name||me.username,pic:me.profile_picture_url||'',followers:me.followers_count,follows:me.follows_count,mediaCount:me.media_count,tokenDate:today(),error:''});
  igSetToken(id,token);save();return acc;
}
async function igRefreshToken(acc){
  const tok=igTok(acc.id);if(!tok)return;
  if(acc.tokenDate&&daysBetween(acc.tokenDate,today())<5)return;
  try{const r=await igGet('/refresh_access_token',{grant_type:'ig_refresh_token'},tok);if(r.access_token){igSetToken(acc.id,r.access_token);acc.tokenDate=today()}}catch(e){if(e.code===190)throw e}
}
async function igInsights(p,tok){
  const bad=IG().metricSets,key=p.product||p.mtype||'X';
  if(!Array.isArray(bad[key]))bad[key]=[];
  let metrics=['reach','saved','shares','views','total_interactions','follows','profile_visits'].filter(m=>!bad[key].includes(m));
  for(let i=0;i<8&&metrics.length;i++){
    try{const r=await igGet(`/${p.id}/insights`,{metric:metrics.join(',')},tok);
      const out={};(r.data||[]).forEach(m=>{const v=m.values&&m.values.length?m.values[0].value:(m.total_value?m.total_value.value:null);out[m.name]=typeof v==='number'?v:null});return out}
    catch(e){if(e.code===190||e.code===4||e.code===17||e.code===32||e.code===613||e.net)throw e;
      const named=metrics.filter(m=>new RegExp('\\b'+m+'\\b','i').test(e.message||''));
      const drop=named.length?named:[metrics[metrics.length-1]];drop.forEach(m=>bad[key].push(m));metrics=metrics.filter(m=>!drop.includes(m))}
  }
  return{};
}
let igSyncing=false;
async function igSync(accId,onProgress){
  const acc=IG().accounts.find(a=>a.id===accId),tok=igTok(accId);if(!acc||!tok)throw new Error('Cuenta sin conectar');
  await igRefreshToken(acc);const T=igTok(accId);
  const me=await igGet('/me',{fields:'user_id,username,name,profile_picture_url,followers_count,follows_count,media_count'},T);
  Object.assign(acc,{username:me.username,name:me.name||me.username,pic:me.profile_picture_url||acc.pic,followers:me.followers_count,follows:me.follows_count,mediaCount:me.media_count});
  (IG().followersHist[acc.id]=IG().followersHist[acc.id]||{})[today()]=me.followers_count;
  try{const r=await igGet('/me/insights',{metric:'follower_count',period:'day'},T);const d=IG().dailyNew[acc.id]=IG().dailyNew[acc.id]||{};
    ((r.data||[])[0]||{values:[]}).values.forEach(v=>{if(v.end_time&&typeof v.value==='number'){const dt=iso(new Date(igParseTs(v.end_time)-864e5));d[dt]=v.value}})}catch(e){if(e.code===190)throw e}
  // publicaciones de los últimos 13 meses
  const limitDate=new Date();limitDate.setMonth(limitDate.getMonth()-13);
  let url=igUrl('/me/media',{fields:'id,caption,media_type,media_product_type,permalink,timestamp,like_count,comments_count',limit:50},T),list=[];
  while(url&&list.length<400){const r=await igFetch(url);const page=r.data||[];list.push(...page);
    if(!page.length||igParseTs(page[page.length-1].timestamp)<limitDate)break;url=r.paging&&r.paging.next}
  list=list.filter(m=>igParseTs(m.timestamp)>=limitDate);
  const P=IG().posts,now=Date.now();let done=0;
  for(const m of list){
    const d=igParseTs(m.timestamp),old=P[m.id],ageDays=(now-d)/864e5;
    const p={...(old||{}),id:m.id,acc:acc.id,caption:m.caption||'',mtype:m.media_type,product:m.media_product_type,permalink:m.permalink,ts:m.timestamp,date:iso(d),time:`${pad(d.getHours())}:${pad(d.getMinutes())}`,likes:m.like_count,comments:m.comments_count};
    const stale=!old||!old.syncedAt||(ageDays<=35?now-old.syncedAt>3*3600e3:now-old.syncedAt>7*864e5);
    if(stale){const ins=await igInsights(p,T);Object.assign(p,{reach:ins.reach,views:ins.views,saves:ins.saved,shares:ins.shares,interactions:ins.total_interactions,follows:ins.follows,visits:ins.profile_visits,syncedAt:now})}
    P[m.id]=p;done++;if(onProgress)onProgress(done,list.length);
  }
  acc.lastSync=new Date().toISOString();acc.error='';save();return list.length;
}
async function igSyncAll(manual){
  if(igSyncing)return;igSyncing=true;let n=0;const errs=[];
  for(const a of IG().accounts){
    try{n+=await igSync(a.id,(d,t)=>{const el=$('#igProg');if(el)el.textContent=`Actualizando @${a.username}… ${d}/${t}`})}
    catch(e){a.error=igErrText(e);errs.push(`@${a.username}: ${a.error}`)}
  }
  igSyncing=false;save();
  if(manual)errs.length?toast('⚠️ '+errs.map(esc).join('<br>'),'bad'):toast(`📊 Instagram actualizado (${n} publicaciones)`);
  if(ui.tab==='instagram')RENDER.instagram();
}
function igAutoSync(){
  const A=IG().accounts;if(!A.length||!navigator.onLine)return;
  const due=A.some(a=>!a.lastSync||Date.now()-new Date(a.lastSync)>6*3600e3);if(due)igSyncAll(false);
}

/* ---------- análisis ---------- */
function igPosts(accId,days){const lim=days?addDays(today(),-days):'0000';return Object.values(IG().posts).filter(p=>p.acc===accId&&p.date>=lim&&p.product!=='STORY').sort((a,b)=>b.ts.localeCompare(a.ts))}
const avg=(L,f)=>L.length?L.reduce((s,x)=>s+(+f(x)||0),0)/L.length:0;
const med=(L,f)=>{const v=L.map(x=>+f(x)||0).sort((a,b)=>a-b);if(!v.length)return 0;const h=Math.floor(v.length/2);return v.length%2?v[h]:(v[h-1]+v[h])/2};
const wdPl=d=>/s$/.test(d)?d.toLowerCase():d.toLowerCase()+'s';
const WD=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const BAND=h=>h<11?'Mañana (5–11 a. m.)':h<14?'Mediodía (11 a. m.–2 p. m.)':h<18?'Tarde (2–6 p. m.)':'Noche (6 p. m. en adelante)';
function igGroup(L,key){const g={};L.forEach(p=>{const k=key(p);(g[k]=g[k]||[]).push(p)});return Object.entries(g).map(([k,v])=>({k,n:v.length,reach:med(v,p=>p.reach),mean:avg(v,p=>p.reach),rate:avg(v,igRate),saves:avg(v,p=>p.saves),shares:avg(v,p=>p.shares),follows:avg(v,p=>p.follows),comments:avg(v,p=>p.comments)}))}
const igHashtags=L=>{const g={};L.forEach(p=>{const tags=[...new Set((p.caption.match(/#[\p{L}\p{N}_]+/gu)||[]).map(t=>t.toLowerCase()))];tags.forEach(t=>(g[t]=g[t]||[]).push(p))});return Object.entries(g).filter(([t,v])=>v.length>=3).map(([t,v])=>({t,n:v.length,reach:med(v,p=>p.reach),rate:avg(v,igRate)})).sort((a,b)=>b.reach-a.reach)};
const has=(p,re)=>re.test(p.caption||'');
function igFollowersDelta(accId,days){const d=IG().dailyNew[accId]||{},lim=addDays(today(),-days);const vals=Object.entries(d).filter(([k])=>k>=lim).map(([,v])=>v);if(vals.length)return vals.reduce((a,b)=>a+b,0);
  const h=Object.entries(IG().followersHist[accId]||{}).sort();const old=h.filter(([k])=>k<=lim).pop()||h[0];const last=h[h.length-1];return old&&last&&old!==last?last[1]-old[1]:null}
function igRecs(accId,days){
  const L=igPosts(accId,days).filter(p=>p.reach!=null),R=[],win=t=>R.push({kind:'win',text:t}),tip=t=>R.push({kind:'tip',text:t});
  if(L.length<4)return [{kind:'tip',text:'Con más publicaciones sincronizadas podré darte recomendaciones confiables (necesito al menos 4 en el periodo).'}];
  const F_=igGroup(L,IG_FMT).filter(g=>g.n>=3).sort((a,b)=>b.reach-a.reach);
  if(F_.length>=2){tip(`Tus ${F_[0].k.toLowerCase()}s suelen llegar a más personas: alcance típico de ${fmtN(F_[0].reach)} vs. ${fmtN(F_[F_.length-1].reach)} en ${F_[F_.length-1].k.toLowerCase()}s.`);
    const bs=F_.slice().sort((a,b)=>b.saves/Math.max(1,b.reach)-a.saves/Math.max(1,a.reach))[0];if(bs.k!==F_[0].k)tip(`Pero los ${bs.k.toLowerCase()}s se guardan proporcionalmente más: úsalos para contenido de valor (ejercicios, guías, listas).`)}
  const W=igGroup(L,p=>WD[parseISO(p.date).getDay()]).filter(g=>g.n>=2).sort((a,b)=>b.reach-a.reach);
  if(W.length>=3)tip(`Tus publicaciones de los ${wdPl(W[0].k)} suelen tener el mejor alcance (típico: ${fmtN(W[0].reach)}); las de los ${wdPl(W[W.length-1].k)}, el más bajo (${fmtN(W[W.length-1].reach)}).`);
  const H=igGroup(L.filter(p=>p.time),p=>BAND(+p.time.slice(0,2))).filter(g=>g.n>=3).sort((a,b)=>b.reach-a.reach);
  if(H.length>=2)tip(`La franja que mejor te funciona es ${H[0].k.toLowerCase()}: alcance típico de ${fmtN(H[0].reach)} (${H[0].n} publicaciones).`);
  const weeks=Math.max(1,days/7),perW=L.length/weeks;
  if(perW<2)tip(`Publicas en promedio ${perW.toLocaleString('es-CO',{maximumFractionDigits:1})} veces por semana. Subir a 3 por semana, de forma constante, suele mejorar el alcance.`);else win(`Buena constancia: ${perW.toLocaleString('es-CO',{maximumFractionDigits:1})} publicaciones por semana.`);
  const sorted=L.slice().sort((a,b)=>a.ts.localeCompare(b.ts));let gap=0,gapEnd=null;sorted.slice(1).forEach((p,i)=>{const g=daysBetween(sorted[i].date,p.date);if(g>gap){gap=g;gapEnd=p.date}});
  if(gap>=14)tip(`Hubo ${gap} días sin publicar (hasta el ${fmtShort(gapEnd)}). Las pausas largas suelen bajar el alcance de lo que publicas después; planear contenido por adelantado ayuda.`);
  const sv=L.filter(p=>has(p,/guard[aá]|guárd/i)),nsv=L.filter(p=>!has(p,/guard[aá]|guárd/i));
  if(sv.length>=3&&nsv.length>=3){const a=avg(sv,p=>p.saves),b=avg(nsv,p=>p.saves);if(a>b*1.3)win(`Pedir "guárdalo" funciona: esas publicaciones se guardan ${(a/Math.max(b,.1)).toLocaleString('es-CO',{maximumFractionDigits:1})} veces más.`)}
  const fl=L.filter(p=>p.follows!=null).sort((a,b)=>b.follows-a.follows)[0];if(fl&&fl.follows>=5)win(`"${fl.caption.split('\n')[0].slice(0,70)}" fue la que más seguidores te trajo (${fl.follows}). Haz más contenido de ese tema o estilo.`);
  const half=Math.floor(days/2),rec=L.filter(p=>p.date>=addDays(today(),-half)&&p.date<addDays(today(),-3)),prev=L.filter(p=>p.date<addDays(today(),-half));
  if(rec.length>=3&&prev.length>=3){const a=med(rec,p=>p.reach),b=med(prev,p=>p.reach);if(a>b*1.2)win(`Tu alcance típico subió ${Math.round((a/b-1)*100)}% en la segunda mitad del periodo.`);else if(a<b*.8)tip(`Tu alcance típico bajó ${Math.round((1-a/b)*100)}% en la segunda mitad del periodo. Revisa qué cambió (formato, temas, frecuencia).`)}
  const ht=igHashtags(L);if(ht.length>=2)tip(`Los temas con más alcance: ${ht.slice(0,3).map(h=>h.t).join(', ')}.`);
  return R;
}

/* ---------- pantalla ---------- */
function igBars(data,label){
  const W=640,H=200,pl=6,pr=6,pt=22,pb=26,max=Math.max(1,...data.map(d=>d.v)),bw=(W-pl-pr)/data.length;
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="${label}">${data.map((d,i)=>{const h=(H-pt-pb)*d.v/max,x=pl+i*bw+bw*.2,w=bw*.6;
    return `<g><rect x="${x}" y="${H-pb-h}" width="${w}" height="${Math.max(h,d.v?2:0)}" rx="5" fill="${d.c||'var(--accent)'}"><title>${d.l}: ${fmtN(d.v)}${d.t?' · '+d.t:''}</title></rect>
    <text x="${x+w/2}" y="${H-pb-h-6}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--muted)">${d.v?fmtN(d.v):''}</text><text x="${x+w/2}" y="${H-8}" text-anchor="middle" font-size="11" fill="var(--muted)">${d.l}</text></g>`}).join('')}</svg>`}
function igGuideHTML(){return `<ol class="ig-steps">
  <li>Entra a <b>developers.facebook.com</b> con tu Facebook y regístrate como desarrolladora (es gratis; te pedirá verificar tu correo o teléfono).</li>
  <li><b>Crea una app</b>: "Mis apps" → "Crear app". Ponle de nombre <i>DanniOS</i>. Cuando pregunte el caso de uso, elige el de <b>Instagram</b> (administrar contenido / mensajes de Instagram) y el tipo <b>Negocio</b>.</li>
  <li>En el panel de la app, entra a <b>Instagram → Configuración de la API con inicio de sesión de Instagram</b>.</li>
  <li>En <b>"Generar tokens de acceso"</b> pulsa <b>Agregar cuenta</b> e inicia sesión con tu Instagram (por ejemplo <i>dannipadu</i>). Acepta solo los permisos de <b>información básica</b> y <b>estadísticas</b> (<i>instagram_business_basic</i> e <i>instagram_business_manage_insights</i>). Si te ofrece permisos para publicar, mensajes o comentarios, <b>desmárcalos</b>: DanniOS solo lee. <span class="muted">Si te pide aceptar una invitación de evaluador: en Instagram ve a Configuración → Apps y sitios web → Invitaciones de evaluador → Aceptar.</span></li>
  <li>Pulsa <b>Generar token</b> junto a tu cuenta y <b>cópialo</b> (es un texto largo).</li>
  <li>Vuelve aquí, pulsa <b>Conectar cuenta</b> y pégalo. Repite los pasos 4 a 6 con <i>wewellness.med</i>.</li></ol>
  <p class="small muted">🔒 Trata la clave como una contraseña: no la compartas con nadie. Puedes desconectar DanniOS cuando quieras desde Instagram → Configuración → Apps y sitios web. Meta cambia sus pantallas con frecuencia: si algo no coincide, mándale una captura de pantalla a Claude. La clave queda guardada solo en este navegador (no viaja en tus respaldos) y DanniOS la renueva sola cada vez que lo abres; solo vence si pasan 60 días sin abrirlo.</p>`}
RENDER.instagram=function(){
  const el=$('#sec-instagram'),A=IG().accounts.filter(a=>igPf(a)===curPf());
  if(!A.length){el.innerHTML=`<div class="panel" style="max-width:860px"><div class="panel-head"><span class="ph-icon">${ic('pulse')}</span><h3>Conecta tu Instagram</h3></div>
    <p style="margin-top:0">DanniOS leerá tus estadísticas directamente de Instagram (la misma fuente de las estadísticas de tu app) y te mostrará qué formatos, temas, días y horas te funcionan mejor, con recomendaciones.</p>
    ${igGuideHTML()}<button class="btn primary" id="igConn">${ic('plus')} Conectar cuenta</button></div>`;
    $('#igConn').onclick=igConnectModal;return}
  if(!ui.igAcc||!A.find(a=>a.id===ui.igAcc))ui.igAcc=A[0].id;
  const acc=A.find(a=>a.id===ui.igAcc),days=ui.igDays||90,L=igPosts(acc.id,days),LR=L.filter(p=>p.reach!=null);
  const tokAge=acc.tokenDate?daysBetween(acc.tokenDate,today()):0,fd=igFollowersDelta(acc.id,30);
  const totReach=LR.reduce((s,p)=>s+(+p.reach||0),0),sv=LR.reduce((s,p)=>s+(+p.saves||0)+(+p.shares||0),0);
  const months=[...Array(6)].map((_,i)=>addMonths(today().slice(0,7),i-5)).map(m=>{const P=igPosts(acc.id,0).filter(p=>p.date.slice(0,7)===m&&p.reach!=null);return{l:monthShort(m),v:P.reduce((s,p)=>s+(+p.reach||0),0),t:`${P.length} publicaciones`}});
  const fmts=igGroup(LR,IG_FMT).sort((a,b)=>b.reach-a.reach),wds=igGroup(LR,p=>WD[parseISO(p.date).getDay()]),bands=igGroup(LR.filter(p=>p.time),p=>BAND(+p.time.slice(0,2)));
  const topKey=ui.igTop||'reach',topLbl={reach:'Alcance',views:'Visualizaciones',saves:'Guardados',shares:'Compartidos',follows:'Seguidores ganados',comments:'Comentarios'};
  const top=LR.slice().sort((a,b)=>(+b[topKey]||0)-(+a[topKey]||0)).slice(0,8),recs=igRecs(acc.id,days),tags=igHashtags(LR).slice(0,8);
  const fh=Object.entries(IG().followersHist[acc.id]||{}).sort();
  el.innerHTML=`
  ${acc.error?`<div class="alert bad" style="margin-bottom:12px">⚠️ <span style="flex:1">@${esc(acc.username)}: ${esc(acc.error)}</span><button class="btn sm" id="igRe">Reconectar</button></div>`:''}
  ${tokAge>50?`<div class="alert warn" style="margin-bottom:12px">🔑 <span style="flex:1">La conexión de @${esc(acc.username)} no se ha podido renovar hace ${tokAge} días. Si llega a 60, tendrás que generar una clave nueva.</span></div>`:''}
  <div class="toolbar" style="margin-top:0">
    <div class="seg">${A.map(a=>`<button data-iga="${a.id}" class="${a.id===acc.id?'on':''}">@${esc(a.username)}</button>`).join('')}</div>
    <select id="igDays" style="padding:7px 10px">${opts([[30,'Últimos 30 días'],[90,'Últimos 3 meses'],[180,'Últimos 6 meses'],[365,'Último año']],days)}</select>
    <div class="spacer"></div>
    <span class="small muted" id="igProg">${igSyncing?'Actualizando…':acc.lastSync?`Actualizado ${new Date(acc.lastSync).toLocaleString('es-CO',{dateStyle:'medium',timeStyle:'short'})}`:'Sin sincronizar'}</span>
    <button class="btn" id="igSync" ${igSyncing?'disabled':''}>↻ Actualizar ahora</button>
    <button class="btn ghost" id="igAdd">${ic('plus')} Cuenta</button>
    <select id="igPf" title="Perfil al que pertenece esta cuenta" style="padding:7px 10px">${PROFILES().filter(p=>secIn('instagram',p.id)).map(p=>`<option value="${p.id}" ${igPf(acc)===p.id?'selected':''}>${p.emoji} ${esc(p.name)}</option>`).join('')}</select>
  </div>
  <div class="stats">
    <div class="stat" style="--c:#ec4899"><div class="lbl">Seguidores</div><div class="val">${fmtN(acc.followers)}</div><div class="sub">${fd!=null?`${fd>=0?'+':''}${fd.toLocaleString('es-CO')} en los últimos 30 días`:'El crecimiento se irá registrando'}</div></div>
    <div class="stat" style="--c:#7a5af0"><div class="lbl">Publicaciones</div><div class="val">${L.length}</div><div class="sub">${(L.length/(days/7)).toLocaleString('es-CO',{maximumFractionDigits:1})} por semana</div></div>
    <div class="stat" style="--c:#0ea5e9"><div class="lbl">Alcance típico</div><div class="val">${fmtN(med(LR,p=>p.reach))}</div><div class="sub">${fmtN(totReach)} cuentas alcanzadas en total</div></div>
    <div class="stat" style="--c:#16a34a"><div class="lbl">Interacción promedio</div><div class="val">${avg(LR,igRate).toLocaleString('es-CO',{maximumFractionDigits:1})}%</div><div class="sub">${fmtN(sv)} guardados + compartidos</div></div>
  </div>
  <div class="fin-grid">
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('pulse')}</span><h3>Alcance por mes</h3><span class="small muted">suma de tus publicaciones</span></div>${igBars(months,'Alcance por mes')}</div>
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('users')}</span><h3>Seguidores</h3></div>
      ${fh.length>=2?sparkline2(fh.map(x=>x[1]),fh.map(x=>fmtShort(x[0]))):`<div class="empty">Tu curva de seguidores se irá dibujando con cada día que DanniOS se actualice.<br><b style="font-size:22px;color:var(--text)">${fmtN(acc.followers)}</b> hoy</div>`}</div>
  </div>
  <div class="panel" style="margin-top:16px"><div class="panel-head"><span class="ph-icon">${ic('bulb')}</span><h3>Recomendaciones para @${esc(acc.username)}</h3></div>
    ${recs.map(r=>`<div class="rec ${r.kind}"><span>${r.kind==='win'?'🌟':'💡'}</span><span>${esc(r.text)}</span></div>`).join('')}</div>
  <div class="two">
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('video')}</span><h3>Por formato</h3></div>
      ${fmts.length?`<div class="table-wrap"><table><thead><tr><th>Formato</th><th class="num">Publ.</th><th class="num">Alcance típico</th><th class="num">Interacción</th><th class="num">Guardados</th><th class="num">Compartidos</th></tr></thead><tbody>
      ${fmts.map(f=>`<tr><td><span class="pill" style="--c:${IG_FMT_COL[f.k]||'#94a3b8'}">${f.k}</span></td><td class="num">${f.n}</td><td class="num"><b>${fmtN(f.reach)}</b></td><td class="num">${f.rate.toFixed(1)}%</td><td class="num">${f.saves.toFixed(1)}</td><td class="num">${f.shares.toFixed(1)}</td></tr>`).join('')}</tbody></table></div><div class="small muted" style="margin-top:6px">"Alcance típico" es la mediana: no se deja inflar por un post viral. Lo demás son promedios por publicación.</div>`:'<div class="empty">—</div>'}</div>
    <div class="panel"><div class="panel-head"><span class="ph-icon">${ic('calendar')}</span><h3>Mejores días y horas</h3></div>
      ${LR.length?`${igBars([1,2,3,4,5,6,0].map(i=>{const g=wds.find(x=>x.k===WD[i]);return{l:WD[i].slice(0,3),v:g?g.reach:0,t:g?g.n+' publicaciones':'sin publicaciones',c:g&&g.n<2?'var(--faint)':null}}),'Alcance típico por día')}
      <div class="small muted" style="margin:-4px 0 8px">En gris: días con una sola publicación (poco confiable).</div>
      ${bands.sort((a,b)=>b.reach-a.reach).map(b=>`<div class="area-row" style="grid-template-columns:minmax(150px,1.3fr) 1.2fr 80px"><span class="nm">${b.k}</span><div class="bar"><i style="width:${b.reach/Math.max(...bands.map(x=>x.reach))*100}%"></i></div><span class="pc">${fmtN(b.reach)} · ${b.n}</span></div>`).join('')}
      <div class="small muted">Alcance típico · hora de tu computador${LR.length<12?' · con pocas publicaciones, tómalo como orientación':''}.</div>`:'<div class="empty">—</div>'}</div>
  </div>
  <div class="panel" style="margin-top:16px"><div class="panel-head"><span class="ph-icon">${ic('star')}</span><h3>Top publicaciones</h3>
      <div class="seg">${Object.entries(topLbl).map(([k,l])=>`<button data-igt="${k}" class="${topKey===k?'on':''}">${l}</button>`).join('')}</div></div>
    ${top.map((p,i)=>`<div class="ig-post"><b class="rk">${i+1}</b><div style="min-width:0;flex:1"><div class="cap">${esc((p.caption||'(sin texto)').split('\n')[0].slice(0,110))}</div>
      <div class="small muted" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:3px"><span class="pill" style="--c:${IG_FMT_COL[IG_FMT(p)]||'#94a3b8'}">${IG_FMT(p)}</span><span>${fmtDayShort(p.date)} · ${fmtTime(p.time)}</span>
      <span>👁 ${fmtN(p.views)}</span><span>👥 ${fmtN(p.reach)}</span><span>❤️ ${fmtN(p.likes)}</span><span>💬 ${fmtN(p.comments)}</span><span>🔖 ${fmtN(p.saves)}</span><span>↗ ${fmtN(p.shares)}</span>${p.follows!=null?`<span>➕ ${fmtN(p.follows)}</span>`:''}</div></div>
      <a class="btn ghost sm" href="${esc(p.permalink)}" target="_blank" rel="noopener">Ver ↗</a></div>`).join('')||'<div class="empty">Sin publicaciones en este periodo.</div>'}</div>
  ${tags.length?`<div class="panel" style="margin-top:16px"><div class="panel-head"><span class="ph-icon">${ic('book')}</span><h3>Temas (hashtags) que más alcance te dan</h3><span class="small muted">usados 3 veces o más</span></div>
    ${tags.map(t=>`<div class="area-row" style="grid-template-columns:minmax(140px,1fr) 1.4fr 130px"><span class="nm">${esc(t.t)}</span><div class="bar"><i style="width:${t.reach/tags[0].reach*100}%;background:#ec4899"></i></div><span class="pc">${fmtN(t.reach)} · ${t.n} usos</span></div>`).join('')}</div>`:''}
  <p class="small muted">Las cifras vienen de la API oficial de Instagram. Meta indica que pueden diferir ligeramente de la app por tiempos de actualización. Las publicaciones recientes siguen sumando durante unos días. <button class="link small" id="igDisc">Desconectar @${esc(acc.username)}</button></p>`;
  $$('[data-iga]',el).forEach(b=>b.onclick=()=>{ui.igAcc=b.dataset.iga;RENDER.instagram()});
  $('#igDays').onchange=e=>{ui.igDays=+e.target.value;RENDER.instagram()};
  $$('[data-igt]',el).forEach(b=>b.onclick=()=>{ui.igTop=b.dataset.igt;RENDER.instagram()});
  $('#igSync').onclick=()=>{igSyncAll(true);RENDER.instagram()};
  $('#igAdd').onclick=igConnectModal;if($('#igRe'))$('#igRe').onclick=igConnectModal;
  $('#igPf').onchange=e=>{acc.pf=e.target.value;save();toast(`@${esc(acc.username)} ahora está en ${pfOf(acc.pf).emoji} ${esc(pfOf(acc.pf).name)}`);setPf(acc.pf)};
  $('#igDisc').onclick=()=>{if(!confirm(`¿Desconectar @${acc.username}? Se borra la clave de este navegador; las estadísticas ya guardadas se conservan.`))return;igSetToken(acc.id,null);IG().accounts=IG().accounts.filter(a=>a!==acc);ui.igAcc=null;save();RENDER.instagram()};
};
function sparkline2(vals,labels){const W=600,H=170,mn=Math.min(...vals),mx=Math.max(...vals),rg=Math.max(1,mx-mn),X=i=>16+(W-32)*i/Math.max(1,vals.length-1),Y=v=>H-26-(H-50)*(v-mn)/rg;
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto"><path d="${smoothPath(vals.map((v,i)=>[X(i),Y(v)]))}" fill="none" stroke="#ec4899" stroke-width="2.5" stroke-linecap="round"/>
  ${vals.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="var(--card)" stroke="#ec4899" stroke-width="2"><title>${labels[i]}: ${v.toLocaleString('es-CO')}</title></circle>`).join('')}
  <text x="16" y="${H-6}" font-size="11" fill="var(--muted)">${labels[0]}</text><text x="${W-16}" y="${H-6}" font-size="11" text-anchor="end" fill="var(--muted)">${labels[labels.length-1]}</text>
  <text x="${W-16}" y="${Y(vals[vals.length-1])-10}" font-size="12" font-weight="700" text-anchor="end" fill="var(--text)">${vals[vals.length-1].toLocaleString('es-CO')}</text></svg>`}
function igConnectModal(){
  openModal('Conectar cuenta de Instagram',`
    <details ${IG().accounts.length?'':'open'}><summary style="cursor:pointer;font-weight:600">¿Cómo obtengo la clave de acceso? (paso a paso)</summary>${igGuideHTML()}</details>
    <label class="field">Clave de acceso (token) de Instagram<textarea id="igT" style="min-height:90px;font-family:ui-monospace,Menlo,monospace;font-size:12px" placeholder="Pega aquí el token que generaste (empieza normalmente por IG…)"></textarea></label>
    <div class="lerr" id="igE"></div>
    <div class="modal-foot"><button class="btn" id="igX">Cancelar</button><button class="btn primary" id="igOk">Conectar</button></div>`,()=>{
    $('#igX').onclick=()=>closeModal();
    $('#igOk').onclick=async()=>{const b=$('#igOk');b.disabled=true;b.textContent='Conectando…';$('#igE').textContent='';
      try{const acc=await igConnect($('#igT').value);closeModal(true);ui.igAcc=acc.id;setTab('instagram');toast(`✅ @${esc(acc.username)} conectada. Descargando tus estadísticas…`);await igSyncAll(false);toast(`📊 Listo: estadísticas de @${esc(acc.username)} cargadas`)}
      catch(e){$('#igE').textContent=igErrText(e);b.disabled=false;b.textContent='Conectar'}};
  },true);
}
/* para el planificador de Contenido: resultado real de un post publicado */
function igMatch(p){if(!p||p.network!=='Instagram')return null;const L=Object.values(IG().posts).filter(x=>x.date===p.date&&x.reach!=null);return L.sort((a,b)=>(+b.reach||0)-(+a.reach||0))[0]||null}