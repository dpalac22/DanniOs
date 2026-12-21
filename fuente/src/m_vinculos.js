
/* =========================================================
   VÍNCULOS: lo que agendas en otras secciones aparece solo en Pendientes
   (Salud, Las niñas, Eventos, Empresas, UGC, Pagos pendientes)
   ========================================================= */
const LINK_SRC={
  salud_cita:{l:'Citas y salud',e:'🩺',tab:'salud',area:'personal',list:()=>state.personal.appts,
    text:x=>`Cita: ${x.specialty||'médica'}${x.doctor?' · '+x.doctor:''}`,info:x=>[x.place,x.reason].filter(Boolean).join(' · '),
    off:x=>x.status==='Cancelada',done:x=>x.status==='Realizada',setDone:(x,v)=>x.status=v?'Realizada':'Pendiente',open:x=>editAppt(x.id)},
  salud_examen:{l:'Citas y salud',e:'🧪',tab:'salud',area:'personal',list:()=>state.personal.exams,
    text:x=>`Examen: ${x.name||''}`,info:x=>x.place||'',done:x=>x.status==='Realizado',setDone:(x,v)=>x.status=v?'Realizado':'Pendiente',open:x=>editExam(x.id)},
  ninas:{l:'Las niñas',e:'🐾',tab:'ninas',area:'ninas',list:()=>state.pets.records,
    text:x=>`${petOf(x.petId).name}: ${x.title||x.type}`,info:x=>x.vet||'',done:x=>x.status==='Realizado',setDone:(x,v)=>x.status=v?'Realizado':'Pendiente',open:x=>editPetRecord(x.id)},
  evento:{l:'Calendario',e:'📅',tab:'calendario',area:'personal',list:()=>state.personal.events,
    text:x=>x.title||'Evento',info:()=>'',open:x=>editEvent(x.id)},
  empresa:{l:'Empresas',e:'🏢',tab:'empresas',area:'wewellness',list:()=>state.companies.list.flatMap(c=>(c.acts||[]).map(a=>{Object.defineProperty(a,'_co',{value:c,enumerable:false,configurable:true,writable:true});return a})),
    text:x=>`${x._co.name}: ${x.title||x.type}`,info:x=>x.type||'',off:x=>x.status==='Cancelada',done:x=>x.status==='Realizada',setDone:(x,v)=>x.status=v?'Realizada':'Programada',
    open:x=>{ui.company=x._co.id;setTab('empresas');setTimeout(()=>editAct(x._co.id,x.id),50)}},
  ugc:{l:'UGC y marcas',e:'🎬',tab:'ugc',area:'redes',list:()=>state.ugc.collabs.filter(c=>c.due),dateOf:x=>x.due,
    text:x=>`Entrega ${brandOf(x.brandId).name}: ${x.title||''}`,info:x=>x.stage||'',done:x=>['Entregado','Pagado'].includes(x.stage),open:()=>{ui.ugcTab='tablero';setTab('ugc')}},
  pagos:{l:'Pagos pendientes',e:'💸',tab:'finanzas',area:'personal',list:()=>(F().debts||[]).filter(d=>d.due),dateOf:x=>x.due,
    text:x=>`Pagar a ${x.to}${x.concept?' · '+x.concept:''}`,info:x=>`Saldo ${money(debtLeft(x))}`,done:x=>debtDone(x),open:()=>{ui.finView='debts';setTab('finanzas')}},
};
const LINKCFG=()=>{const t=T();if(!t.linkCfg)t.linkCfg={};Object.keys(LINK_SRC).forEach(k=>{if(!t.linkCfg[k])t.linkCfg[k]={on:true,area:LINK_SRC[k].area}});return t.linkCfg};
const linkKey=(s,id)=>s+':'+id;
function linkSource(x){if(!x||!x.lk)return null;const S=LINK_SRC[x.lk.s];if(!S)return null;let src=null;try{src=S.list().find(y=>y.id===x.lk.id)}catch(e){}return src?{S,src}:null}
let linkBusy=false;
/* crea / actualiza / quita las tareas vinculadas. No guarda: devuelve true si cambió algo */
function linkedSync(){
  if(linkBusy||!state||!state.tasks)return false;linkBusy=true;let ch=false;
  try{
    const C=LINKCFG(),t=today(),T0=T(),skip=T0.unlinked||(T0.unlinked={}),byKey={};
    T0.items.forEach(x=>{if(x.lk)byKey[linkKey(x.lk.s,x.lk.id)]=x});
    const seen=new Set();
    for(const [s,S] of Object.entries(LINK_SRC)){
      if(!C[s].on)continue;let L=[];try{L=S.list()||[]}catch(e){continue}
      for(const src of L){
        const k=linkKey(s,src.id),date=(S.dateOf?S.dateOf(src):src.date)||'',x=byKey[k];if(!date)continue;
        const off=S.off&&S.off(src),dn=S.done?!!S.done(src):false,text=S.text(src),time=src.time||'',info=S.info(src)||'';
        if(x){seen.add(k);
          if(off){if(!x.done){T0.items=T0.items.filter(y=>y!==x);ch=true}else{delete x.lk;ch=true}continue}
          // la fecha/hora/nombre cambiaron en la sección de origen → se actualiza la tarea
          if(x.lk.d!==date||x.lk.t!==time){x.date=date;x.time=time;delete x.origDate;delete x.missed;x.lk.d=date;x.lk.t=time;ch=true}
          if(x.lk.txt!==text){x.text=text;x.lk.txt=text;ch=true}
          if(x.lkInfo!==info){x.lkInfo=info;ch=true}
          if(S.done&&x.lk.dn!==dn){x.done=dn;x.doneAt=dn?(x.doneAt||Date.now()):null;x.lk.dn=dn;ch=true}
          continue}
        // nueva: solo para lo que viene (de hoy en adelante) y no esté hecho ni cancelado
        if(off||dn||date<t||skip[k])continue;
        T0.items.push({id:uid(),text,date,time,area:C[s].area||'',notes:'',done:false,doneAt:null,created:Date.now(),lk:{s,id:src.id,d:date,t:time,txt:text,dn:false},lkInfo:info});
        seen.add(k);ch=true;
      }
    }
    // el registro de origen se eliminó (o se apagó esa sección): se quita la tarea si no estaba hecha
    T0.items=T0.items.filter(x=>{if(!x.lk)return true;const k=linkKey(x.lk.s,x.lk.id);if(seen.has(k))return true;
      if(C[x.lk.s]&&C[x.lk.s].on&&linkSource(x))return true; // existe pero es del pasado: se conserva
      ch=true;if(x.done){delete x.lk;return true}return false});
  }finally{linkBusy=false}
  return ch;
}
/* marcar hecha en Pendientes → también queda hecha en la sección de origen */
function linkDoneToSource(x){const L=linkSource(x);if(!L||!L.S.setDone)return;L.S.setDone(L.src,x.done);x.lk.dn=x.done}
function linkBadge(x){if(!x.lk)return '';const S=LINK_SRC[x.lk.s];if(!S)return '';
  return `<button class="lkbadge" data-lkopen title="Abrir en ${esc(S.l)}">${S.e} ${esc(S.l)}</button>${x.lkInfo?`<span>📍 ${esc(x.lkInfo)}</span>`:''}`}
function openLinkSource(x){const L=linkSource(x);if(!L)return toast('Ya no encuentro el registro de origen','bad');L.S.open(L.src)}
function linkSettingsHTML(){const C=LINKCFG();
  return `<div class="field">🔗 Crear pendientes automáticamente desde otras secciones
    <div class="lk-cfg">${Object.entries(LINK_SRC).map(([k,S])=>`<div class="lk-row"><label class="check-line" style="flex:1"><input type="checkbox" data-lkon="${k}" ${C[k].on?'checked':''}> ${S.e} ${esc(S.l)}${k==='salud_cita'?' (citas)':k==='salud_examen'?' (exámenes)':k==='ugc'?' (entregas)':''}</label>
      <select data-lkarea="${k}" title="Área en Pendientes">${[...AREAS(),NO_AREA].map(a=>`<option value="${a.id}" ${a.id===(C[k].area||'')?'selected':''}>${a.emoji} ${esc(a.name)}</option>`).join('')}</select></div>`).join('')}</div>
    <p class="small muted" style="margin:6px 0 0">Lo que agendes en esas secciones aparece solo en tus pendientes del día, con su fecha y hora. Si cambias la fecha allá, se actualiza aquí; si la marcas hecha aquí, queda hecha allá.</p></div>`}
function readLinkSettings(){const C=LINKCFG();
  $$('[data-lkon]').forEach(i=>{const k=i.dataset.lkon,was=C[k].on;C[k].on=i.checked;
    if(was&&!i.checked)T().items=T().items.filter(x=>!(x.lk&&x.lk.s===k&&!x.done))});
  $$('[data-lkarea]').forEach(s=>{const k=s.dataset.lkarea;if(C[k].area!==s.value){C[k].area=s.value;T().items.forEach(x=>{if(x.lk&&x.lk.s===k&&!x.lkAreaSet)x.area=s.value})}});
}