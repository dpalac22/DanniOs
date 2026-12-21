
/* =========================================================
   FECHAS DE PSICOLOGÍA (calendario comercial)
   ========================================================= */
const PSY_CATS={'Salud mental':'#2f6bff','Infancia y familia':'#f59e0b','Relaciones':'#ec4899','Inclusión y diversidad':'#a855f7','Prevención':'#ef4444','Comercial':'#14b8a6','Profesión':'#d4a14a'};
/* reglas: {m,d} fecha fija · {m,nth,wd} n-ésimo día de la semana (wd 0=domingo) · nth:-1 = último · {m,wd,before} último wd antes del día "before" */
const PSY_DEFAULTS=[
  {id:'anio',m:1,d:1,name:'Año nuevo: propósitos y metas realistas',cat:'Comercial',idea:'Cómo plantear metas sin culpa ni autoexigencia'},
  {id:'bluemonday',m:1,nth:3,wd:1,name:'"Blue Monday" (el lunes "más triste")',cat:'Salud mental',idea:'Desmitificar el Blue Monday y hablar de la tristeza real'},
  {id:'abrazo',m:1,d:21,name:'Día Internacional del Abrazo',cat:'Relaciones',idea:'El contacto afectivo y la regulación emocional'},
  {id:'cancer',m:2,d:4,name:'Día Mundial contra el Cáncer',cat:'Salud mental',idea:'Acompañamiento emocional en el diagnóstico (psicooncología)'},
  {id:'internet',m:2,nth:2,wd:2,name:'Día de Internet Segura',cat:'Prevención',idea:'Ciberacoso, redes sociales y salud mental en adolescentes'},
  {id:'valentin',m:2,d:14,name:'San Valentín',cat:'Relaciones',idea:'Señales de una relación sana vs. dependencia emocional'},
  {id:'asperger',m:2,d:18,name:'Día Internacional del Síndrome de Asperger',cat:'Inclusión y diversidad',idea:'Neurodiversidad: mitos y realidades'},
  {id:'mujer',m:3,d:8,name:'Día Internacional de la Mujer',cat:'Inclusión y diversidad',idea:'Carga mental y autocuidado en mujeres'},
  {id:'sueno',m:3,wd:5,before:20,name:'Día Mundial del Sueño',cat:'Salud mental',idea:'Higiene del sueño y ansiedad nocturna'},
  {id:'felicidad',m:3,d:20,name:'Día Internacional de la Felicidad',cat:'Salud mental',idea:'La felicidad no es estar bien todo el tiempo'},
  {id:'down',m:3,d:21,name:'Día Mundial del Síndrome de Down',cat:'Inclusión y diversidad',idea:'Inclusión y apoyo a las familias'},
  {id:'bipolar',m:3,d:30,name:'Día Mundial del Trastorno Bipolar',cat:'Salud mental',idea:'Qué es (y qué no es) el trastorno bipolar'},
  {id:'autismo',m:4,d:2,name:'Día Mundial de Concienciación sobre el Autismo',cat:'Inclusión y diversidad',idea:'Señales tempranas y acompañamiento a familias'},
  {id:'salud',m:4,d:7,name:'Día Mundial de la Salud',cat:'Salud mental',idea:'No hay salud sin salud mental'},
  {id:'nino_co',m:4,nth:-1,wd:6,name:'Día de la Niñez (Colombia)',cat:'Infancia y familia',idea:'Validar las emociones de los niños'},
  {id:'mes_sm',m:5,d:1,name:'Inicia el Mes de la Salud Mental',cat:'Salud mental',idea:'Serie de contenido de todo el mes'},
  {id:'risa',m:5,nth:1,wd:0,name:'Día Mundial de la Risa',cat:'Comercial',idea:'El humor como recurso de afrontamiento'},
  {id:'materna',m:5,nth:1,wd:3,name:'Día Mundial de la Salud Mental Materna',cat:'Infancia y familia',idea:'Depresión posparto: señales y cómo pedir ayuda'},
  {id:'madre',m:5,nth:2,wd:0,name:'Día de la Madre (Colombia)',cat:'Infancia y familia',idea:'Maternidades reales y duelo en fechas especiales'},
  {id:'familia',m:5,d:15,name:'Día Internacional de las Familias',cat:'Infancia y familia',idea:'Comunicación asertiva en familia'},
  {id:'homofobia',m:5,d:17,name:'Día contra la Homofobia, Transfobia y Bifobia',cat:'Inclusión y diversidad',idea:'Salud mental en población LGBTIQ+'},
  {id:'esquizo',m:5,d:24,name:'Día Mundial de la Esquizofrenia',cat:'Salud mental',idea:'Romper el estigma sobre la esquizofrenia'},
  {id:'tabaco',m:5,d:31,name:'Día Mundial sin Tabaco',cat:'Prevención',idea:'Ansiedad y dejar de fumar'},
  {id:'tca',m:6,d:2,name:'Día Mundial de Acción por los TCA',cat:'Salud mental',idea:'Señales de un trastorno de la conducta alimentaria'},
  {id:'padre',m:6,nth:3,wd:0,name:'Día del Padre (Colombia)',cat:'Infancia y familia',idea:'Paternidad presente y emocionalmente disponible'},
  {id:'drogas',m:6,d:26,name:'Día Internacional contra el Uso Indebido de Drogas',cat:'Prevención',idea:'Consumo, adolescencia y factores protectores'},
  {id:'orgullo',m:6,d:28,name:'Día del Orgullo LGBTIQ+',cat:'Inclusión y diversidad',idea:'Acompañar desde la familia'},
  {id:'amistad',m:7,d:30,name:'Día Internacional de la Amistad',cat:'Relaciones',idea:'Amistades que suman y amistades que desgastan'},
  {id:'juventud',m:8,d:12,name:'Día Internacional de la Juventud',cat:'Infancia y familia',idea:'Ansiedad y presión social en jóvenes'},
  {id:'sept_amarillo',m:9,d:1,name:'Septiembre Amarillo: mes de prevención del suicidio',cat:'Prevención',idea:'Serie: hablar del suicidio salva vidas'},
  {id:'suicidio',m:9,d:10,name:'Día Mundial para la Prevención del Suicidio',cat:'Prevención',idea:'Señales de alerta y líneas de ayuda'},
  {id:'amor_amistad',m:9,nth:3,wd:6,name:'Amor y Amistad (Colombia)',cat:'Relaciones',idea:'Amor propio, límites y vínculos sanos'},
  {id:'alzheimer',m:9,d:21,name:'Día Mundial del Alzheimer',cat:'Salud mental',idea:'Cuidar al cuidador'},
  {id:'embarazo_ado',m:9,d:26,name:'Día de Prevención del Embarazo Adolescente',cat:'Prevención',idea:'Educación sexual y proyecto de vida'},
  {id:'oct_rosa',m:10,d:1,name:'Octubre Rosa / Día de las Personas de Edad',cat:'Salud mental',idea:'Acompañamiento emocional en el cáncer de mama'},
  {id:'salud_mental',m:10,d:10,name:'Día Mundial de la Salud Mental',cat:'Salud mental',idea:'Fecha principal del año: campaña especial'},
  {id:'perinatal',m:10,d:15,name:'Día del Duelo Gestacional y Perinatal',cat:'Infancia y familia',idea:'Duelos que no se ven: acompañar la pérdida perinatal'},
  {id:'halloween',m:10,d:31,name:'Halloween',cat:'Comercial',idea:'Los miedos en la infancia y cómo acompañarlos'},
  {id:'movember',m:11,d:1,name:'Noviembre Azul / Movember (salud masculina)',cat:'Salud mental',idea:'Hombres y expresión emocional'},
  {id:'bondad',m:11,d:13,name:'Día Mundial de la Bondad',cat:'Salud mental',idea:'Autocompasión: ser amable contigo'},
  {id:'tolerancia',m:11,d:16,name:'Día Internacional de la Tolerancia',cat:'Inclusión y diversidad',idea:'Diferencias y convivencia'},
  {id:'maltrato_inf',m:11,d:19,name:'Día Mundial para la Prevención del Abuso Infantil / Día del Hombre',cat:'Prevención',idea:'Señales de abuso infantil y cómo actuar'},
  {id:'psicologo',m:11,d:20,name:'Día del Psicólogo en Colombia · Día Universal del Niño',cat:'Profesión',idea:'Qué hace (y qué no) una psicóloga'},
  {id:'violencia_mujer',m:11,d:25,name:'Día de la Eliminación de la Violencia contra la Mujer',cat:'Prevención',idea:'Violencia psicológica: cómo reconocerla'},
  {id:'blackfriday',m:11,nth:4,wd:4,plus:1,name:'Black Friday (promociones de servicios)',cat:'Comercial',idea:'Paquetes de sesiones o talleres con descuento'},
  {id:'discapacidad',m:12,d:3,name:'Día Internacional de las Personas con Discapacidad',cat:'Inclusión y diversidad',idea:'Accesibilidad y salud mental'},
  {id:'navidad',m:12,d:24,name:'Navidad',cat:'Comercial',idea:'Duelo, soledad y conflictos familiares en fiestas'},
  {id:'fin_anio',m:12,d:31,name:'Cierre de año',cat:'Comercial',idea:'Balance del año sin autoexigencia'},
];
function resolveRule(r,y){
  const mi=r.m-1;
  if(r.d)return iso(new Date(y,mi,r.d));
  if(r.before){const d=new Date(y,mi,r.before-1);while(d.getDay()!==r.wd)d.setDate(d.getDate()-1);return iso(d)}
  if(r.nth===-1){const d=new Date(y,mi+1,0);while(d.getDay()!==r.wd)d.setDate(d.getDate()-1);return iso(d)}
  const d=new Date(y,mi,1);while(d.getDay()!==r.wd)d.setDate(d.getDate()+1);d.setDate(d.getDate()+7*(r.nth-1)+(r.plus||0));return iso(d);
}
function psychDates(y){
  const P=state.psych,out=[];
  PSY_DEFAULTS.forEach(r=>{if(!P.hidden.includes(r.id))out.push({id:r.id,date:resolveRule(r,y),name:r.name,cat:r.cat,idea:r.idea,builtin:true})});
  P.custom.forEach(c=>{if(c.recurring||+c.year===y)out.push({id:c.id,date:iso(new Date(y,c.m-1,c.d)),name:c.name,cat:c.cat,idea:c.idea,custom:true})});
  return out.sort((a,b)=>a.date.localeCompare(b.date));
}
function psychDatesBetween(a,b){const ya=+a.slice(0,4),yb=+b.slice(0,4),out=[];for(let y=ya;y<=yb;y++)out.push(...psychDates(y));return out.filter(x=>x.date>=a&&x.date<=b)}

RENDER.fechas=function(){
  const el=$('#sec-fechas'),y=ui.psyYear,t=today(),all=psychDates(y);
  const next=psychDatesBetween(t,addDays(t,60)).slice(0,4);
  const cats=Object.keys(PSY_CATS);
  el.innerHTML=`
  ${next.length?`<div class="subhead" style="margin-top:0">Próximas fechas</div><div class="upcoming">${next.map(x=>`<div class="up"><span class="w">${fmtDayShort(x.date)} · ${relDays(x.date)}</span><b>${esc(x.name)}</b><span class="small" style="opacity:.8">💡 ${esc(x.idea||'')}</span>
     <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap"><button class="btn sm" data-idea="${x.id}|${x.date}">Guardar idea</button><button class="btn sm" data-post="${x.id}|${x.date}">Programar post</button></div></div>`).join('')}</div>`:''}
  <div class="toolbar">
    <button class="btn icon" id="yPrev">‹</button><h2>${y}</h2><button class="btn icon" id="yNext">›</button>
    <div class="legend" style="margin-left:8px">${cats.map(c=>`<span><i style="--c:${PSY_CATS[c]};border-radius:50%"></i>${c}</span>`).join('')}</div>
    <div class="spacer"></div>
    ${state.psych.hidden.length?`<button class="btn ghost sm" id="unhide">Mostrar ${state.psych.hidden.length} fechas ocultas</button>`:''}
    <button class="btn primary" id="addDate">${ic('plus')} Agregar fecha</button>
  </div>
  <div class="year">${[...Array(12)].map((_,i)=>{const m=i+1,list=all.filter(x=>+x.date.slice(5,7)===m);
    return `<div class="panel"><div class="panel-head"><h3>${monthName(m)}</h3><span class="small muted">${list.length} fechas</span></div>
      ${list.map(x=>`<div class="mdate ${x.date<t?'past':''}" style="--c:${PSY_CATS[x.cat]||'#64748b'}"><div class="dn">${+x.date.slice(8)}</div>
        <div style="min-width:0"><div style="font-weight:550;line-height:1.3">${esc(x.name)}</div><div class="small muted" style="margin-top:2px">${esc(x.idea||'')}</div></div>
        <div class="acts"><button title="Guardar como idea de contenido" data-idea="${x.id}|${x.date}">💡</button><button title="Programar post" data-post="${x.id}|${x.date}">📅</button>${x.custom?`<button title="Editar" data-edit="${x.id}">✎</button>`:''}<button title="${x.custom?'Eliminar':'Ocultar'}" data-hide="${x.id}">✕</button></div></div>`).join('')||'<div class="empty">Sin fechas</div>'}
    </div>`}).join('')}</div>
  <p class="small muted">Las fechas que cambian cada año (como el Día de la Madre o el Día de la Niñez) se calculan solas. Revisa y ajusta las que necesites: puedes ocultar las que no te sirven y agregar las tuyas.</p>`;
  $('#yPrev').onclick=()=>{ui.psyYear--;RENDER.fechas()};$('#yNext').onclick=()=>{ui.psyYear++;RENDER.fechas()};
  if($('#unhide'))$('#unhide').onclick=()=>{state.psych.hidden=[];save();RENDER.fechas()};
  $('#addDate').onclick=()=>editPsychDate(null);
  const find=(id,date)=>psychDates(+date.slice(0,4)).find(x=>x.id===id);
  $$('[data-idea]',el).forEach(b=>b.onclick=()=>{const [id,date]=b.dataset.idea.split('|'),x=find(id,date);
    state.content.ideas.unshift({id:uid(),title:`${x.name} (${fmtShort(date)}): ${x.idea||''}`,network:'',format:'',notes:`Fecha: ${fmtFull(date)}`});save();toast('💡 Guardada en tu banco de ideas de Contenido')});
  $$('[data-post]',el).forEach(b=>b.onclick=()=>{const [id,date]=b.dataset.post.split('|'),x=find(id,date);
    ui.week=mondayOf(date);editPost(null,date,{title:x.name,notes:`💡 ${x.idea||''}`});});
  $$('[data-hide]',el).forEach(b=>b.onclick=()=>{const id=b.dataset.hide,c=state.psych.custom.find(x=>x.id===id);
    if(c){if(!confirm('¿Eliminar esta fecha?'))return;state.psych.custom=state.psych.custom.filter(x=>x!==c)}else state.psych.hidden.push(id);save();RENDER.fechas()});
  $$('[data-edit]',el).forEach(b=>b.onclick=()=>editPsychDate(b.dataset.edit));
};
function editPsychDate(id){
  const c=id?state.psych.custom.find(x=>x.id===id):{name:'',m:new Date().getMonth()+1,d:1,recurring:true,year:ui.psyYear,cat:'Salud mental',idea:''};
  openModal(id?'Editar fecha':'Nueva fecha importante',`
    <label class="field">Nombre<input type="text" id="qN" value="${esc(c.name)}" placeholder="Ej: Aniversario de mi consultorio"></label>
    <div class="grid3"><label class="field">Día<input type="number" id="qD" min="1" max="31" value="${c.d}"></label>
      <label class="field">Mes<select id="qM">${opts([...Array(12)].map((_,i)=>[i+1,monthName(i+1)]),c.m)}</select></label>
      <label class="field">Categoría<select id="qC">${opts(Object.keys(PSY_CATS),c.cat)}</select></label></div>
    <label class="check-line"><input type="checkbox" id="qR" ${c.recurring?'checked':''}> Se repite todos los años</label>
    <label class="field">Idea de contenido (opcional)<input type="text" id="qI" value="${esc(c.idea)}"></label>
    <div class="modal-foot"><button class="btn" id="qX">Cancelar</button><button class="btn primary" id="qS">Guardar</button></div>`,()=>{
    $('#qX').onclick=()=>closeModal();
    $('#qS').onclick=()=>{const v={name:val('qN'),d:Math.min(31,Math.max(1,+val('qD')||1)),m:+val('qM'),cat:val('qC'),recurring:$('#qR').checked,year:ui.psyYear,idea:val('qI')};
      if(!v.name)return toast('Escribe el nombre de la fecha','bad');
      if(id)Object.assign(c,v);else state.psych.custom.push({id:uid(),...v});save();closeModal(true);RENDER.fechas()};
  });
}