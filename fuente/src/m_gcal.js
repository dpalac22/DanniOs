/* =========================================================
   GOOGLE CALENDAR (en los dos sentidos)
   - DanniOS crea 4 calendarios en tu Google: uno por perfil.
   - Lo que tiene fecha en DanniOS aparece allá con su aviso; lo que crees,
     muevas o borres allá vuelve a DanniOS.
   - Permiso mínimo: solo los calendarios que crea DanniOS (calendar.app.created).
   ========================================================= */
const CAL_SCOPE='https://www.googleapis.com/auth/calendar.app.created';
const GCPOLL='dannios_gcal_poll';
let gcBusy=false,gcTimer=null,gcErrShown=0;
const GC=()=>{if(!state.gcal)state.gcal={on:true,cals:{},map:{},sup:{}};const g=state.gcal;g.cals=g.cals||{};g.map=g.map||{};g.sup=g.sup||{};return g};
const gcOn=()=>{const c=SY();return !!(syncOn()&&c&&c.cal&&GC().on!==false)};
const GC_TZ=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Bogota'}catch(e){return'America/Bogota'}})();
const GC_PF_COLOR={personal:'#ec4899',we:'#3fa37a',danni:'#8b6cf0',goto:'#f97316'};
const gcHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
const B32='0123456789abcdefghijklmnopqrstuv';
function gcEid(key){const by=new TextEncoder().encode(key);let bits=0,v=0,o='dnn';for(const b of by){v=(v<<8)|b;bits+=8;while(bits>=5){o+=B32[(v>>>(bits-5))&31];bits-=5}}if(bits)o+=B32[(v<<(5-bits))&31];return o}
function gcKeyOf(eid){if(!eid.startsWith('dnn'))return null;let bits=0,v=0;const out=[];for(const ch of eid.slice(3)){const n=B32.indexOf(ch);if(n<0)return null;v=(v<<5)|n;bits+=5;if(bits>=8){out.push((v>>>(bits-8))&255);bits-=8}}try{return new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(out))}catch(e){return null}}
const firstPf=p=>Array.isArray(p)?(p[0]||'personal'):(p||'personal');
const stripMarks=s=>String(s||'').replace(/^((✓|⭐|🔁)\s*)+/u,'').trim();

/* ---------- todo lo que tiene fecha en DanniOS, con su forma de escribir de vuelta ---------- */
function gcItems(a,b){
  const out=[],inR=d=>d&&d>=a&&d<=b,L=k=>(SRC[k]||{l:''}).l;
  const add=(key,o)=>out.push({key,...o});
  const cancelSup=key=>()=>{GC().sup[key]=1};
  T().items.forEach(x=>{if(!inR(x.date)||x.lk||x.missed)return;
    add('t:'+x.id,{pf:firstPf(taskPfs(x)),date:x.date,time:x.time,title:(x.prio?'⭐ ':'')+x.text,label:'Pendiente'+(x.area?' · '+areaOf(x.area).name:''),notes:x.notes,done:x.done,dur:30,
      apply:c=>{if(c.deleted){if(x.recId){const r=RECS().find(r=>r.id===x.recId);if(r){r.skip=r.skip||[];r.skip.push(x.recDate||x.date)}}T().items=T().items.filter(y=>y!==x);return}
        if(c.title)x.text=stripMarks(c.title)||x.text;if(c.date&&c.date!==x.date){x.date=c.date;delete x.origDate;delete x.missed}x.time=c.time||'';
        if(c.pf&&!x.area)x.pf=c.pf}})});
  state.personal.appts.forEach(x=>inR(x.date)&&x.status!=='Cancelada'&&add('ap:'+x.id,{pf:'personal',date:x.date,time:x.time,title:`Cita: ${x.specialty||'médica'}${x.doctor?' · '+x.doctor:''}`,label:L('salud')+(x.place?' · '+x.place:''),done:x.status==='Realizada',dur:60,
    apply:c=>{if(c.deleted){x.status='Cancelada';return}if(c.date)x.date=c.date;x.time=c.time||''}}));
  state.personal.exams.forEach(x=>inR(x.date)&&add('ex:'+x.id,{pf:'personal',date:x.date,time:x.time,title:'Examen: '+x.name,label:L('salud')+(x.place?' · '+x.place:''),done:x.status==='Realizado',dur:30,
    apply:c=>{if(c.deleted)return cancelSup('ex:'+x.id)();if(c.date)x.date=c.date;x.time=c.time||''}}));
  state.personal.events.forEach(x=>inR(x.date)&&add('ev:'+x.id,{pf:x.pf||'personal',date:x.date,time:x.time,title:x.title,label:L('evento'),notes:x.notes,dur:60,
    apply:c=>{if(c.deleted){state.personal.events=state.personal.events.filter(y=>y!==x);return}if(c.title)x.title=stripMarks(c.title)||x.title;if(c.date)x.date=c.date;x.time=c.time||''}}));
  state.pets.records.forEach(x=>inR(x.date)&&add('pr:'+x.id,{pf:'personal',date:x.date,time:x.time,title:`${petOf(x.petId).name}: ${x.title||x.type}`,label:L('ninas')+(x.vet?' · '+x.vet:''),done:x.status==='Realizado',dur:60,
    apply:c=>{if(c.deleted)return cancelSup('pr:'+x.id)();if(c.date)x.date=c.date;x.time=c.time||''}}));
  state.patients.list.forEach(p=>{
    sessionDates(p,a,b).forEach(d=>add(`se:${p.id}:${d}`,{pf:'we',date:d,time:p.nextTime,title:'Sesión: '+p.name,label:L('paciente')+(p.mode?' · '+p.mode:''),dur:60,ro:true}));
    (p.tasks||[]).forEach((k,i)=>inR(k.due)&&add(`pt:${p.id}:${k.id||i}`,{pf:'we',date:k.due,title:`${p.name}: ${k.text}`,label:L('paciente'),done:k.done,dur:30,
      apply:c=>{if(c.deleted)return cancelSup(`pt:${p.id}:${k.id||i}`)();if(c.date)k.due=c.date}}));
  });
  state.companies.list.forEach(co=>{
    (co.acts||[]).forEach(x=>inR(x.date)&&x.status!=='Cancelada'&&add(`ca:${co.id}:${x.id}`,{pf:'we',date:x.date,time:x.time,title:`${co.name}: ${x.title||x.type}`,label:L('empresa')+(x.type?' · '+x.type:''),done:x.status==='Realizada',dur:60,
      apply:c=>{if(c.deleted){x.status='Cancelada';return}if(c.date)x.date=c.date;x.time=c.time||''}}));
    (co.tasks||[]).forEach((k,i)=>inR(k.due)&&add(`ct:${co.id}:${k.id||i}`,{pf:'we',date:k.due,title:`${co.name}: ${k.text}`,label:L('empresa'),done:k.done,dur:30,
      apply:c=>{if(c.deleted)return cancelSup(`ct:${co.id}:${k.id||i}`)();if(c.date)k.due=c.date}}));
  });
  state.ugc.collabs.forEach(x=>{const br=brandOf(x.brandId);
    if(inR(x.due))add('ud:'+x.id,{pf:'danni',date:x.due,title:`Entrega ${br.name}: ${x.title}`,label:L('ugc')+(x.stage?' · '+x.stage:''),done:['Entregado','Pagado'].includes(x.stage),dur:30,
      apply:c=>{if(c.deleted)return cancelSup('ud:'+x.id)();if(c.date)x.due=c.date}});
    if(inR(x.pubDate))add('up:'+x.id,{pf:'danni',date:x.pubDate,title:`Publicación ${br.name}: ${x.title}`,label:L('ugc'),dur:30,
      apply:c=>{if(c.deleted)return cancelSup('up:'+x.id)();if(c.date)x.pubDate=c.date}});
  });
  (F().debts||[]).forEach(d=>inR(d.due)&&!debtDone(d)&&add('db:'+d.id,{pf:debtPf(d),date:d.due,title:`Pago a ${d.to}`,label:L('pagos')+` · Saldo ${money(debtLeft(d))}`,dur:30,
    apply:c=>{if(c.deleted)return cancelSup('db:'+d.id)();if(c.date)d.due=c.date}}));
  (state.notes.items||[]).forEach(n=>inR(n.remind)&&add('nt:'+n.id,{pf:firstPf(notePfs(n)),date:n.remind,title:`📝 ${n.text.split('\n')[0].slice(0,80)}`,label:L('nota'),notes:n.text,done:n.done,dur:30,
    apply:c=>{if(c.deleted)return cancelSup('nt:'+n.id)();if(c.date)n.remind=c.date}}));
  state.content.posts.forEach(x=>inR(x.date)&&add('po:'+x.id,{pf:postPf(x),date:x.date,title:`${NET_SHORT[x.network]||x.network||''} · ${x.title}`,label:L('contenido')+(x.status?' · '+x.status:''),done:x.status==='Publicado',dur:30,
    apply:c=>{if(c.deleted)return cancelSup('po:'+x.id)();if(c.date)x.date=c.date}}));
  psychDatesBetween(a,b).forEach(x=>add('ps:'+x.date+':'+gcHash(x.name),{pf:'we',date:x.date,title:x.name,label:L('psico'),notes:x.idea,ro:true}));
  return out;
}

/* ---------- cómo se ve cada cosa en Google ---------- */
function gcBody(it){
  const timed=!!it.time,S=state.settings.notif||{};
  const desc=`${it.label||'DanniOS'}${it.notes?'\n\n'+String(it.notes).slice(0,1500):''}\n\n— DanniOS: ${it.ro?'los cambios que hagas aquí no se pasan a DanniOS.':'si lo cambias aquí, también cambia en DanniOS.'}`;
  const b={summary:(it.done?'✓ ':'')+it.title,description:desc,
    reminders:it.done?{useDefault:false,overrides:[]}:timed?{useDefault:false,overrides:[{method:'popup',minutes:+S.before||30}]}:{useDefault:true}};
  if(timed){const s=new Date(it.date+'T'+it.time+':00'),e=new Date(+s+(it.dur||30)*60e3),f=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:00`;
    b.start={dateTime:f(s),timeZone:GC_TZ};b.end={dateTime:f(e),timeZone:GC_TZ}}
  else{b.start={date:it.date};b.end={date:addDays(it.date,1)}}
  return b;
}
function gcParse(ev){
  if(ev.start&&ev.start.date)return{date:ev.start.date,time:''};
  const d=new Date(ev.start.dateTime),p=n=>String(n).padStart(2,'0');
  return{date:`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`,time:`${p(d.getHours())}:${p(d.getMinutes())}`};
}

/* ---------- Google Calendar API ---------- */
async function gcReq(method,path,body,q){
  const t=await syncToken();
  const r=await fetch('https://www.googleapis.com/calendar/v3'+path+(q?'?'+new URLSearchParams(q):''),{method,headers:{Authorization:'Bearer '+t,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
  if(r.status===401)syncTok=null;
  const j=r.status===204?{}:await r.json().catch(()=>({}));
  return{status:r.status,ok:r.ok,j};
}
async function gcEnsureCals(){
  const g=GC();let made=0;
  for(const p of PROFILES()){
    if(g.cals[p.id])continue;
    const r=await gcReq('POST','/calendars',{summary:`DanniOS · ${p.name}`,description:'Calendario de DanniOS. Lo que crees aquí llega a DanniOS ('+p.name+').',timeZone:GC_TZ});
    if(!r.ok)throw new Error('No pude crear el calendario de '+p.name+' ('+r.status+')');
    g.cals[p.id]=r.j.id;made++;
    try{await gcReq('PATCH','/users/me/calendarList/'+encodeURIComponent(r.j.id),{backgroundColor:p.color||GC_PF_COLOR[p.id]||'#8b6cf0',foregroundColor:'#ffffff'},{colorRgbFormat:'true'})}catch(e){}
  }
  if(made)save();
  return made;
}

/* ---------- la sincronización ---------- */
async function gcalRun(opts={}){
  if(!gcOn()||gcBusy)return false;
  gcBusy=true;gcPaint(true);
  let changed=false,writes=0,pulled=0,pushed=0;
  try{
    await gcEnsureCals();
    const g=GC(),t=today(),A=addDays(t,-7),B=addDays(t,120);
    const calPf={};Object.entries(g.cals).forEach(([p,id])=>{if(id)calPf[id]=p});
    const rev={};Object.entries(g.map).forEach(([k,m])=>{if(m&&m.e)rev[m.e]=k});
    const wide=()=>{const W={};gcItems(addDays(t,-400),addDays(t,800)).forEach(it=>W[it.key]=it);return W};
    let W=wide();

    // 1) lo que cambió en Google → DanniOS
    let poll={};try{poll=JSON.parse(localStorage.getItem(GCPOLL)||'{}')}catch(e){}
    const started=new Date(Date.now()-2*60e3).toISOString();
    for(const [calId,pf] of Object.entries(calPf)){
      let page='';
      do{
        const q={showDeleted:'true',singleEvents:'true',maxResults:'500',timeMin:new Date(A+'T00:00:00').toISOString(),timeMax:new Date(B+'T23:59:59').toISOString()};
        if(poll[calId])q.updatedMin=poll[calId];if(page)q.pageToken=page;
        const r=await gcReq('GET','/calendars/'+encodeURIComponent(calId)+'/events',null,q);
        if(r.status===404||r.status===410){g.cals[pf]=null;changed=true;break}
        if(!r.ok)throw new Error('Google Calendar respondió '+r.status);
        for(const ev of r.j.items||[]){
          let key=rev[ev.id];
          if(!key&&ev.id.startsWith('dnn')){const k=gcKeyOf(ev.id);if(k&&W[k]&&ev.status!=='cancelled'){g.map[k]={e:ev.id,c:calId,h:'',u:ev.updated};rev[ev.id]=k;changed=true}continue}
          if(!key){ // creado directamente en Google → nuevo pendiente en DanniOS
            if(ev.status==='cancelled'||!ev.start)continue;
            const id='gc_'+gcHash(ev.id)+ev.id.slice(-6),c=gcParse(ev);
            if(T().items.some(x=>x.id===id))continue;
            const x={id,text:stripMarks(ev.summary)||'(sin título)',date:c.date,time:c.time,area:'',pf,notes:'',done:false,doneAt:null,created:Date.now(),fromGcal:1};
            T().items.push(x);key='t:'+id;W=wide();
            g.map[key]={e:ev.id,c:calId,h:gcHash(JSON.stringify(gcBody(W[key]))),u:ev.updated};rev[ev.id]=key;changed=true;pulled++;continue;
          }
          const m=g.map[key];if(!m||m.u===ev.updated)continue; // es nuestro propio cambio
          const it=W[key];
          if(ev.status==='cancelled'){
            if(it&&it.apply)it.apply({deleted:true});else if(it)g.sup[key]=1;
            delete g.map[key];changed=true;pulled++;W=wide();continue;
          }
          if(!it){continue}
          if(it.ro||!it.apply){g.sup[key]=1;delete g.map[key];changed=true;continue} // editado en Google: Google manda en ese evento
          const c=gcParse(ev);
          it.apply({title:ev.summary,date:c.date,time:c.time,pf:calPf[ev.organizer&&ev.organizer.email]||null});
          changed=true;pulled++;W=wide();
          const now=W[key];g.map[key]={e:ev.id,c:calId,h:now?gcHash(JSON.stringify(gcBody(now))):m.h,u:ev.updated};
        }
        page=r.j.nextPageToken||'';
      }while(page);
      poll[calId]=started;
    }
    if(changed){save();try{localStorage.setItem(GCPOLL,JSON.stringify(poll))}catch(e){}}
    else try{localStorage.setItem(GCPOLL,JSON.stringify(poll))}catch(e){}
    if(Object.values(g.cals).some(v=>!v)){await gcEnsureCals()}

    // 2) lo que cambió en DanniOS → Google
    W=wide();
    const cur=gcItems(A,B);
    for(const it of cur){
      if(writes>=120)break;
      if(g.sup[it.key])continue;
      const cal=g.cals[it.pf]||g.cals.personal;if(!cal)continue;
      const body=gcBody(it),h=gcHash(JSON.stringify(body));let m=g.map[it.key];
      if(m&&m.h===h&&m.c===cal)continue;
      if(m&&m.c!==cal){await gcReq('DELETE',`/calendars/${encodeURIComponent(m.c)}/events/${encodeURIComponent(m.e)}`);writes++;m=null}
      let r;const eid=m?m.e:gcEid(it.key);
      if(m)r=await gcReq('PUT',`/calendars/${encodeURIComponent(cal)}/events/${encodeURIComponent(eid)}`,body);
      if(!m||r.status===404||r.status===410){
        r=await gcReq('POST',`/calendars/${encodeURIComponent(cal)}/events`,{id:eid,...body});
        if(r.status===409)r=await gcReq('PUT',`/calendars/${encodeURIComponent(cal)}/events/${encodeURIComponent(eid)}`,{...body,status:'confirmed'});
      }
      writes++;
      if(r.ok){g.map[it.key]={e:r.j.id||eid,c:cal,h,u:r.j.updated};pushed++;changed=true}
    }
    // lo que ya no existe en DanniOS → se quita de Google
    for(const [k,m] of Object.entries(g.map)){
      if(writes>=160)break;
      if(g.sup[k]){delete g.map[k];changed=true;continue}
      if(W[k])continue;
      const r=await gcReq('DELETE',`/calendars/${encodeURIComponent(m.c)}/events/${encodeURIComponent(m.e)}`);writes++;
      if(r.ok||r.status===404||r.status===410){delete g.map[k];changed=true}
    }
    if(changed)save();
    g.last=Date.now();g.err='';
    gcPaint();
    if(opts.manual)toast(pulled||pushed?`📅 Google Calendar al día: ${pushed?pushed+' enviados':''}${pushed&&pulled?' · ':''}${pulled?pulled+' traídos de Google':''}`:'📅 Google Calendar ya estaba al día');
    if(writes>=120)scheduleGcal(5000);
    return{pulled,pushed};
  }catch(e){
    GC().err=e.message;
    if(opts.manual||Date.now()-gcErrShown>30*60e3){if(navigator.onLine)toast('📅 No se pudo actualizar Google Calendar: '+esc(e.message),'bad');gcErrShown=Date.now()}
    gcPaint();return false;
  }finally{gcBusy=false}
}
function scheduleGcal(ms=6000){if(!gcOn())return;clearTimeout(gcTimer);gcTimer=setTimeout(()=>gcalRun(),ms)}
function gcBoot(){
  setTimeout(()=>scheduleGcal(1500),4000);
  setInterval(()=>{if(gcOn()&&document.visibilityState==='visible')gcalRun()},120e3);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')scheduleGcal(2500)});
}
function gcPaint(busy){const el=document.getElementById('gcStat');if(el)el.innerHTML=gcStatHTML(busy)}
function gcStatHTML(busy){const g=GC();if(busy)return'<span class="muted">Actualizando…</span>';
  return g.err?`<b style="color:var(--warn)">⚠️ ${esc(g.err)}</b>`:`<b style="color:var(--good)">✅ Conectado</b> ${g.last?syncAgo(g.last):''}`}
function gcPanelHTML(){
  const c=SY();
  if(c&&c.cal)return `<div class="subhead">📅 Google Calendar</div>
    <p class="small" style="margin:0;line-height:1.7">Tus 4 calendarios <b>DanniOS</b> (Personal, Wë Wellnëss, Danni Padu y Go-To) se mantienen iguales en los dos sentidos.<br>Estado: <span id="gcStat">${gcStatHTML()}</span></p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" id="gcNow">🔄 Actualizar Calendar ahora</button></div>`;
  return `<div class="subhead">📅 Google Calendar</div>
    <p class="small" style="margin:0;line-height:1.6">Pon tus pendientes, citas y fechas en Google Calendar para que <b>todos tus dispositivos te avisen</b>, aunque DanniOS esté cerrado. Lo que crees o cambies allá también llega aquí.</p>
    ${isWeb()?'<button class="btn primary sm" id="gcGo" style="margin-top:8px">📅 Conectar Google Calendar</button>':'<p class="small muted">Se conecta desde la dirección web de DanniOS.</p>'}`;
}
function bindGcPanel(){
  if($('#gcNow'))$('#gcNow').onclick=()=>gcalRun({manual:true});
  if($('#gcGo'))$('#gcGo').onclick=()=>{const c=SY();if(!c||!c.cid)return toast('Primero conecta Google Drive','bad');syncConnectGoogle(c.cid,c.cs,'cal')};
}
