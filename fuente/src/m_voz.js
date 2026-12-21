/* =========================================================
   NOTAS DE VOZ: hablas, DanniOS transcribe y lo guarda donde va
   ========================================================= */
const VZ=()=>{state.voice=state.voice||{items:[]};if(!Array.isArray(state.voice.items))state.voice.items=[];return state.voice};
const VZ_KINDS={pendiente:{e:'✅',l:'Pendiente'},recordatorio:{e:'⏰',l:'Recordatorio'},nota:{e:'📝',l:'Nota'},idea:{e:'💡',l:'Idea'}};
const VSR=window.SpeechRecognition||window.webkitSpeechRecognition;
const vz={on:false,rec:null,final:'',interim:'',draft:null,err:'',noSR:!VSR,wantStop:false};

/* ---------- entender lo que dijiste ---------- */
const vzNorm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const VZ_NUM={un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiuno:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29,treinta:30,treintayuno:31};
const VZ_MON={enero:1,febrero:2,marzo:3,abril:4,mayo:5,junio:6,julio:7,agosto:8,septiembre:9,setiembre:9,octubre:10,noviembre:11,diciembre:12};
const VZ_DOW={domingo:0,lunes:1,martes:2,miercoles:3,jueves:4,viernes:5,sabado:6};
const vzN=w=>w==null?null:(/^\d+$/.test(w)?+w:(VZ_NUM[w]??null));
function vzParse(raw){
  const s=' '+vzNorm(raw).replace(/[,;!¡¿?]/g,' ').replace(/\s+/g,' ')+' ',t=today();
  let date='',time='',kind='';
  // tipo
  if(/\b(recuerdame|recordarme|recordatorio|recuerda|recordar|no olvidar|no olvides|que no se me (olvide|pase)|no se me puede olvidar)\b/.test(s))kind='recordatorio';
  else if(/^\s*idea\b|\b(tengo una idea|una idea|idea para|idea de)\b/.test(s))kind='idea';
  else if(/^\s*nota\b|\b(anotar|apunte|anota)\b/.test(s))kind='nota';
  else if(/^\s*(pendiente|tarea)\b|\b(tengo que|debo|hay que|necesito|llamar|enviar|mandar|comprar|pagar|agendar|escribir|revisar|preparar|grabar|publicar|terminar|hacer|sacar cita|pedir|cancelar|confirmar|organizar|limpiar|recoger|llevar)\b/.test(s))kind='pendiente';
  // fecha
  let m;
  if(/\bpasado manana\b/.test(s))date=addDays(t,2);
  else if(/\bmanana\b/.test(s.replace(/\b(de|en|por) la manana\b/g,'').replace(/\bmanana en la (manana|tarde|noche)\b/g,'manana ')))date=addDays(t,1);
  else if(/\b(hoy|esta (tarde|noche|manana))\b/.test(s))date=t;
  if(!date&&(m=s.match(/\ben (\w+) (dias|semanas)\b/))){const n=vzN(m[1]);if(n)date=addDays(t,m[2]==='dias'?n:n*7)}
  if(!date&&/\b(la )?(proxima|siguiente) semana\b/.test(s)){const d=parseISO(t).getDay();date=addDays(t,((8-d)%7)||7)}
  if(!date&&(m=s.match(/\b(\w+) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b/))){
    const d=vzN(m[1]);if(d&&d<=31){const mo=VZ_MON[m[2]];let y=+t.slice(0,4);let c=`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(c<t)c=`${y+1}-${c.slice(5)}`;date=c}}
  if(!date&&(m=s.match(/\b(el|este|proximo|el proximo|este proximo) (domingo|lunes|martes|miercoles|jueves|viernes|sabado)\b/)||s.match(/(?<!\blos )\b(domingo|lunes|martes|miercoles|jueves|viernes|sabado)\b/))){
    const w=VZ_DOW[m[2]||m[1]],d=parseISO(t).getDay();date=addDays(t,((w-d+7)%7)||7)}
  if(!date&&(m=s.match(/\bel (dia )?(\d{1,2})\b(?! de la| y)/))){const d=+m[2];if(d>=1&&d<=31){let c=t.slice(0,8)+String(d).padStart(2,'0');if(c<t){const x=parseISO(t);x.setMonth(x.getMonth()+1,d);c=iso(x)}date=c}}
  // hora
  if(/\b(al )?medio ?dia\b/.test(s))time='12:00';
  if(!time)for(const m of s.matchAll(/\ba (las|la) (\w+)(?:[:.](\d{2}))?(?: (y media|y cuarto|y (\w+)|menos cuarto))?(?: (de la manana|de la tarde|de la noche|en la manana|en la tarde|en la noche|am|a m|pm|p m|horas))?/g)){
    let h=vzN(m[2]);if(h!=null&&h<=23){let mi=m[3]?+m[3]:0;
      if(m[4]==='y media')mi=30;else if(m[4]==='y cuarto')mi=15;else if(m[4]==='menos cuarto'){h=h-1;mi=45}else if(m[5]&&vzN(m[5])!=null)mi=vzN(m[5]);
      const q=m[6]||'';
      if(/tarde|noche|pm|p m/.test(q)){if(h<12)h+=12}
      else if(/manana|am|a m/.test(q)){if(h===12)h=0}
      else if(!/horas/.test(q)&&h>=1&&h<=6)h+=12;
      if(mi<60){time=String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0');break}}}
  if(!time&&(m=s.match(/\b(\d{1,2}):(\d{2})\b/))){let h=+m[1];if(h<=23){if(h>=1&&h<=6&&!/\b(am|a m)\b/.test(s))h+=12;time=String(h).padStart(2,'0')+':'+m[2]}}
  // área
  let area='';const A=AREAS().map(a=>a.id);
  const has=(id,re)=>A.includes(id)&&re.test(s);
  if(has('goto',/\bgo ?-?to\b/))area='goto';
  else if(has('ninas',/\b(ninas|hanna|amina|gatas|gatos|veterinari\w*|arena|concentrado)\b/))area='ninas';
  else if(has('redes',/\b(redes|instagram|reel|reels|post|historia|historias|tiktok|contenido|danni ?padu|dani ?padu)\b/))area='redes';
  else if(has('wewellness',/\b(we ?wellness|wellness|paciente|pacientes|consulta|sesion|terapia|taller|empresa)\b/))area='wewellness';
  else if(has('casa',/\b(casa|hogar|administracion|mercado|servicios|arriendo|aseo)\b/))area='casa';
  if(!kind)kind=(date||time)?'pendiente':'nota';
  // texto limpio
  let text=raw.trim().replace(/^(recu[eé]rdame( que)?|recordatorio[:,]?|pendiente[:,]?|tarea[:,]?|nota[:,]?|idea[:,]?|tengo una idea[:,]?)\s*/i,'').trim();
  text=text.charAt(0).toUpperCase()+text.slice(1);
  return {text,kind,date,time,area};
}

/* ---------- micrófono ---------- */
function voiceStart(){
  if(vz.on)return;
  vz.err='';vz.final=vz.draft?vz.draft.text+' ':'';vz.interim='';
  if(!VSR){vz.noSR=true;vzPaint();vzFocusText();return}
  try{
    const r=new VSR();r.lang='es-CO';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
    r.onresult=e=>{let it='';for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];if(x.isFinal)vz.final+=x[0].transcript.trim()+' ';else it+=x[0].transcript}vz.interim=it;vzPaint(true)};
    r.onerror=e=>{if(e.error==='no-speech'||e.error==='aborted')return;
      vz.err=e.error==='not-allowed'||e.error==='service-not-allowed'?'perm':'other';vz.wantStop=true;
      if(vz.err==='perm')vz.noSR=true};
    r.onend=()=>{if(vz.on&&!vz.wantStop){try{r.start();return}catch(_){}}vz.on=false;vz.rec=null;vzFinish()};
    vz.rec=r;vz.on=true;vz.wantStop=false;r.start();
  }catch(_){vz.on=false;vz.noSR=true;vz.err='other'}
  vzPaint();
}
function voiceStop(){vz.wantStop=true;if(vz.rec){try{vz.rec.stop()}catch(_){vz.on=false;vzFinish()}}else{vz.on=false;vzFinish()}}
function vzFinish(){
  const txt=(vz.final+' '+vz.interim).replace(/\s+/g,' ').trim();vz.interim='';
  if(txt){const p=vzParse(txt);vz.draft=vz.draft?{...vz.draft,text:p.text}:p;if(!vz.draft.touched){Object.assign(vz.draft,{kind:p.kind,date:p.date,time:p.time,area:p.area})}}
  vzPaint();
}
function vzFocusText(){setTimeout(()=>{const t=$('#vzText');if(t){t.focus();t.scrollIntoView({block:'center'})}},120)}

/* ---------- guardar ---------- */
function vzSave(){
  const d=vz.draft;if(!d||!d.text.trim())return toast('Primero dicta o escribe algo');
  const text=d.text.trim(),area=d.area||'',pfx=area?{}:{pf:newPf()},now=Date.now();let to=null;
  if(d.kind==='pendiente'||(d.kind==='recordatorio'&&d.time)){
    const x={id:uid(),text,date:d.date||today(),time:d.time||'',area,...pfx,done:false,doneAt:null,created:now,src:'voz',...(d.kind==='recordatorio'?{prio:true}:{})};
    T().items.push(x);to={t:'task',id:x.id};
  }else{
    const n={id:uid(),text,type:d.kind==='recordatorio'?'recordar':d.kind,area,...pfx,remind:d.kind==='recordatorio'?(d.date||today()):(d.date||''),pinned:false,done:false,created:now,src:'voz'};
    NOTES().items.push(n);to={t:'note',id:n.id};
  }
  VZ().items.unshift({id:uid(),text,kind:d.kind,date:d.date||'',time:d.time||'',area,created:now,to});
  vz.draft=null;vz.final='';save();
  toast(`🎙️ Guardado en ${to.t==='task'?'Pendientes':'Notas e ideas'}`);
  if(ui.tab==='voz')RENDER.voz();
}
function vzGo(it){
  if(!it.to)return;
  if(it.to.t==='task'){const x=T().items.find(y=>y.id===it.to.id);if(x){ui.taskDay=x.date;ui.taskArea=null}setTab('pendientes')}
  else{ui.noteQ='';setTab('inicio');setTimeout(()=>{const n=document.querySelector(`[data-note="${it.to.id}"]`);if(n){n.scrollIntoView({block:'center'});n.classList.add('flash')}},150)}
}
function vzWhere(it){
  if(!it.to)return '';
  if(it.to.t==='task'){const x=T().items.find(y=>y.id===it.to.id);if(!x)return '<span class="small muted">Ya no está en Pendientes</span>';
    return `✅ Pendientes · ${x.date===today()?'hoy':fmtShort(x.date)}${x.time?' · '+fmtTime(x.time):''}${x.done?' · hecho ✓':''}`}
  const n=NOTES().items.find(y=>y.id===it.to.id);if(!n)return '<span class="small muted">Ya no está en Notas</span>';
  const ty=NOTE_TYPES[n.type]||NOTE_TYPES.nota;return `${ty.e} Notas e ideas${n.remind?' · ⏰ '+fmtShort(n.remind):''}${n.done?' · archivada':''}`;
}

/* ---------- pantalla ---------- */
function vzPaint(onlyLive){
  if(ui.tab!=='voz')return;
  if(onlyLive){const l=$('#vzLive');if(l){l.innerHTML=`${esc(vz.final)}<span class="vz-int">${esc(vz.interim)}</span>`;l.scrollTop=l.scrollHeight;return}}
  RENDER.voz();
}
RENDER.voz=function(){
  const el=$('#sec-voz');if(!el)return;const d=vz.draft,L=VZ().items,A=AREAS();
  const fb=vz.noSR;
  el.innerHTML=`
  <div class="panel vz-hero ${vz.on?'rec':''}">
    ${fb?`<div class="vz-fb">🎤 <div><b>Dicta con el micrófono del teclado.</b><br><span class="small muted">${vz.err==='perm'?'Este navegador no dejó usar el micrófono de DanniOS.':'Aquí el dictado directo no está disponible.'} Toca la caja de abajo y luego el <b>micrófono 🎤 del teclado</b> de tu iPhone, iPad o Mac: lo que digas se escribe solo.</span></div></div>`
      :`<button class="vz-mic" id="vzMic" aria-label="${vz.on?'Detener':'Hablar'}">${vz.on?'<span class="vz-stop"></span>':ic('mic')}</button>
      <div class="vz-st">${vz.on?'<b>Te escucho…</b> Toca para terminar':d?'¿Quieres agregar algo más? Toca y sigue hablando':'<b>Toca y habla</b>'}</div>
      ${vz.on?`<div class="vz-live" id="vzLive">${esc(vz.final)}<span class="vz-int">${esc(vz.interim)}</span></div>`:''}
      ${!vz.on&&!d?`<div class="small muted vz-tip">Ejemplos: <i>"Recuérdame llamar a la EPS mañana a las 3 de la tarde"</i> · <i>"Idea para un reel sobre límites sanos"</i> · <i>"Tengo que comprar la arena de las niñas el viernes"</i></div>`:''}`}
  </div>
  ${(d||fb)&&!vz.on?vzReviewHTML(d||{text:'',kind:'nota',date:'',time:'',area:''}):''}
  <div class="panel">
    <div class="panel-head"><span class="ph-icon">${ic('mic')}</span><div style="margin-right:auto"><h3 style="margin:0">Lo que has dictado</h3><div class="small muted">${L.length?`${L.length} ${L.length===1?'nota de voz':'notas de voz'} · cada una ya quedó guardada en su lugar`:'Aquí verás todo lo que dictes'}</div></div></div>
    ${L.length?`<div class="vz-list">${L.slice(0,ui.vzMore?500:30).map(it=>{const k=VZ_KINDS[it.kind]||VZ_KINDS.nota,a=it.area?areaOf(it.area):null;
      return `<div class="vz-it"><div class="vz-it-top"><span class="vz-k">${k.e} ${k.l}</span>${a?`<span class="note-area">${a.emoji} ${esc(a.name)}</span>`:''}<span class="small muted" style="margin-left:auto">${relDays(iso(new Date(it.created)))} · ${fmtTime(new Date(it.created).toTimeString().slice(0,5))}</span></div>
        <div class="vz-it-t">${esc(it.text)}</div>
        <div class="vz-it-f"><button class="link small" data-vzgo="${it.id}">${vzWhere(it)} ›</button><button class="vz-x" data-vzdel="${it.id}" title="Quitar de esta lista (no borra el pendiente ni la nota)">✕</button></div></div>`}).join('')}</div>
      ${L.length>30&&!ui.vzMore?'<button class="link small" id="vzMore">Ver todas</button>':''}`:'<div class="empty">Todavía no has dictado nada.</div>'}
  </div>`;
  const mic=$('#vzMic');if(mic)mic.onclick=()=>vz.on?voiceStop():voiceStart();
  if(d||fb)vzBindReview();
  $$('[data-vzgo]',el).forEach(b=>b.onclick=()=>{const it=L.find(x=>x.id===b.dataset.vzgo);if(it)vzGo(it)});
  $$('[data-vzdel]',el).forEach(b=>b.onclick=()=>{VZ().items=VZ().items.filter(x=>x.id!==b.dataset.vzdel);save();RENDER.voz()});
  const mo=$('#vzMore');if(mo)mo.onclick=()=>{ui.vzMore=true;RENDER.voz()};
};
function vzReviewHTML(d){
  const A=AREAS();
  return `<div class="panel vz-rev">
    <div class="panel-head"><h3 style="margin:0">Revisa y guarda</h3><span class="small muted" style="margin-left:auto">Puedes corregir lo que haga falta</span></div>
    <textarea id="vzText" rows="3" placeholder="Toca aquí y dicta con el 🎤 del teclado, o escribe…">${esc(d.text)}</textarea>
    <div class="vz-kinds">${Object.entries(VZ_KINDS).map(([k,v])=>`<button class="vz-kb ${d.kind===k?'on':''}" data-vzk="${k}">${v.e} ${v.l}</button>`).join('')}</div>
    <div class="vz-row">
      <label class="field">${d.kind==='nota'||d.kind==='idea'?'Recordarme el (opcional)':'Fecha'}<input type="date" id="vzDate" value="${d.date||''}"></label>
      ${d.kind==='pendiente'||d.kind==='recordatorio'?`<label class="field">Hora (opcional)<input type="time" id="vzTime" value="${d.time||''}"></label>`:''}
      <label class="field">Área<select id="vzArea">${[...A,NO_AREA].map(a=>`<option value="${a.id}" ${a.id===(d.area||'')?'selected':''}>${a.emoji} ${esc(a.name)}</option>`).join('')}</select></label>
    </div>
    <div class="small muted vz-dest">Se guardará en <b>${d.kind==='pendiente'||(d.kind==='recordatorio'&&d.time)?'✅ Pendientes':'💡 Notas e ideas'}</b>${d.kind==='recordatorio'?(d.time?' con aviso a esa hora':' como "Para recordar", y te sale en el aviso "No olvides"'):''}.</div>
    <div class="vz-btns"><button class="btn" id="vzCancel">Descartar</button><button class="btn primary" id="vzOk">Guardar</button></div>
  </div>`;
}
function vzBindReview(){
  if(!vz.draft)vz.draft={text:'',kind:'nota',date:'',time:'',area:''};
  const d=vz.draft,ta=$('#vzText');
  ta.oninput=()=>{d.text=ta.value};
  ta.onblur=()=>{if(!d.touched&&ta.value.trim()){const p=vzParse(ta.value);const ch=p.kind!==d.kind||p.date!==d.date||p.time!==d.time||p.area!==d.area;if(ch&&!d.touched){Object.assign(d,{kind:p.kind,date:p.date,time:p.time,area:p.area});RENDER.voz()}}};
  $$('[data-vzk]').forEach(b=>b.onclick=()=>{d.text=ta.value;d.kind=b.dataset.vzk;d.touched=true;RENDER.voz()});
  $('#vzDate').onchange=e=>{d.date=e.target.value;d.touched=true};
  const tm=$('#vzTime');if(tm)tm.onchange=e=>{d.time=e.target.value;d.touched=true;RENDER.voz()};
  $('#vzArea').onchange=e=>{d.area=e.target.value;d.touched=true};
  $('#vzCancel').onclick=()=>{if(d.text.trim()&&!confirm('¿Descartar lo que dictaste?'))return;vz.draft=null;vz.final='';RENDER.voz()};
  $('#vzOk').onclick=()=>{d.text=ta.value;vzSave()};
}
function voiceQuick(){setTab('voz');voiceStart();if(vz.noSR)vzFocusText()}
