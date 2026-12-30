
/* =========================================================
   DanniOS — todo se guarda en este navegador y en tu Mac.
   IMPORTANTE: los nombres internos de almacenamiento (miPanel_…)
   no se cambian: ahí viven tus datos desde la primera versión.
   ========================================================= */
const KEY='miPanel_data_v1', SNAP='miPanel_snapshot', SNAP_DATE='miPanel_snapshot_date', UIKEY='miPanel_ui', THEMEKEY='dannios_theme';

/* ---------- utilidades ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseISO=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>iso(new Date());
const addDays=(s,n)=>{const d=parseISO(s);d.setDate(d.getDate()+n);return iso(d)};
const daysBetween=(a,b)=>Math.round((parseISO(b)-parseISO(a))/864e5);
const mondayOf=s=>{const d=parseISO(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)};
const addMonths=(ym,n)=>{const [y,m]=ym.split('-').map(Number);return iso(new Date(y,m-1+n,1)).slice(0,7)};
const addMonthsDate=(s,n)=>{const d=parseISO(s),day=d.getDate();const r=new Date(d.getFullYear(),d.getMonth()+n,1);r.setDate(Math.min(day,new Date(r.getFullYear(),r.getMonth()+1,0).getDate()));return iso(r)};
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
const fmtShort=s=>parseISO(s).toLocaleDateString('es-CO',{day:'numeric',month:'short'}).replace('.','');
const fmtWeekday=s=>parseISO(s).toLocaleDateString('es-CO',{weekday:'short'}).replace('.','');
const fmtLong=s=>cap(parseISO(s).toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'}));
const fmtFull=s=>parseISO(s).toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'});
const fmtDayShort=s=>cap(fmtWeekday(s))+', '+fmtShort(s);
const monthLabel=ym=>{const [y,m]=ym.split('-').map(Number);return cap(new Date(y,m-1,1).toLocaleDateString('es-CO',{month:'long',year:'numeric'}))};
const monthName=m=>cap(new Date(2026,m-1,1).toLocaleDateString('es-CO',{month:'long'}));
const monthShort=ym=>{const [y,m]=ym.split('-').map(Number);return cap(new Date(y,m-1,1).toLocaleDateString('es-CO',{month:'short'}).replace('.',''))};
const fmtTime=t=>{if(!t)return'';const [h,m]=t.split(':').map(Number);return `${((h+11)%12)+1}:${pad(m)} ${h<12?'a. m.':'p. m.'}`};
const relDays=d=>{const n=daysBetween(today(),d);return n===0?'hoy':n===1?'mañana':n===-1?'ayer':n>0?`en ${n} días`:`hace ${-n} días`};
const COP=new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0});
const money=v=>COP.format(Math.round(v||0));
const moneyCur=(v,c)=>c==='COP'?money(v):new Intl.NumberFormat('es-CO',{style:'currency',currency:c,maximumFractionDigits:2}).format(v);
const compact=v=>v>=1e6?(v/1e6).toLocaleString('es-CO',{maximumFractionDigits:1})+' M':v>=1e3?Math.round(v/1e3)+' mil':String(Math.round(v));
const fmtSize=b=>b>1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
const initials=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const PALETTE=['#2f6bff','#ff7b67','#14b8a6','#a855f7','#f59e0b','#ec4899','#22c55e','#0ea5e9','#ef4444','#8b5cf6'];
const colorFor=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return PALETTE[h%PALETTE.length]};

/* ---------- iconos ---------- */
const ICONS={
  home:'<path d="M3 9.5 12 3l9 6.5V20a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-6v6H4.5A1.5 1.5 0 0 1 3 20z"/>',
  check:'<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  checkc:'<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  paw:'<circle cx="5.5" cy="10.5" r="1.8"/><circle cx="9.2" cy="6" r="1.8"/><circle cx="14.8" cy="6" r="1.8"/><circle cx="18.5" cy="10.5" r="1.8"/><path d="M12 12.5c-2.8 0-5.8 3.6-5.8 6 0 1.4 1.1 2.3 2.5 2.3 1.3 0 2-.7 3.3-.7s2 .7 3.3.7c1.4 0 2.5-.9 2.5-2.3 0-2.4-3-6-5.8-6z"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="3"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="6" y1="15" x2="10" y2="15"/>',
  users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  book:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  video:'<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="3"/>',
  settings:'<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  search:'<circle cx="11" cy="11" r="7.5"/><line x1="21" y1="21" x2="16.5" y2="16.5"/>',
  lock:'<rect x="3" y="11" width="18" height="11" rx="3"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  arrow:'<line x1="7" y1="17" x2="17" y2="7"/><polyline points="8 7 17 7 17 16"/>',
  up:'<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
  down:'<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
  moon:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2M12 20.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M1.5 12h2M20.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  menu:'<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',
  clip:'<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  clock:'<circle cx="12" cy="12" r="9.5"/><polyline points="12 7 12 12 15.5 14"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  pulse:'<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  pill:'<path d="M10.5 20.5 3.5 13.5a4.95 4.95 0 0 1 7-7l7 7a4.95 4.95 0 0 1-7 7z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/>',
  plus:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  briefcase:'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="2" y1="13" x2="22" y2="13"/>',
  bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  insta:'<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1"/>',
  cart:'<circle cx="9" cy="21" r="1.3"/><circle cx="19" cy="21" r="1.3"/><path d="M1.5 2h3.2l2.6 13.2a2 2 0 0 0 2 1.6h9.4a2 2 0 0 0 2-1.6L22.5 7H6"/>',
  download:'<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
  upload:'<path d="M12 20V9"/><path d="m7 14 5-5 5 5"/><path d="M5 4h14"/>',
  phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v4"/><path d="M8 21h8"/>',
  bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  bulb:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>',
};
const ic=(n,cls='')=>`<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;

/* ---------- datos por defecto ---------- */
const NETWORKS={Instagram:'#e1306c',TikTok:'#06b6d4',YouTube:'#ef4444',Threads:'#64748b'};
const NET_SHORT={Instagram:'IG',TikTok:'TikTok',YouTube:'YT',Threads:'Threads'};
const FORMATS=['Carrusel','Reel','Video largo'];
const STATUSES=[['Idea','#94a3b8'],['Guion','#a78bfa'],['Grabado','#3b82f6'],['Programado','#f59e0b'],['Publicado','#22c55e']];
const stColor=s=>(STATUSES.find(x=>x[0]===s)||STATUSES[0])[1];

function defaults(){
  return {
    version:2,
    profile:{name:'Danni',role:'Psicóloga',photo:''},
    content:{posts:[],ideas:[]},
    finance:{
      tx:[],
      accounts:['Cash','DB Bancolombia','TC Davivienda'],
      currencies:['COP','USD','EUR'],
      rates:{USD:4000,EUR:4300},
      categories:[
        {id:'mercado',name:'Mercado y supermercado',type:'gasto',color:'#22c55e'},
        {id:'restaurantes',name:'Restaurantes y domicilios',type:'gasto',color:'#f59e0b'},
        {id:'transporte',name:'Transporte',type:'gasto',color:'#3b82f6'},
        {id:'vivienda',name:'Vivienda y servicios',type:'gasto',color:'#a855f7'},
        {id:'salud',name:'Salud y bienestar',type:'gasto',color:'#14b8a6'},
        {id:'mascotas',name:'Las niñas (mascotas)',type:'gasto',color:'#fb923c'},
        {id:'cuidado',name:'Ropa y cuidado personal',type:'gasto',color:'#ec4899'},
        {id:'suscripciones',name:'Suscripciones y apps',type:'gasto',color:'#6366f1'},
        {id:'contenido',name:'Equipo y gastos de contenido',type:'gasto',color:'#d4a14a'},
        {id:'entretenimiento',name:'Entretenimiento y salidas',type:'gasto',color:'#f43f5e'},
        {id:'educacion',name:'Educación y cursos',type:'gasto',color:'#0ea5e9'},
        {id:'deudas',name:'Deudas e intereses',type:'gasto',color:'#ef4444'},
        {id:'regalos',name:'Regalos y otros',type:'gasto',color:'#eab308'},
        {id:'credito',name:'Cuota crédito Davivienda',type:'gasto',color:'#b45309'},
        {id:'pago_tc',name:'Pago tarjetas de crédito',type:'gasto',color:'#be185d'},
        {id:'pagos_pend',name:'Pagos pendientes (abonos)',type:'gasto',color:'#e11d48'},
        {id:'otros',name:'Otros gastos',type:'gasto',color:'#94a3b8'},
        {id:'salario',name:'Salario',type:'ingreso',color:'#22c55e'},
        {id:'consulta',name:'Consulta psicológica',type:'ingreso',color:'#2f6bff'},
        {id:'marcas',name:'Ingresos por contenido / marcas',type:'ingreso',color:'#d4a14a'},
        {id:'empresas',name:'Servicios a empresas',type:'ingreso',color:'#0ea5e9'},
        {id:'intereses',name:'Intereses y rendimientos',type:'ingreso',color:'#0ea5e9'},
        {id:'otros_ing',name:'Otros ingresos',type:'ingreso',color:'#94a3b8'},
        {id:'transfer',name:'Transferencias entre mis cuentas',type:'ambos',color:'#64748b',excluded:true},
      ],
      budgets:{},
      rules:[
        {kw:'NOMINA|SALARIO',cat:'salario'},
        {kw:'PAGO TARJETA|PAGO TC|ABONO TARJETA|PAGO SUC VIRT TC|TRASLADO ENTRE|TRANSFERENCIA ENTRE CUENTAS',cat:'transfer'},
        {kw:'VETERINARI|PET SHOP|PETSHOP|LAIKA|AGROCAMPO|PUNTOS PET|MASCOTA',cat:'mascotas'},
        {kw:'RAPPI|IFOOD|DIDI FOOD|RESTAURANTE|CREPES|FRISBY|MCDONALD|EL CORRAL|JUAN VALDEZ|STARBUCKS|TOSTAO',cat:'restaurantes'},
        {kw:'EXITO|ÉXITO|CARULLA|JUMBO|OLIMPICA|D1|ARA |ISIMO|MAKRO|PRICESMART|METRO',cat:'mercado'},
        {kw:'UBER|DIDI|CABIFY|TAXI|INDRIVE|TRANSMILENIO|METRO DE MEDELLIN|PEAJE|TERPEL|PRIMAX|BIOMAX|GASOLINA|PARQUEADERO',cat:'transporte'},
        {kw:'EPM|CODENSA|ENEL|VANTI|ACUEDUCTO|CLARO|MOVISTAR|TIGO|ETB|WOM MOVIL|ARRIENDO|ADMINISTRACION',cat:'vivienda'},
        {kw:'NETFLIX|SPOTIFY|DISNEY|HBO|MAX.COM|PRIME VIDEO|YOUTUBE|APPLE.COM|ICLOUD|GOOGLE|CANVA|CAPCUT|OPENAI|CHATGPT|ADOBE|NOTION',cat:'suscripciones'},
        {kw:'DROGUERIA|FARMATODO|CRUZ VERDE|COLSUBSIDIO|EPS|ODONTO|GYM|SMARTFIT|BODYTECH',cat:'salud'},
        {kw:'FALABELLA|ZARA|H&M|KOAJ|ARTURO CALLE|SEPHORA|PELUQUERIA|SPA',cat:'cuidado'},
        {kw:'CINE COLOMBIA|CINEMARK|PROCINAL|TUBOLETA|BAR ',cat:'entretenimiento'},
        {kw:'INTERESES|CUOTA DE MANEJO|COMISION|IVA COMISION|4X1000|GMF',cat:'deudas'},
      ],
      lastImport:null,
      debts:[],
    },
    tasks:{items:[],autoCarry:true,carryColor:'#f59e0b'},
    personal:{appts:[],exams:[],events:[]},
    pets:{
      list:[
        {id:'hanna',name:'Hannä',species:'',breed:'',birth:'',weight:'',photo:'',color:'#f59e0b',emoji:'🐾',notes:''},
        {id:'amina',name:'Amina',species:'',breed:'',birth:'',weight:'',photo:'',color:'#a855f7',emoji:'🐾',notes:''},
      ],
      records:[],meds:[],
    },
    patients:{list:[]},
    therapy:{
      topics:['Ansiedad','Depresión','Duelo','Autoestima','Pareja y vínculos','Infancia y adolescencia','Familia y crianza','Trauma','Regulación emocional','Mindfulness y relajación','Habilidades sociales','Psicoeducación','Evaluación y pruebas','Formatos y consentimientos'],
      items:[],
    },
    psych:{custom:[],hidden:[]},
    ugc:{brands:[],collabs:[],rates:[]},
    companies:{list:[]},
    reviews:{list:[]},
    notes:{items:[]},
    instagram:{accounts:[],posts:{},followersHist:{},dailyNew:{},metricSets:{}},
    market:{stores:['Éxito','D1','Ara','Carulla','Jumbo','Olímpica','PriceSmart','Plaza de mercado','Tienda de barrio'],products:[],purchases:[],list:[],budget:{q:0,m:0},people:2,
      ideal:{frutas:30,proteinas:25,lacteos:12,granos:15,despensa:8,bebidas:5,snacks:5},day:{mode:'quincenal',day:1,weekday:6}},
    settings:{notif:{on:true,before:30,hour:'08:00',dayBefore:true,off:[]},weekly:{on:true,hour:'17:00'}},
    files:{},
    meta:{created:today(),lastBackup:null},
  };
}

/* ---------- guardar / cargar ---------- */
let state;
function load(){
  const d=defaults();
  try{
    const raw=localStorage.getItem(KEY);
    if(raw){
      const s=JSON.parse(raw);state={...d,...s};
      for(const k of Object.keys(d))if(d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k]))state[k]={...d[k],...(s[k]||{})};
      migrate(d);
    } else {state=d;migrate(d)}
  }catch(e){state=d;alert('No se pudieron leer los datos guardados. Si tienes un respaldo, impórtalo en Ajustes.')}
}
function migrate(d){
  // categorías nuevas que no existían en versiones anteriores
  const F=state.finance;
  for(const id of ['mascotas','consulta','credito','intereses','pago_tc','empresas','pagos_pend']){
    if(!F.categories.some(c=>c.id===id)){
      const c=d.finance.categories.find(x=>x.id===id);
      const at=F.categories.findIndex(x=>x.id===(c.type==='ingreso'?'otros_ing':'otros'));
      F.categories.splice(at<0?F.categories.length:at,0,c);
    }
  }
  if(!F.rules.some(r=>r.cat==='mascotas'))F.rules.splice(2,0,d.finance.rules.find(r=>r.cat==='mascotas'));
  if(!(state.meta.rulesV>=2)){
    const add=[
      {kw:'UBER ONE|WIX.COM|WIX COM',cat:'suscripciones'},
      {kw:'PAGO PSE BANCO DAVIVIENDA|PAGO PSE DAVIVIENDA|TRASLADO DE FONDO|PAGO SUC VIRT TC',cat:'transfer'},
      {kw:'C MANEJO|CUOTA MANEJO',cat:'deudas'},
      {kw:'MUNDO ANIMAL|DONKI',cat:'mascotas'},
      {kw:'ABONO INTERESES',cat:'intereses'},
    ];
    for(const r of add.reverse())if(!F.rules.some(x=>x.kw===r.kw)&&F.categories.some(c=>c.id===r.cat))F.rules.unshift(r);
    state.meta.rulesV=2;
  }
  if(!(state.meta.rulesV>=3)){
    // "WOM" (operador) se confundía con "WOMPI" (pasarela de pagos)
    F.rules.forEach(r=>{r.kw=String(r.kw).split('|').map(k=>k.trim().toUpperCase()==='WOM'?'WOM MOVIL':k).join('|')});
    const add=[
      {kw:'MERC EXPRESS',cat:'mercado'},
      {kw:'DELICIAS',cat:'restaurantes'},
      {kw:'FABRICATO|RIFLE',cat:'cuidado'},
    ];
    for(const r of add.reverse())if(!F.rules.some(x=>x.kw===r.kw)&&F.categories.some(c=>c.id===r.cat))F.rules.unshift(r);
    state.meta.rulesV=3;
  }
  if(!(state.meta.rulesV>=4)){
    // la cuota del crédito Davivienda (~$634.000) es un gasto real; el pago de la TC Davivienda no se cuenta
    if(!F.rules.some(r=>r.cat==='credito'))F.rules.unshift({kw:'PAGO PSE BANCO DAVIVIENDA',min:600000,max:670000,cat:'credito'});
    F.rules.forEach(r=>{if(r.kw==='ABONO INTERESES'&&r.cat==='otros_ing')r.cat='intereses'});
    F.tx.forEach(t=>{if(t.category==='otros_ing'&&/ABONO INTERESES/i.test(t.desc||''))t.category='intereses'});
    state.meta.rulesV=4;
  }
  if(!(state.meta.rulesV>=5)){
    // Los pagos de tarjetas de crédito desde la cuenta de ahorros SÍ cuentan como gasto (decisión de Danni)
    const TC=['PAGO PSE BANCO DAVIVIENDA','PAGO PSE DAVIVIENDA','PAGO SUC VIRT TC','PAGO TARJETA','PAGO TC','ABONO TARJETA'];
    F.rules.forEach(r=>{if(r.cat==='transfer')r.kw=String(r.kw).split('|').filter(k=>!TC.includes(k.trim().toUpperCase())).join('|')});
    F.rules=F.rules.filter(r=>String(r.kw).trim());
    if(!F.rules.some(r=>r.cat==='pago_tc'))F.rules.unshift({kw:TC.join('|'),cat:'pago_tc'});
    const ci=F.rules.findIndex(r=>r.cat==='credito');if(ci>0)F.rules.unshift(F.rules.splice(ci,1)[0]);
    F.tx.forEach(t=>{if(t.category==='transfer'&&TC.some(k=>String(t.desc||'').toUpperCase().includes(k)))t.category='pago_tc'});
    const tr=F.categories.find(c=>c.id==='transfer');if(tr&&tr.name==='Pago de tarjeta / transferencias propias')tr.name='Transferencias entre mis cuentas';
    state.meta.rulesV=5;
  }
  state.version=2;
}
function save(){
  try{if(typeof linkedSync==='function')linkedSync()}catch(e){}
  try{localStorage.setItem(KEY,JSON.stringify(state));scheduleMacBackup();if(typeof scheduleSync==='function')scheduleSync()}
  catch(e){toast('⚠️ No se pudo guardar: el almacenamiento del navegador está lleno o bloqueado. Descarga un respaldo.','bad')}
}
function dailySnapshot(){
  try{const t=today();if(localStorage.getItem(SNAP_DATE)!==t&&localStorage.getItem(KEY)){localStorage.setItem(SNAP,localStorage.getItem(KEY));localStorage.setItem(SNAP_DATE,t)}}catch(e){}
}

/* ---------- archivos adjuntos (IndexedDB del navegador) ---------- */
function fdb(){return new Promise((res,rej)=>{const r=indexedDB.open('danniosFiles',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function fput(id,rec){const db=await fdb();return new Promise((res,rej)=>{const t=db.transaction('files','readwrite');t.objectStore('files').put(rec,id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
async function fget(id){const db=await fdb();return new Promise(res=>{const q=db.transaction('files').objectStore('files').get(id);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}
async function fdel(id){const db=await fdb();return new Promise(res=>{const t=db.transaction('files','readwrite');t.objectStore('files').delete(id);t.oncomplete=()=>res();t.onerror=()=>res()})}
async function addFiles(list){
  const ids=[];
  for(const f of list){
    if(f.size>200*1048576){toast(`«${esc(f.name)}» es demasiado grande (máx. 200 MB)`,'bad');continue}
    const id=uid();
    try{await fput(id,{name:f.name,type:f.type,size:f.size,blob:f});state.files[id]={name:f.name,type:f.type||'',size:f.size,added:today()};ids.push(id)}
    catch(e){toast('No se pudo guardar el archivo: '+esc(e.message),'bad')}
  }
  save();return ids;
}
async function removeFiles(ids){for(const id of ids||[]){await fdel(id);delete state.files[id]}save()}
async function openFile(id,download=false){
  const r=await fget(id);if(!r)return toast('No encuentro ese archivo en este navegador. Puedes recuperarlo desde tu respaldo.','bad');
  const url=URL.createObjectURL(r.blob),a=document.createElement('a');a.href=url;
  const viewable=/^(image\/|application\/pdf|text\/|audio\/|video\/)/.test(r.type||'');
  if(download||!viewable)a.download=r.name;else a.target='_blank';
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},60000);
}
const extOf=n=>(String(n).split('.').pop()||'').toLowerCase();
const fileColor=n=>({pdf:'#ef4444',doc:'#2f6bff',docx:'#2f6bff',xls:'#16a34a',xlsx:'#16a34a',csv:'#16a34a',ppt:'#f97316',pptx:'#f97316',png:'#a855f7',jpg:'#a855f7',jpeg:'#a855f7',webp:'#a855f7',gif:'#a855f7',mp3:'#ec4899',m4a:'#ec4899',wav:'#ec4899',mp4:'#0ea5e9',mov:'#0ea5e9',txt:'#64748b'})[extOf(n)]||'#64748b';
function filesHTML(ids,editable){
  const list=(ids||[]).filter(id=>state.files[id]);
  if(!list.length)return editable?'<div class="small muted">Sin archivos adjuntos.</div>':'';
  return `<div class="files">${list.map(id=>{const f=state.files[id];return `<div class="file"><span class="dot" style="--c:${fileColor(f.name)}"></span>
    <button class="link" data-fopen="${id}" title="Abrir">${esc(f.name)}</button><span class="small muted">${fmtSize(f.size)}</span>
    <button class="btn ghost sm" data-fdl="${id}" title="Descargar">⬇</button>${editable?`<button class="btn ghost sm" data-fdel="${id}" title="Quitar">✕</button>`:''}</div>`}).join('')}</div>`;
}
function bindFileButtons(root,onDel){
  $$('[data-fopen]',root).forEach(b=>b.onclick=e=>{e.stopPropagation();openFile(b.dataset.fopen)});
  $$('[data-fdl]',root).forEach(b=>b.onclick=e=>{e.stopPropagation();openFile(b.dataset.fdl,true)});
  if(onDel)$$('[data-fdel]',root).forEach(b=>b.onclick=e=>{e.stopPropagation();onDel(b.dataset.fdel)});
}
/* Editor de adjuntos dentro de un formulario: devuelve {ids, commit(), rollback()} */
function attachEditor(box,initial){
  const st={ids:[...(initial||[])],added:[],removed:[]};
  const draw=()=>{box.innerHTML=`${filesHTML(st.ids,true)}<label class="btn sm" style="margin-top:8px;align-self:flex-start">${ic('clip')} Adjuntar archivos<input type="file" multiple hidden></label>`;
    bindFileButtons(box,id=>{st.ids=st.ids.filter(x=>x!==id);st.removed.push(id);draw()});
    $('input[type=file]',box).onchange=async e=>{const n=await addFiles([...e.target.files]);st.ids.push(...n);st.added.push(...n);draw()}};
  box.style.display='flex';box.style.flexDirection='column';draw();
  return{get ids(){return st.ids},commit:()=>removeFiles(st.removed),rollback:()=>removeFiles(st.added),addNow:async files=>{const n=await addFiles(files);st.ids.push(...n);st.added.push(...n);draw()}};
}

/* ---------- respaldo automático en una carpeta del Mac ---------- */
const fsOK='showDirectoryPicker' in window;
let macDir=null,macPerm='none',macTimer=null,macErrShown=false;
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('miPanelFS',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbGet(k){const db=await idb();return new Promise(r=>{const q=db.transaction('h').objectStore('h').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}
async function idbSet(k,v){const db=await idb();return new Promise(r=>{const t=db.transaction('h','readwrite');v===null?t.objectStore('h').delete(k):t.objectStore('h').put(v,k);t.oncomplete=()=>r();t.onerror=()=>r()})}
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState!=='visible'||!macDir||macPerm==='granted')return;
  try{const p=await macDir.queryPermission({mode:'readwrite'});if(p==='granted'){macPerm=p;await writeMacBackup();render()}}catch(e){}});
async function initMacBackup(){
  if(!fsOK)return;
  try{macDir=await idbGet('dir');if(macDir){macPerm=await macDir.queryPermission({mode:'readwrite'});if(macPerm==='granted')await writeMacBackup();render()}}catch(e){}
}
async function chooseMacFolder(){
  try{
    const d=await showDirectoryPicker({id:'mipanel',mode:'readwrite',startIn:macDir||'documents'});
    macDir=d;macPerm='granted';try{macPerm=await d.queryPermission({mode:'readwrite'});if(macPerm!=='granted')macPerm=await d.requestPermission({mode:'readwrite'})}catch(e){}
    await idbSet('dir',d);macErrShown=false;
    if(macPerm==='granted'&&await writeMacBackup())toast(`✅ Respaldo automático activado en la carpeta «${esc(d.name)}»`);
    else if(macPerm!=='granted')toast('Chrome no dio el permiso para guardar en esa carpeta. Inténtalo de nuevo y pulsa "Editar archivos".','bad');
    render();
  }catch(e){if(e.name!=='AbortError')toast('No se pudo usar esa carpeta: '+esc(e.message),'bad')}
}
async function reactivateMac(){
  let why='';
  if(!macDir)return chooseMacFolder();
  try{macPerm=await macDir.requestPermission({mode:'readwrite'})}catch(e){macPerm='prompt';why=e.name||'error'}
  if(macPerm==='granted'){
    macErrShown=true; // el aviso lo damos aquí
    if(await writeMacBackup()){macErrShown=false;toast('✅ Respaldo automático en tu Mac reactivado');return render()}
    why='write';
  }else if(!why)why=macPerm; // 'denied' o 'prompt' (cerraste la ventana de permiso)
  macErrShown=false;render();macFixHelp(why);
}
/* cuando Chrome no deja reactivar: elegir la carpeta otra vez siempre funciona */
function macFixHelp(why){
  const name=macDir?esc(macDir.name):'tu carpeta';
  const msg=why==='denied'?`Chrome tiene guardado que <b>no</b> se permite guardar en «${name}», por eso el botón Reactivar no hace nada.`
    :why==='write'?`Chrome dio el permiso, pero no pude escribir en «${name}». Puede que la carpeta se haya movido, renombrado o borrado, o que esté en iCloud y no se haya descargado.`
    :why==='prompt'?`No se confirmó el permiso (la ventanita de Chrome se cerró o no apareció).`
    :`Chrome no dejó usar de nuevo «${name}».`;
  openModal('Reactivar el respaldo en tu Mac',`<p style="margin-top:0">${msg}</p>
    <p><b>La solución:</b> vuelve a elegir la carpeta. Tus datos no se tocan y los respaldos que ya están en ella se conservan.</p>
    <ol class="small" style="line-height:1.8;padding-left:18px;margin:0 0 6px">
      <li>Pulsa <b>📁 Elegir la carpeta otra vez</b>.</li>
      <li>Busca y selecciona tu carpeta de respaldos${macDir?` («${name}»)`:''} y pulsa <b>Seleccionar</b>.</li>
      <li>Cuando Chrome pregunte, pulsa <b>Editar archivos</b>. Si te ofrece <b>"Permitir en cada visita"</b>, elígelo: así no volverá a quedar en pausa.</li></ol>
    <div class="modal-foot"><span class="spacer"></span><button class="btn" id="mfX">Ahora no</button><button class="btn primary" id="mfPick">📁 Elegir la carpeta otra vez</button></div>`,()=>{
    $('#mfX').onclick=()=>closeModal();
    $('#mfPick').onclick=()=>{closeModal(true);chooseMacFolder()};
  });
}
async function disableMac(){macDir=null;macPerm='none';await idbSet('dir',null);render();toast('Respaldo automático desactivado')}
function scheduleMacBackup(){if(macDir&&macPerm==='granted'){clearTimeout(macTimer);macTimer=setTimeout(writeMacBackup,1500)}}
async function writeFile(dir,name,data){const fh=await dir.getFileHandle(name,{create:true});const w=await fh.createWritable();await w.write(data);await w.close()}
const safeName=n=>String(n).replace(/[\\/:*?"<>|]+/g,'_').slice(0,120);
async function writeMacBackup(){
  if(!macDir)return false;
  try{
    state.meta.lastBackup=today();state.meta.lastMacBackup=new Date().toISOString();
    try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}
    const text=JSON.stringify(state,null,1);
    await writeFile(macDir,'DanniOS-respaldo-ULTIMO.json',text);
    if(typeof writeMacQueue==='function')await writeMacQueue();
    await writeFile(macDir,`DanniOS-respaldo-${today()}.json`,text);
    const names=[];for await(const [n] of macDir.entries())if(/^DanniOS-respaldo-\d{4}-\d{2}-\d{2}\.json$/.test(n))names.push(n);
    names.sort();for(const n of names.slice(0,-60))await macDir.removeEntry(n);
    // los archivos adjuntos se copian (una sola vez cada uno) a la subcarpeta "Archivos"
    const ids=Object.keys(state.files);
    if(ids.length){
      const ad=await macDir.getDirectoryHandle('Archivos',{create:true}),have=new Set();
      for await(const [n] of ad.entries())have.add(n.split('__')[0]);
      for(const id of ids)if(!have.has(id)){const r=await fget(id);if(r)await writeFile(ad,`${id}__${safeName(r.name)}`,r.blob)}
    }
    macErrShown=false;return true;
  }catch(e){
    if(e.name==='NotAllowedError'||e.name==='SecurityError'){macPerm='prompt';renderBackupBanner()}
    else if(!macErrShown){macErrShown=true;toast('⚠️ No se pudo guardar el respaldo en tu Mac ('+esc(e.message)+'). Revisa que la carpeta exista.','bad')}
    return false;
  }
}
async function restoreFromMac(){
  if(!macDir||macPerm!=='granted')return toast('Primero activa o reactiva el respaldo en tu Mac','bad');
  let fh=null;
  for(const n of ['DanniOS-respaldo-ULTIMO.json','MiPanel-respaldo-ULTIMO.json']){try{fh=await macDir.getFileHandle(n);break}catch(e){}}
  if(!fh)return toast('No encontré un respaldo en esa carpeta','bad');
  try{
    const s=JSON.parse(await (await fh.getFile()).text());
    if(!s||!s.finance||!s.tasks)throw 0;
    if(!confirm('Esto REEMPLAZARÁ los datos actuales por los del respaldo de tu Mac. ¿Continuar?'))return;
    let n=0;
    try{const ad=await macDir.getDirectoryHandle('Archivos');for await(const [name,h] of ad.entries()){const id=name.split('__')[0];if(s.files&&s.files[id]){const f=await h.getFile();await fput(id,{name:s.files[id].name,type:s.files[id].type,size:f.size,blob:f});n++}}}catch(e){}
    localStorage.setItem(KEY,JSON.stringify(s));load();render();toast(`✅ Datos restaurados desde tu Mac${n?` (con ${n} archivos)`:''}`);
  }catch(e){toast('El respaldo de la carpeta no se pudo leer','bad')}
}

/* ---------- respaldo manual (archivo .json con todo, incluidos los adjuntos) ---------- */
const blobToDataURL=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(b)});
async function exportBackup(){
  state.meta.lastBackup=today();save();
  const out={...state,_files:{}};
  for(const id of Object.keys(state.files)){const r=await fget(id);if(r)out._files[id]={name:r.name,type:r.type,data:await blobToDataURL(r.blob)}}
  download(`DanniOS-respaldo-${today()}.json`,JSON.stringify(out));
  toast('💾 Respaldo descargado. Guárdalo en iCloud, Drive o envíatelo por correo.');render();
}
function importBackup(file){
  const rd=new FileReader();rd.onload=async()=>{try{
    const s=JSON.parse(rd.result);if(!s||!s.finance||!s.tasks)throw 0;
    if(!confirm('Esto REEMPLAZARÁ todos los datos actuales por los del respaldo. ¿Continuar?'))return;
    const files=s._files||{};delete s._files;let n=0;
    for(const [id,f] of Object.entries(files)){const blob=await (await fetch(f.data)).blob();await fput(id,{name:f.name,type:f.type,size:blob.size,blob});n++}
    localStorage.setItem(KEY,JSON.stringify(s));load();toast(`✅ Respaldo restaurado${n?` con ${n} archivos`:''}`);render();
  }catch(e){toast('Ese archivo no es un respaldo válido de DanniOS','bad')}};rd.readAsText(file);
}

/* ---------- UI helpers ---------- */
let ui={tab:'inicio',week:mondayOf(today()),month:today().slice(0,7),taskDay:today(),txType:'',txCat:'',txAcc:'',txQ:'',
  calMonth:today().slice(0,7),calDay:today(),calOff:[],pet:'all',petType:'',patient:null,ptQ:'',ptStatus:'Activo',topic:'',resQ:'',psyYear:new Date().getFullYear(),healthTab:'prox',examTab:'pend'};
try{const u=JSON.parse(localStorage.getItem(UIKEY)||'{}');if(u.tab)ui.tab=u.tab;if(u.calOff)ui.calOff=u.calOff;if(u.pf)ui.pf=u.pf;if(u.homePf)ui.homePf=u.homePf}catch(e){}
const saveUI=()=>{try{localStorage.setItem(UIKEY,JSON.stringify({tab:ui.tab,calOff:ui.calOff,pf:ui.pf||'all',homePf:ui.homePf||'all'}))}catch(e){}};

function toast(msg,kind='',ms){
  const t=document.createElement('div');t.className='toast '+kind;t.innerHTML=msg;
  $('#toasts').appendChild(t);setTimeout(()=>t.remove(),ms||(kind==='bad'?7000:3800));return t;
}
let modalOnClose=null;
function openModal(title,html,onMount,wide=false,onClose=null){
  if(modalOnClose){const f=modalOnClose;modalOnClose=null;f()}
  $('#modalTitle').textContent=title;$('#modalBody').innerHTML=html;
  $('#modalBox').classList.toggle('wide',wide);$('#modal').classList.add('open');
  modalOnClose=onClose;
  onMount&&onMount($('#modalBody'));
  const f=$('#modalBody input[type=text]');if(f)setTimeout(()=>f.focus(),30);
}
/* closeModal(true) = se guardó; closeModal() = se canceló (deshace adjuntos nuevos) */
function closeModal(saved=false){
  const f=modalOnClose;modalOnClose=null;if(f&&!saved)f();
  $('#modal').classList.remove('open');$('#modalBody').innerHTML='';
}
$('#modalClose').onclick=()=>closeModal();
$('#modal').addEventListener('mousedown',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();$('#sres')&&$('#sres').classList.remove('open')}});
const opts=(arr,sel)=>arr.map(v=>{const [val,lbl]=Array.isArray(v)?v:[v,v];return `<option value="${esc(val)}" ${String(val)===String(sel)?'selected':''}>${esc(lbl)}</option>`}).join('');
function download(name,text,type='application/json'){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
}
const val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
function resizeImage(file,max=320){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(img.src);res(c.toDataURL('image/jpeg',.85))};img.onerror=rej;img.src=URL.createObjectURL(file)})}

/* ---------- navegación ---------- */
const SECTIONS={
  inicio:{t:'Inicio',icon:'home',g:''},
  midia:{t:'Mi día',icon:'sun',g:'',sub:'Cómo estás, qué hiciste y lo que tus días dicen de ti'},
  voz:{t:'Notas de voz',icon:'mic',g:'',sub:'Dicta y DanniOS lo guarda donde va'},
  pendientes:{t:'Pendientes',icon:'check',g:'personal',sub:'Tus tareas y actividades del día'},
  calendario:{t:'Calendario',icon:'calendar',g:'personal',sub:'Todo lo tuyo en un solo lugar'},
  semana:{t:'Mi semana',icon:'pulse',g:'personal',sub:'Tu reporte de cada viernes y tu seguimiento'},
  salud:{t:'Citas y salud',icon:'heart',g:'personal',sub:'Citas médicas y exámenes'},
  ninas:{t:'Las niñas',icon:'paw',g:'personal',sub:'Hannä y Amina'},
  mercado:{t:'Mercado',icon:'cart',g:'personal',sub:'Compras de la casa, despensa y presupuesto'},
  finanzas:{t:'Finanzas',icon:'card',g:'personal',sub:'En qué se te va el dinero'},
  pacientes:{t:'Pacientes',icon:'users',g:'pro',sub:'Seguimiento y pendientes por paciente'},
  empresas:{t:'Empresas',icon:'briefcase',g:'pro',sub:'Actividades, horas y pendientes con cada empresa'},
  ugc:{t:'UGC y marcas',icon:'bag',g:'pro',sub:'Colaboraciones, entregas y cobros'},
  banco:{t:'Banco terapéutico',icon:'book',g:'pro',sub:'Tus recursos de terapia por tema'},
  fechas:{t:'Fechas de psicología',icon:'star',g:'pro',sub:'Calendario comercial para crear contenido'},
  clientes:{t:'Clientes Go-To',icon:'phone',g:'pro',sub:'Las redes de tus clientes: parrilla, aprobaciones y su marca'},
  contenido:{t:'Contenido',icon:'video',g:'pro',sub:'Planificador de redes sociales'},
  instagram:{t:'Instagram',icon:'insta',g:'pro',sub:'Tus estadísticas reales, directo de Instagram'},
  ajustes:{t:'Ajustes y respaldo',icon:'settings',g:'end',sub:'Tu perfil, apariencia, acceso y copias de seguridad'},
};
$('#sections').innerHTML=Object.keys(SECTIONS).map(k=>`<section class="section" id="sec-${k}"></section>`).join('');

function navCount(k){
  const t=today();
  if(k==='pendientes'){const n=T().items.filter(x=>!x.done&&x.date===t&&taskIn(x)).length;return n||''}
  if(k==='ugc'){const n=state.ugc.collabs.filter(c=>c.due&&c.due<=addDays(t,3)&&!['Entregado','Pagado'].includes(c.stage)).length;return n||''}
  if(k==='pacientes'){const n=state.patients.list.reduce((a,p)=>a+(p.tasks||[]).filter(x=>!x.done).length,0);return n||''}
  return'';
}
function renderSide(){
  const c=ui.pf||'all';
  const item=(k,pf)=>{const s=SECTIONS[k],n=navCount(k);return `<button class="nav ${ui.tab===k&&(!pf||pf===c)?'on':''}" data-tab="${k}" ${pf?`data-tpf="${pf}"`:''}>${ic(s.icon)}<span>${s.t}</span>${n?`<span class="cnt">${n}</span>`:''}</button>`};
  const group=p=>`<div class="navlbl pflbl" style="--pc:${p.color}">${p.emoji} ${esc(p.name)}</div>${pfSections(p.id).map(k=>item(k,p.id)).join('')}`;
  $('#side').innerHTML=`<div class="brand"><div class="logo">D</div><div><b>DanniOS</b><span class="small muted">Tu sistema personal <span id="syncDot" class="syncdot"></span></span></div></div>
    ${pfSwitchHTML()}
    ${item('inicio')}${item('midia')}${item('voz')}${item('pendientes')}${item('calendario')}${item('semana')}
    ${c==='all'?PROFILES().map(group).join(''):group(pfOf(c))}
    <div class="side-foot">${item('ajustes')}<button class="side-me" id="sideMe"><span class="av"><span>${state.profile.photo?`<img src="${state.profile.photo}" alt="">`:esc(initials(state.profile.name))}</span></span><span><b>${esc(state.profile.name)}</b><small>${esc(state.profile.role||'')}</small></span></button></div>`;
  $('#sideMe').onclick=()=>{editProfile();closeSide()};
  $$('#side [data-tab]').forEach(b=>b.onclick=()=>{if(b.dataset.tpf&&b.dataset.tpf!==(ui.pf||'all'))ui.pf=b.dataset.tpf;setTab(b.dataset.tab);closeSide()});
  $$('#side [data-pf]').forEach(b=>b.onclick=()=>{setPf(b.dataset.pf)});
}
const closeSide=()=>{$('#side').classList.remove('open');$('#scrim').classList.remove('open')};
$('#scrim').onclick=closeSide;

function avatarHTML(){const p=state.profile;return p.photo?`<img src="${p.photo}" alt="">`:`<span style="font-weight:700">${esc(initials(p.name))}</span>`}
function renderTop(){
  const s=SECTIONS[ui.tab],t=today(),P=state.profile;
  const h=new Date().getHours(),greet=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches';
  const title=ui.tab==='inicio'?`<div><div class="hi">${greet} ✿</div><h1>Bienvenida, <em>${esc(P.name||'Danni')}</em></h1></div>`
    :`<div><h1 class="${s.t.length>15?'long':''}">${s.t}</h1><div class="sub">${pfChip(ui.pf||'all')} ${s.sub||''}</div></div>`;
  const dark=document.documentElement.getAttribute('data-theme')==='dark';
  $('#topbar').innerHTML=`<button class="circle-btn menu-btn" id="menuBtn" aria-label="Menú">${ic('menu')}</button>
    <select class="pfsel" id="pfTop" title="Cambiar de perfil" style="--pc:${pfOf(ui.pf||'all').color}">${[ALLPF,...PROFILES()].map(p=>`<option value="${p.id}" ${(ui.pf||'all')===p.id?'selected':''}>${p.emoji} ${esc(p.name)}</option>`).join('')}</select>
    <div class="ttl">${title}</div>
    <div class="search">${ic('search')}<input type="search" id="gsearch" placeholder="Buscar en DanniOS…" autocomplete="off"><div class="sres" id="sres"></div></div>
 <button class="circle-btn" id="vzTop" title="Dictar una nota de voz">${ic('mic')}</button><div style="position:relative"><button class="circle-btn" id="bellBtn" title="Recordatorios">${ic('bell')}${bellItems().length?`<span class="badge-n">${bellItems().length}</span>`:''}</button><div class="sres" id="bellBox" style="width:min(380px,90vw)"></div></div>
    <button class="circle-btn" id="themeBtn" title="${dark?'Modo claro':'Modo oscuro'}">${ic(dark?'sun':'moon')}</button>
    ${getAuth()?`<button class="circle-btn" id="lockBtn" title="Bloquear DanniOS">${ic('lock')}</button>`:''}
    <button class="circle-btn" id="avatarBtn" title="Mi perfil">${avatarHTML()}</button>`;
  $('#bellBtn').onclick=e=>{e.stopPropagation();openBell()};
  $('#vzTop').onclick=()=>voiceQuick();
  $('#pfTop').onchange=e=>setPf(e.target.value);
  $('#menuBtn').onclick=()=>{$('#side').classList.add('open');$('#scrim').classList.add('open')};
  $('#themeBtn').onclick=()=>{const d=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',d);try{localStorage.setItem(THEMEKEY,d)}catch(e){}render()};
  if($('#lockBtn'))$('#lockBtn').onclick=lockNow;
  $('#avatarBtn').onclick=editProfile;
  const gs=$('#gsearch');
  gs.oninput=()=>globalSearch(gs.value);
  gs.onfocus=()=>gs.value&&globalSearch(gs.value);
  document.addEventListener('mousedown',e=>{if(!e.target.closest('.search'))$('#sres')&&$('#sres').classList.remove('open');if(!e.target.closest('#bellBox')&&!e.target.closest('#bellBtn'))$('#bellBox')&&$('#bellBox').classList.remove('open')},{once:true});
}
function globalSearch(q){
  const box=$('#sres');q=q.trim().toLowerCase();if(q.length<2){box.classList.remove('open');return}
  const R=[],has=s=>String(s||'').toLowerCase().includes(q);
  state.patients.list.forEach(p=>{if(has(p.name)||has(p.code)||has(p.reason)||(p.updates||[]).some(u=>has(u.text)))R.push({t:p.name,s:'Paciente',go:()=>{ui.patient=p.id;ui.ptStatus='';setTab('pacientes')}})});
  T().items.forEach(x=>has(x.text)&&R.push({t:x.text,s:pfOf(taskPfs(x)[0]).emoji+' Pendiente · '+fmtShort(x.date),go:()=>{if(!taskIn(x))ui.pf='all';ui.taskDay=x.date;setTab('pendientes')}}));
  state.personal.appts.forEach(x=>(has(x.specialty)||has(x.doctor)||has(x.reason))&&R.push({t:`Cita: ${x.specialty||''} ${x.doctor||''}`,s:'Salud · '+fmtShort(x.date),go:()=>setTab('salud')}));
  state.personal.exams.forEach(x=>has(x.name)&&R.push({t:'Examen: '+x.name,s:'Salud',go:()=>setTab('salud')}));
  state.personal.events.forEach(x=>has(x.title)&&R.push({t:x.title,s:'Evento · '+fmtShort(x.date),go:()=>{ui.calMonth=x.date.slice(0,7);ui.calDay=x.date;setTab('calendario')}}));
  state.pets.records.forEach(x=>(has(x.title)||has(x.type)||has(x.notes))&&R.push({t:`${petOf(x.petId).name}: ${x.title||x.type}`,s:'Las niñas',go:()=>{ui.pet=x.petId;setTab('ninas')}}));
  state.pets.meds.forEach(x=>has(x.name)&&R.push({t:`${petOf(x.petId).name}: ${x.name}`,s:'Medicamento',go:()=>{ui.pet=x.petId;setTab('ninas')}}));
  state.therapy.items.forEach(x=>(has(x.title)||has(x.tags)||has(x.desc)||has(x.topic))&&R.push({t:x.title,s:'Banco · '+x.topic,go:()=>{ui.topic='';ui.resQ=x.title;setTab('banco')}}));
  state.content.posts.forEach(x=>has(x.title)&&R.push({t:x.title,s:pfOf(postPf(x)).emoji+' Contenido · '+fmtShort(x.date),go:()=>{ui.pf=postPf(x);ui.week=mondayOf(x.date);setTab('contenido')}}));
  state.content.ideas.forEach(x=>has(x.title)&&R.push({t:x.title,s:pfOf(postPf(x)).emoji+' Idea de contenido',go:()=>{ui.pf=postPf(x);setTab('contenido')}}));
  state.finance.tx.forEach(x=>(has(x.desc)||has(x.note))&&R.push({t:x.note||x.desc,s:`Finanzas · ${money(toCOP(x))}`,go:()=>{ui.pf=txPf(x);ui.month=x.date.slice(0,7);ui.txQ=x.desc;setTab('finanzas')}}));
  state.ugc.brands.forEach(x=>(has(x.name)||has(x.contact))&&R.push({t:x.name,s:'Marca',go:()=>{ui.ugcTab='marcas';setTab('ugc')}}));
  state.ugc.collabs.forEach(x=>(has(x.title)||has(x.notes))&&R.push({t:x.title,s:'UGC · '+brandOf(x.brandId).name,go:()=>{ui.ugcTab='tablero';setTab('ugc')}}));
  state.companies.list.forEach(c=>{if(has(c.name)||has(c.contact))R.push({t:c.name,s:'Empresa',go:()=>{ui.company=c.id;setTab('empresas')}});
    (c.acts||[]).forEach(a=>(has(a.title)||has(a.notes))&&R.push({t:a.title||a.type,s:`${c.name} · ${fmtShort(a.date)}`,go:()=>{ui.company=c.id;setTab('empresas')}}))});
  state.market.products.forEach(x=>has(x.name)&&R.push({t:x.name,s:'Mercado · '+prodStatus(x).l,go:()=>{ui.mkTab='despensa';ui.mkQ=x.name;setTab('mercado')}}));
  state.market.purchases.forEach(x=>(has(x.store)||has(x.notes))&&R.push({t:`Compra en ${x.store}`,s:`Mercado · ${fmtShort(x.date)} · ${money(purchTotal(x))}`,go:()=>{ui.mkTab='compras';setTab('mercado')}}));
  (state.finance.debts||[]).forEach(x=>(has(x.to)||has(x.concept))&&R.push({t:`Pago pendiente: ${x.to}`,s:`Saldo ${money(debtLeft(x))}`,go:()=>{ui.pf=debtPf(x);ui.finView='debts';setTab('finanzas')}}));
  Object.values(state.instagram.posts||{}).forEach(x=>has(x.caption)&&R.push({t:(x.caption||'').split('\n')[0].slice(0,70),s:`Instagram · ${fmtShort(x.date)} · ${fmtN(x.reach)} alcance`,go:()=>{const a=(state.instagram.accounts||[]).find(y=>y.id===x.acc);if(a)ui.pf=igPf(a);ui.igAcc=x.acc;setTab('instagram')}}));
  (state.notes.items||[]).forEach(x=>has(x.text)&&R.push({t:x.text.split('\n')[0].slice(0,70),s:`${(NOTE_TYPES[x.type]||NOTE_TYPES.nota).l}${x.area?' · '+areaOf(x.area).name:''}${x.done?' · archivada':''}`,go:()=>{ui.noteQ=x.text.slice(0,20);ui.noteAll=!!x.done;setTab('inicio')}}));
  state.reviews.list.forEach(x=>(has(x.best)||has(x.improve)||has(x.intent))&&R.push({t:`Mi semana ${fmtShort(x.start)}–${fmtShort(x.end)}`,s:'Reflexión',go:()=>{ui.review=x.id;setTab('semana')}}));
  psychDates(new Date().getFullYear()).forEach(x=>has(x.name)&&R.push({t:x.name,s:'Fecha de psicología · '+fmtShort(x.date),go:()=>setTab('fechas')}));
  box.innerHTML=R.length?R.slice(0,14).map((r,i)=>`<button data-i="${i}"><span>${esc(r.t)}</span><span class="tag">${esc(r.s)}</span></button>`).join(''):'<div class="empty">Sin resultados</div>';
  box.classList.add('open');
  $$('button',box).forEach(b=>b.onclick=()=>{box.classList.remove('open');$('#gsearch').value='';R[+b.dataset.i].go()});
}

function setTab(t){
  if(!SECTIONS[t])t='inicio';
  if(SEC_PF[t]){const c=ui.pf||'all';if(c==='all'||!SEC_PF[t].includes(c))ui.pf=SEC_PF[t][0];}
  applyPfTheme();
  ui.tab=t;saveUI();
  $$('.section').forEach(s=>s.classList.toggle('on',s.id==='sec-'+t));
  render();window.scrollTo({top:0});
}
const RENDER={};
function render(){
  if(!isUnlocked())return;
  renderSide();renderTop();renderBackupBanner();if(typeof renderAffirm==='function'&&!$('.af'))renderAffirm();
  (RENDER[ui.tab]||(()=>{}))();
  if(typeof mobileBar==='function'){mobileBar();mobileTop()}
}
function renderBackupBanner(){
  const el=$('#backupBanner');
  if(macDir&&macPerm!=='granted'){
    el.innerHTML=`<div class="alert warn">💾 <span style="flex:1">El respaldo automático en tu Mac está en pausa. Chrome pide tu permiso de nuevo para guardar en «${esc(macDir.name)}».</span><button class="btn sm primary" id="bkRe">Reactivar</button><button class="btn sm" id="bkPick">📁 Elegir carpeta otra vez</button></div>`;
    $('#bkRe').onclick=reactivateMac;$('#bkPick').onclick=chooseMacFolder;return;
  }
  const hasData=state.content.posts.length+state.finance.tx.length+state.tasks.items.length+state.patients.list.length>0;
  const lb=state.meta.lastBackup,days=lb?daysBetween(lb,today()):null;
  if(hasData&&(days===null||days>=7)){
    el.innerHTML=`<div class="alert info">💾 <span style="flex:1">${days===null?'Aún no tienes ningún respaldo de tus datos.':`Tu último respaldo fue hace ${days} días.`} Activa el respaldo automático en tu Mac o descarga uno.</span><button class="btn sm primary" id="bkNow">Respaldar ahora</button></div>`;
    $('#bkNow').onclick=()=>macDir&&macPerm==='granted'?writeMacBackup().then(()=>{toast('💾 Guardado en tu Mac');render()}):exportBackup();
  }else el.innerHTML='';
}

function editProfile(){
  const P=state.profile;let photo=P.photo;
  openModal('Mi perfil',`<div style="display:flex;gap:16px;align-items:center">
      <div class="circle-btn" id="ppv" style="width:76px;height:76px;font-size:24px">${avatarHTML()}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn sm">Cambiar foto<input type="file" id="pPh" accept="image/*" hidden></label><button class="btn ghost sm" id="pRm">Quitar foto</button></div></div>
    <div class="grid2"><label class="field">Nombre<input type="text" id="pN" value="${esc(P.name)}"></label><label class="field">Profesión / cargo<input type="text" id="pR" value="${esc(P.role)}"></label></div>
    <div class="modal-foot"><button class="btn" id="pC">Cancelar</button><button class="btn primary" id="pS">Guardar</button></div>`,()=>{
    $('#pPh').onchange=async e=>{const f=e.target.files[0];if(!f)return;photo=await resizeImage(f,320);$('#ppv').innerHTML=`<img src="${photo}" alt="">`};
    $('#pRm').onclick=()=>{photo='';$('#ppv').innerHTML=`<span>${esc(initials(val('pN')))}</span>`};
    $('#pC').onclick=()=>closeModal();
    $('#pS').onclick=()=>{P.name=val('pN')||'Danni';P.role=val('pR');P.photo=photo;save();closeModal(true);render()};
  });
}