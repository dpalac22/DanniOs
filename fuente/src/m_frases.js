
/* =========================================================
   FRASES QUE EMPODERAN (banner superior)
   ========================================================= */
const AF_CATS={personal:{l:'Personal',e:'💗',c:'#ec4899'},pro:{l:'Profesional',e:'🧠',c:'#7a5af0'},emp:{l:'Emprender',e:'🚀',c:'#f97316'}};
const AF_BASE=[
  // personal
  ['personal','No tienes que hacerlo todo hoy. Lo que hiciste ya cuenta.'],
  ['personal','Descansar también es avanzar. Tu bienestar no es negociable.'],
  ['personal','Eres suficiente, incluso en los días en que no lo sientes.'],
  ['personal','Hoy elijo tratarme con la misma ternura con la que acompaño a otros.'],
  ['personal','Tu ritmo es válido. No es una carrera, es tu camino.'],
  ['personal','Cada pequeño paso que das también es valentía.'],
  ['personal','Puedes con esto, y si hoy no puedes, mañana lo intentas de nuevo. Eso también es fuerza.'],
  ['personal','Mereces el mismo cuidado que le das a tu casa, a tus niñas y a tus sueños.'],
  ['personal','Poner límites es una forma de amarte.'],
  ['personal','Celebra lo que lograste hoy, por pequeño que parezca.'],
  ['personal','No necesitas tener todo resuelto para estar bien.'],
  ['personal','Tu calma es tu superpoder. Respira, vas bien.'],
  ['personal','Lo estás haciendo mejor de lo que crees, Danni.'],
  ['personal','Está bien pedir ayuda. Nadie construye solo.'],
  ['personal','Tu vida no tiene que verse perfecta para ser hermosa.'],
  // profesional
  ['pro','Tu trabajo transforma vidas, aunque no siempre lo veas.'],
  ['pro','Cada persona que acompañas se lleva un poco de tu luz.'],
  ['pro','Tu formación, tu escucha y tu sensibilidad son un regalo para el mundo.'],
  ['pro','Eres la psicóloga que tú misma hubieras necesitado.'],
  ['pro','Sostener el dolor de otros es un acto de enorme valentía. Gracias por hacerlo.'],
  ['pro','Tu conocimiento vale. Cobra lo que vale tu trabajo.'],
  ['pro','No tienes que saberlo todo; tienes que seguir aprendiendo, y lo haces.'],
  ['pro','Tu voz profesional merece ser escuchada. Compártela sin miedo.'],
  ['pro','Cuidar tu salud mental es parte de tu ética profesional.'],
  ['pro','Cada sesión, cada taller y cada contenido suman a algo más grande.'],
  ['pro','La confianza que la gente deposita en ti habla de quién eres.'],
  ['pro','Tu experiencia es única: nadie acompaña exactamente como tú.'],
  ['pro','Educar sobre salud mental también es sanar a una comunidad.'],
  ['pro','Eres profesional, eres humana, y las dos cosas están bien.'],
  // emprender
  ['emp','Emprender es de valientes, y tú ya diste el paso.'],
  ['emp','Wë Wellnëss y Go-To existen porque te atreviste a soñarlos.'],
  ['emp','Los resultados grandes se construyen con días pequeños como hoy.'],
  ['emp','No compares tu capítulo 3 con el capítulo 20 de alguien más.'],
  ['emp','Un "no" no es un fracaso, es una dirección.'],
  ['emp','Tu negocio crece al ritmo en que tú creces. Y estás creciendo.'],
  ['emp','La constancia vence al talento cuando el talento no es constante. Tú tienes ambos.'],
  ['emp','Cada cliente que llega es una prueba de que lo que haces tiene valor.'],
  ['emp','Está bien empezar imperfecto. Lo importante es empezar.'],
  ['emp','Eres la CEO de tu vida y de tus sueños.'],
  ['emp','Lo que hoy parece lento, mañana será tu historia de éxito.'],
  ['emp','Crear contenido es sembrar. La cosecha llega.'],
  ['emp','Tu propósito es más grande que tus miedos.'],
  ['emp','Construyes algo que antes no existía. Eso ya es un logro enorme.'],
  ['emp','Invertir en ti nunca es un gasto.'],
];
const AF=()=>{if(!state.affirm)state.affirm={custom:[],fav:[],hidden:'',cats:{personal:true,pro:true,emp:true}};const a=state.affirm;a.custom=a.custom||[];a.fav=a.fav||[];a.cats=a.cats||{personal:true,pro:true,emp:true};return a};
function afList(){const a=AF(),L=[...AF_BASE.map((x,i)=>({id:'b'+i,cat:x[0],t:x[1]})),...a.custom.map(x=>({id:x.id,cat:x.cat,t:x.t,mine:true}))];
  const on=L.filter(x=>a.cats[x.cat]!==false);return on.length?on:L}
let afIdx=null,afTimer=null;
function afStart(){const L=afList(),d=today(),seed=[...d].reduce((s,c)=>s*31+c.charCodeAt(0)>>>0,7);
  // empieza con una frase distinta cada día y luego rota
  if(afIdx==null)afIdx=seed%L.length}
function renderAffirm(){
  const el=$('#affirmBanner');if(!el)return;const a=AF();
  if(a.hidden===today()){el.innerHTML=`<button class="af-mini" id="afShow" title="Mostrar las frases">✨</button>`;$('#afShow').onclick=()=>{a.hidden='';save();renderAffirm()};return}
  afStart();const L=afList();afIdx=((afIdx%L.length)+L.length)%L.length;const f=L[afIdx],C=AF_CATS[f.cat]||AF_CATS.personal,fav=a.fav.includes(f.id);
  el.innerHTML=`<div class="af" style="--afc:${C.c}">
    <span class="af-cat">${C.e} ${C.l}</span>
    <p class="af-t" id="afT">${esc(f.t)}</p>
    <div class="af-btns"><button id="afPrev" title="Frase anterior">‹</button><button id="afNext" title="Otra frase">›</button>
      <button id="afFav" class="${fav?'on':''}" title="${fav?'Quitar de favoritas':'Guardar como favorita'}">${fav?'♥':'♡'}</button>
      <button id="afCfg" title="Mis frases y opciones">✎</button><button id="afHide" title="Ocultar por hoy">✕</button></div></div>`;
  $('#afPrev').onclick=()=>{afIdx--;renderAffirm();afArm()};$('#afNext').onclick=()=>{afIdx++;renderAffirm();afArm()};
  $('#afFav').onclick=()=>{a.fav=fav?a.fav.filter(i=>i!==f.id):[...a.fav,f.id];save();renderAffirm();if(!fav)toast('♥ Guardada en tus frases favoritas')};
  $('#afHide').onclick=()=>{a.hidden=today();save();renderAffirm();toast('Las frases vuelven mañana. Tócame ✨ si las quieres ver antes.')};
  $('#afCfg').onclick=editAffirm;
  const box=$('.af',el);box.onmouseenter=()=>box.dataset.hover='1';box.onmouseleave=()=>delete box.dataset.hover;
}
function afArm(){clearInterval(afTimer);afTimer=setInterval(()=>{const b=$('.af');if(!b||b.dataset.hover||document.hidden||$('#modal.open'))return;
  const t=$('#afT');if(t){t.classList.add('fade');setTimeout(()=>{afIdx++;renderAffirm()},450)}else{afIdx++;renderAffirm()}},30000)}
function editAffirm(){
  const a=AF(),favs=afList().concat(AF_BASE.map((x,i)=>({id:'b'+i,cat:x[0],t:x[1]}))).filter((x,i,arr)=>a.fav.includes(x.id)&&arr.findIndex(y=>y.id===x.id)===i);
  openModal('✨ Frases que te empoderan',`
    <div class="field">Mostrar frases de<div class="af-cats">${Object.entries(AF_CATS).map(([k,C])=>`<label class="check-line"><input type="checkbox" data-afc="${k}" ${a.cats[k]!==false?'checked':''}> ${C.e} ${C.l}</label>`).join('')}</div></div>
    <div class="field">Agrega tus propias frases<div class="rowline"><select id="afNc" style="width:auto">${Object.entries(AF_CATS).map(([k,C])=>`<option value="${k}">${C.e} ${C.l}</option>`).join('')}</select><input type="text" id="afNt" placeholder="Ej: Confío en mi proceso y en lo que estoy construyendo"><button type="button" class="btn sm" id="afAdd">Añadir</button></div></div>
    <div id="afMine">${a.custom.length?a.custom.map(x=>`<div class="af-item"><span>${AF_CATS[x.cat].e}</span><span style="flex:1">${esc(x.t)}</span><button type="button" class="btn ghost sm" data-afdel="${x.id}">✕</button></div>`).join(''):'<p class="small muted" style="margin:0">Aún no has agregado frases propias.</p>'}</div>
    ${favs.length?`<div class="field" style="margin-top:12px">♥ Tus favoritas${favs.map(x=>`<div class="af-item"><span>${AF_CATS[x.cat].e}</span><span style="flex:1">${esc(x.t)}</span></div>`).join('')}</div>`:''}
    <p class="small muted">Cambian solas cada 30 segundos y cada día empiezas con una distinta. Con ‹ › puedes pasarlas tú.</p>
    <div class="modal-foot"><span class="spacer"></span><button class="btn primary" id="afOk">Listo</button></div>`,()=>{
    const add=()=>{const t=val('afNt');if(!t)return;a.custom.push({id:uid(),cat:$('#afNc').value,t});save();closeModal(true);editAffirm();toast('✨ Frase agregada')};
    $('#afAdd').onclick=add;$('#afNt').onkeydown=e=>{if(e.key==='Enter')add()};
    $$('[data-afdel]').forEach(b=>b.onclick=()=>{a.custom=a.custom.filter(x=>x.id!==b.dataset.afdel);save();closeModal(true);editAffirm()});
    $('#afOk').onclick=()=>{$$('[data-afc]').forEach(i=>a.cats[i.dataset.afc]=i.checked);if(!Object.values(a.cats).some(Boolean))a.cats.personal=true;save();closeModal(true);renderAffirm()};
  });
}