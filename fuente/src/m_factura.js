
/* =========================================================
   MERCADO · LEER FACTURAS DESDE UNA FOTO (lector incluido, sin internet)
   Motor: Tesseract.js 5 (Apache 2.0) + modelo de español, incluidos en el archivo.
   ========================================================= */
let ocrWorkerP=null;
function ocrBytes(id){const el=document.getElementById(id);if(!el)return null;const bin=atob(el.textContent.trim()),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
function ocrGetWorker(onProgress){
  if(ocrWorkerP)return ocrWorkerP;
  ocrWorkerP=(async()=>{
    const lib=ocrBytes('ocr-lib'),core=ocrBytes('ocr-core'),wk=ocrBytes('ocr-worker'),spa=ocrBytes('ocr-spa');
    if(!lib||!core||!wk||!spa)throw new Error('El lector de facturas no está incluido en este archivo.');
    if(!window.Tesseract)await new Promise((res,rej)=>{const s=document.createElement('script');s.src=URL.createObjectURL(new Blob([lib],{type:'text/javascript'}));s.onload=res;s.onerror=()=>rej(new Error('No se pudo iniciar el lector'));document.head.appendChild(s)});
    const workerPath=URL.createObjectURL(new Blob([core,';',wk],{type:'text/javascript'}));
    const w=await Tesseract.createWorker([{code:'spa',data:spa}],1,{workerPath,corePath:'incluido.js',workerBlobURL:false,cacheMethod:'none',gzip:true,
      logger:m=>{if(onProgress&&ocrWorkerP._cb)ocrWorkerP._cb(m)}});
    return w;
  })();
  ocrWorkerP.catch(()=>{ocrWorkerP=null});
  return ocrWorkerP;
}
/* recorta el papel de la factura (lo más claro y sin color) para ignorar la mesa o el fondo */
function ocrFindPaper(img){
  const W=240,H=Math.max(1,Math.round(img.height*W/img.width)),c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d');x.drawImage(img,0,0,W,H);const a=x.getImageData(0,0,W,H).data,V=new Uint8Array(W*H),S=new Float32Array(W*H),hist=new Array(256).fill(0);
  for(let i=0,j=0;i<a.length;i+=4,j++){const mx=Math.max(a[i],a[i+1],a[i+2]),mn=Math.min(a[i],a[i+1],a[i+2]);V[j]=mx;S[j]=mx?(mx-mn)/mx:0;hist[mx]++}
  const tot=W*H;let sum=0;for(let t=0;t<256;t++)sum+=t*hist[t];let sB=0,wB=0,best=0,th=160;
  for(let t=0;t<256;t++){wB+=hist[t];if(!wB)continue;const wF=tot-wB;if(!wF)break;sB+=t*hist[t];const mB=sB/wB,mF=(sum-sB)/wF,v=wB*wF*(mB-mF)*(mB-mF);if(v>best){best=v;th=t}}
  const m=new Uint8Array(W*H);for(let j=0;j<W*H;j++)m[j]=V[j]>th&&S[j]<.22?1:0;
  // componente clara más grande
  const lab=new Int32Array(W*H);let bestN=0,bb=null,id=0;
  for(let s0=0;s0<W*H;s0++){if(!m[s0]||lab[s0])continue;id++;const st=[s0];lab[s0]=id;let n=0,x0=W,x1=0,y0=H,y1=0;
    while(st.length){const p=st.pop(),px=p%W,py=(p/W)|0;n++;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;
      for(const q of [px>0?p-1:-1,px<W-1?p+1:-1,py>0?p-W:-1,py<H-1?p+W:-1])if(q>=0&&m[q]&&!lab[q]){lab[q]=id;st.push(q)}}
    if(n>bestN){bestN=n;bb=[x0,y0,x1,y1]}}
  if(!bb)return null;const f=img.width/W,area=(bb[2]-bb[0]+1)*(bb[3]-bb[1]+1);
  if(area<tot*.12||area>tot*.95)return null;
  const mx=Math.round(W*.015),my=Math.round(H*.01);
  return{x:Math.max(0,(bb[0]-mx)*f),y:Math.max(0,(bb[1]-my)*f),w:Math.min(img.width,(bb[2]-bb[0]+1+2*mx)*f),h:Math.min(img.height,(bb[3]-bb[1]+1+2*my)*f)};
}
const ocrImgCache=new WeakMap();
async function ocrLoadImg(file){
  if(ocrImgCache.has(file))return ocrImgCache.get(file);
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('No pude abrir esa imagen. Usa una foto JPG o PNG.'));i.src=URL.createObjectURL(file)});
  const r={img,crop:ocrFindPaper(img)||{x:0,y:0,w:img.width,h:img.height}};ocrImgCache.set(file,r);return r;
}
async function ocrPrep(file,mode){
  const {img,crop}=await ocrLoadImg(file);
  // el papel queda de ~1800 px de ancho (letra grande y nítida para el lector)
  const sc=Math.min(3.2,Math.max(1,Math.min(1800/crop.w,4200/crop.h))),c=document.createElement('canvas');c.width=Math.round(crop.w*sc);c.height=Math.round(crop.h*sc);
  const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(img,crop.x,crop.y,crop.w,crop.h,0,0,c.width,c.height);
  const W=c.width,H=c.height,d=x.getImageData(0,0,W,H),a=d.data;
  if(mode==='gray'){for(let i=0;i<a.length;i+=4){const g=Math.round(.299*a[i]+.587*a[i+1]+.114*a[i+2]);a[i]=a[i+1]=a[i+2]=g}}
  else{
    // el canal más claro borra resaltadores de color; umbral local para sombras y papel arrugado
    const g=new Uint8Array(W*H);for(let i=0,j=0;i<a.length;i+=4,j++)g[j]=Math.max(a[i],a[i+1],a[i+2]);
    const I=new Float64Array((W+1)*(H+1));for(let y=0;y<H;y++){let row=0;for(let xx=0;xx<W;xx++){row+=g[y*W+xx];I[(y+1)*(W+1)+xx+1]=I[y*(W+1)+xx+1]+row}}
    const r=Math.max(12,Math.round(W/45)),k=mode==='bin2'?.12:.18;
    for(let y=0;y<H;y++){const y0=Math.max(0,y-r),y1=Math.min(H,y+r+1);for(let xx=0;xx<W;xx++){const x0=Math.max(0,xx-r),x1=Math.min(W,xx+r+1);
      const mean=(I[y1*(W+1)+x1]-I[y0*(W+1)+x1]-I[y1*(W+1)+x0]+I[y0*(W+1)+x0])/((y1-y0)*(x1-x0)),j=y*W+xx,v=g[j]<mean*(1-k)?0:255,i=j*4;a[i]=a[i+1]=a[i+2]=v}}}
  x.putImageData(d,0,0);return c;
}
async function ocrRead(file,onStatus){
  const w=await ocrGetWorker(true);
  const results=[],modes=['bin','gray','bin2'],N=modes.length;
  for(const [i,mode] of modes.entries()){
    const msg=`Leyendo la factura (pasada ${i+1})…`;
    onStatus&&onStatus(msg,i/N);
    ocrWorkerP._cb=m=>{if(m.status==='recognizing text')onStatus&&onStatus(msg,(i+m.progress)/N)};
    await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
    const r=await w.recognize(await ocrPrep(file,mode),{rotateAuto:true});
    const parsed=parseReceipt(r.data.text);parsed.conf=r.data.confidence;results.push(parsed);
    if(parsed.score>=100)break;
  }
  ocrWorkerP._cb=null;
  results.sort((a,b)=>b.score-a.score);let best=results[0];
  // si ninguna pasada cuadró, junto los productos que una pasada vio y otra no, y pruebo si así cuadra
  if(best.score<100&&results.length>1){const m=rcMerge(results);if(m&&m.score>best.score)best=m}
  // datos de encabezado que otra pasada sí leyó
  for(const o of results.slice(1)){
    if(!best.store&&o.store)best.store=o.store;if(!best.nit&&o.nit)best.nit=o.nit;if(!best.pay&&o.pay)best.pay=o.pay;
    if(!best.date&&o.date){best.date=o.date;best.time=o.time}}
  best.checks=best.checks.filter(c=>!(/almacén/.test(c.t)&&best.store||/fecha/.test(c.t)&&best.date||/medio de pago/.test(c.t)&&best.pay));
  return best;
}

/* ---------- interpretar el texto ---------- */
const RC_STORES=[['Carulla',/CARULLA/],['Éxito',/\bEXITO\b|ALMACENES EXITO/],['D1',/\bD1\b|KOBA COLOMBIA|TIENDAS D1/],['Ara',/\bARA\b|JERONIMO MARTINS/],['Olímpica',/OLIMPICA|SUPERTIENDAS|\bSAO\b/],
  ['Jumbo',/JUMBO|CENCOSUD/],['Metro',/\bMETRO\b/],['PriceSmart',/PRICE ?SMART|900\.?319\.?753/],['Makro',/MAKRO/],['Surtimax',/SURTIMAX/],['Super Inter',/SUPER ?INTER\b/],['Euro',/EUROSUPERMERCADOS|\bEURO\b/],
  ['Colsubsidio',/COLSUBSIDIO/],['Isimo',/\bIS[I1]?MO\b|PLAN B INVESTMENTS|901\.?613\.?496/],['Mercacentro',/MERCACENTRO/],['La Vaquita',/VAQUITA/],['Consumo',/\bCONSUMO\b/],['Comfandi',/COMFANDI/],['Farmatodo',/FARMATODO/],['Cruz Verde',/CRUZ VERDE/]];
const RC_SKIP=/\b(NIT|TEL|TELEFONO|DIRECCION|RESOLUCION|FACTURA|CAJA|CAJERO|CODIGO|DESCRIPCION|VALOR TOTAL|FECHA|HORA|CUFE|AUTORIZA|REGIMEN|RESPONSABLE|GRACIAS|ARTICULOS|ITEMS|UNIDADES|CAMBIO|RECIBIDO|BASE|IMPUESTO|IVA|INC|CLIENTE|DOCUMENTO|PUNTOS|SALDO|REDEBAN|CREDIBANCO|APROBACION|AUTORIZACION|COMPROBANTE|TRANSACCION|TERMINAL|VENDEDOR|SUCURSAL|PREFIJO|VIGENCIA|RANGO|WWW|HTTP|CORREO|EMAIL|PEDIDO|FEVP|FE|CONSECUTIVO|TIQUETE|TICKET|POS)\b|^(NO\.?|N°|#)\s|C\.C\./;
const RC_PAY=[['Débito',/DEBITO|DÉBITO|MAESTRO|\bELECTRON\b|TARJETA DEBITO/],['Tarjeta de crédito',/CREDITO|CRÉDITO|VISA|MASTERCARD|MASTER CARD|AMEX|AMERICAN EXPRESS|DINERS/],['Transferencia',/NEQUI|DAVIPLATA|TRANSFERENCIA|\bPSE\b|BRE-?B|\bQR\b/],['Efectivo',/EFECTIVO/]];
const RC_DISC=/\b(DESC|DESCUENTO|DCTO|DCTOS|DTO|AHORRO|AHORRA|PROMO|PROMOCION|REBAJA|OFERTA|BONO|CUPON|DESCTO)\b/;
const MONEY_END=/(-?\s?\$?\s?\d{1,3}(?:[.,]\d{3})+(?:,\d{2})?|-?\s?\$?\s?\d{4,6})(?:\s+[A-Z*]{1,2})?\s*$/;
function rcMoney(s){if(s==null)return null;s=String(s).replace(/[$\s]/g,'');const neg=/^-/.test(s);s=s.replace(/^-/,'');
  let n;if(/^\d{1,3}([.,]\d{3})+,\d{2}$/.test(s))n=+s.replace(/[.,](?=\d{3})/g,'').replace(',','.');else n=+s.replace(/[.,]/g,'');return isNaN(n)?null:(neg?-n:n)}
function rcNum(s,weight){s=String(s||'');if(/^\d+[.,]\d{1,3}$/.test(s)){const [a,b]=s.split(/[.,]/);return b.length===3&&!weight?+(a+b):+(a+'.'+b)}return +s.replace(/[.,]/g,'')}
const rcClean=s=>s.replace(/\s{2,}/g,' ').trim();
const RC_UNITW=/^(ML|G|GR|GRS|KG|KGS|L|LT|LTS|CC|UN|UND|OZ|X|LB|M|CM|MM)$/;
function rcLineAmt(l){
  const mv=l.match(MONEY_END);if(mv){const v=rcMoney(mv[1]);if(v!=null)return{amt:v,idx:mv.index}}
  // "$28.680 10 7": valor con $ y basura corta después
  const re=/(-?)\s?\$\s?(\d{1,3}(?:[.,]\d{3})+|\d{3,6})(?![\d.,]*\d)/g;let m,lastM=null;while((m=re.exec(l)))lastM=m;
  if(lastM){const rest=l.slice(lastM.index+lastM[0].length);if(rest.length<=16&&!/[A-Z]{4}/.test(rest))return{amt:rcMoney(lastM[1]+lastM[2]),idx:lastM.index}}
  // "22,900 8 MZ" o "22,90 B" (cero final que el lector no vio)
  const re2=/(^|\s)(-?)(\d{1,3}(?:[.,]\d{3})+|\d{1,3}[.,]\d{2}|\d{4,6})(?=[.\s]|$)/g;lastM=null;while((m=re2.exec(l)))lastM=m;
  if(lastM){const rest=l.slice(lastM.index+lastM[0].length).replace(/^\./,'').trim(),toks=rest?rest.split(' '):[];
    if(rest.length<=16&&(!/^\d{4,6}$/.test(lastM[3])||/[A-Z]{4}.*\s\d{4,6}(\s|$)/.test(l)&&!/(NO|NRO|#|:)\s*\d{4,6}(\s|$)/.test(l))&&toks.every(t=>t.length<=3&&!RC_UNITW.test(t)&&!/^\d{3,}/.test(t))){let tok=lastM[3],trunc=false;
      if(/^\d{1,3}[.,]\d{2}$/.test(tok)){tok=tok+'0';trunc=true}
      return{amt:rcMoney(lastM[2]+tok),idx:lastM.index+lastM[1].length,trunc,tok:lastM[3]}}}
  return{amt:null,idx:-1};
}
function parseReceipt(text){
  const raw=String(text||'').replace(/\r/g,''),U=raw.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const lines=U.split('\n').map(l=>l.replace(/[|_]/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:[^A-Z0-9$-]|-(?!\s?\$?\d))+/,'').trim()).filter(l=>l&&!/^[-=*. ]+$/.test(l));
  const out={store:'',date:'',time:'',pay:'',items:[],subtotal:null,discTotal:null,total:null,count:null,checks:[],fixes:[],raw:String(text||'')};
  // almacén
  for(const [n,re] of RC_STORES)if(re.test(lines.slice(0,12).join(' '))){out.store=n;break}
  if(!out.store)for(const [n,re] of RC_STORES)if(re.test(U)){out.store=n;break}
  if(!out.store){const l=lines.slice(0,8).find(l=>/[A-Z]{4}/.test(l)&&!RC_SKIP.test(l)&&!/\d{3}/.test(l));if(l)out.store=l.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()).slice(0,40)}
  // fecha y hora: la más reciente que sea válida (el lector a veces cambia un 6 por un 5 en el año)
  const dates=[],okD=d=>d&&d<=addDays(today(),1)&&d>=addDays(today(),-800);
  for(const l of lines){if(/RESOL|VIGENC|HASTA|DESDE|RES\.? ?DIAN|AUTORIZ/.test(l))continue;
    const m=l.match(/(\d{4}[-\/.]\d{1,2}[-\/.]\d{1,2}|\d{1,2}[-\/.]\d{1,2}[-\/.]\d{2,4}|\d{1,2}\s+(?:ENE|FEB|MAR|ABR|MAY|JUN|JUL|AGO|SEP|SEPT|OCT|NOV|DIC)[A-Z]*\.?\s+\d{2,4})/);
    if(m){const d=parseDate(m[1].replace(/\s+/g,' ').replace(/\./g,'/'));if(okD(d)){const t=l.slice(m.index).match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(P\.?\s?M)?/);let tm='';if(t){let h=+t[1];if(t[3]&&h<12)h+=12;tm=`${pad(h)}:${t[2]}`}dates.push({d,tm})}}}
  if(!dates.length)for(const l of lines)for(const g of l.match(/\d{12,}/g)||[]){const m=g.match(/(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])([01]\d|2[0-3])?([0-5]\d)?/);
    if(m){const d=`${m[1]}-${m[2]}-${m[3]}`;if(okD(d))dates.push({d,tm:m[4]&&m[5]?`${m[4]}:${m[5]}`:''})}}
  if(dates.length){dates.sort((a,b)=>b.d.localeCompare(a.d)||(b.tm?1:0)-(a.tm?1:0));out.date=dates[0].d;out.time=dates[0].tm}
  const nm=U.match(/NIT\W{0,3}(\d{3}\.?\d{3}\.?\d{3})/);if(nm)out.nit=nm[1].replace(/\D/g,'');
  // productos
  let inTotals=false,pending=null,last=null;
  const pushItem=(name,gross,extra={})=>{const it={scan:rcClean(name),name:rcClean(name),qty:1,unit:'und',unitPrice:null,gross,discount:0,flags:[],...extra};out.items.push(it);last=it;pending=null;return it};
  const allAmts=l=>(l.match(/\d{1,3}(?:[.,]\d{3})+|\d{1,3}[.,]\d{2}(?![\d])/g)||[]).map(t=>/^\d{1,3}[.,]\d{2}$/.test(t)?rcMoney(t+'0'):rcMoney(t)).filter(v=>v!=null);
  let totIdx=-1;
  for(const [li,l] of lines.entries()){
    // para reconocer palabras clave se ignoran 1-2 trocitos de ruido al inicio ("NR SUBTOTAL", "4 FORMA DE PAGO")
    const lt=l.replace(/^(?:\S{1,3}\s+){1,2}(?=(SUB ?TOTAL|TOTAL|DESCUENTO|AHORRO|F[OA]R?[MN]A|[MH]EDIO|VALOR A PAGAR)\b)/,'');
    if(totIdx<0&&inTotals)totIdx=li;
    const cm=l.match(/OTAL\W*I[TI]?[EBI]?[MN]S?\W*(\d{1,3})\b/);if(cm){if(out.count==null)out.count=+cm[1];continue}
    const la=rcLineAmt(l),amt=la.amt,head=la.idx>=0?rcClean(l.slice(0,la.idx)):l;
    if(/^(SUB ?TOTAL)\b/.test(lt)&&amt!=null){out.subtotal=Math.abs(amt);inTotals=true;continue}
    if(/^(TOTAL )?(DESCUENTOS?|AHORROS?|TOTAL AHORRO|AHORRO TOTAL|TOTAL DESCUENTOS?)\b/.test(lt)&&amt!=null&&(inTotals||/TOTAL/.test(l))){out.discTotal=Math.abs(amt);inTotals=true;continue}
    if(/(^|\s)(TOTAL A PAGAR|TOTAL PAGADO|TOTAL VENTA|TOTAL COMPRA|VALOR A PAGAR|TOTAL)\b/.test(l)&&!/ITEMS|ARTICULOS|UNIDADES|SUB ?TOTAL/.test(l)&&amt!=null&&(/^TOTAL|^VALOR A PAGAR/.test(lt)||/\$/.test(l)||inTotals)){
      // en el resumen de impuestos el total es el valor más grande de la línea
      if(out.total==null)out.total=Math.max(Math.abs(amt),...allAmts(l));inTotals=true;continue}
    if(/F[OA]R?[MN]A DE PA|[MH]EDIO DE PA|FORMA PAGO/.test(l)){inTotals=true;if(amt!=null&&out.totalPay==null)out.totalPay=Math.abs(amt);continue}
    if(inTotals)continue;
    if(RC_SKIP.test(l)&&!RC_DISC.test(l))continue;
    // descuento de la línea anterior
    if(amt!=null&&(RC_DISC.test(head)||(amt<0&&!/[A-Z]{4}/.test(head.replace(RC_DISC,''))))){if(last){last.discount+=Math.abs(amt);last.discLabel=head}continue}
    if(amt!=null&&amt<0&&last){last.discount+=Math.abs(amt);last.discLabel=head;continue}
    // línea de cantidad: "3 X 4.290  12.870" · "1,250 KG X 18.900/KG 23.625"
    const q=l.match(/^(\d+(?:[.,]\d+)?)\s*(KG|KGS|K|GR|G|LB|LBS|UN|UND|UNID|U)?\s*[X*]\s*\$?\s*([\d.,]+)(?:\s*\/\s*([A-Z]{1,5}))?(?:\s+(-?\$?\s?[\d.,]+)\s*(?:[A-Z*]{1,2})?)?$/);
    if(q){const wt=/K|LB|^G|GR/.test((q[2]||'')+(q[4]||'')),qty=rcNum(q[1],wt),unit=/K/.test(q[2]||q[4]||'')?'kg':/LB/.test(q[2]||q[4]||'')?'lb':/^G|GR/.test(q[2]||'')?'g':'und',up=rcMoney(q[3]),tot=q[5]!=null?rcMoney(q[5]):null;
      const tgt=pending?pushItem(pending,tot):(last&&last.unitPrice==null&&!last._q?last:null);
      if(tgt){tgt.qty=qty||1;tgt.unit=unit;tgt.unitPrice=up;if(tot!=null)tgt.gross=tot;tgt._q=true}
      continue}
    if(amt!=null&&/[A-Z]{2}/.test(head)){
      // código del producto (PLU / código de barras): lo que está antes es número de renglón o ruido
      let name=head,hadCode=false;const cd=head.match(/(?:^|\s)(?:\d{1,3}\s+)?(\d{4,14})\s+(?=[A-Z])/);
      if(cd&&cd.index<=14){name=head.slice(cd.index+cd[0].length);hadCode=true}
      name=name.replace(/^(\d{1,3})\s*(UN|UND|X)\s+/,(m,n)=>{pendQ=+n;return ''});
      let qty=typeof pendQ==='number'?pendQ:1,unit='und';pendQ=null;
      // "... UND 12" / "... KG 0,450" (cantidad en su propia columna)
      const uq=name.match(/\s(UN[DO0I]?|UNI|UNID|KG|KGS|LB|GR)[.?:,]?(?:\s+(\d{1,3}(?:[.,]\d{1,3})?|[IYL1]))?$/);
      if(uq){const w=/K|LB|GR/.test(uq[1]);if(uq[2]&&/\d/.test(uq[2]))qty=rcNum(uq[2],w)||1;if(w)unit=/K/.test(uq[1])?'kg':/LB/.test(uq[1])?'lb':'g';name=name.slice(0,uq.index)}
      else{const dq=name.match(/\s(\d{1,2})$/);if(dq&&!/\d\s*(G|KG|ML|L|LB|CC|GR|UN|X)$/.test(name)){qty=+dq[1];name=name.slice(0,dq.index)}}
      if(name.replace(/[^A-Z]/g,'').length<2)continue;
      if(pending&&!hadCode){const p=rcClean(pending);if(!name||name.length<4)name=p;else if(name.length<=14&&p.length<45)name=p+' '+name}
      const it=pushItem(name,amt,{qty,unit});
      if(la.trunc){it.flags.push('fix');out.fixes.push(`${rcClean(name)}: decía "${la.tok}" (no alcancé a leer el último 0) → ${money(amt)}`)}
      if(/RENEW|MEMBRE|MEMBERSHIP|AFILIACION/.test(name)){it.flags.push('check');it.notMarket=true}
      continue}
    // nombre sin valor: se completa en la línea siguiente
    if(/[A-Z]{3}/.test(l)&&!RC_SKIP.test(l)){pending=l.replace(/^(?:\d{1,3}\s+)?\d{5,14}\s+/,'');continue}
  }
  if(out.total==null&&out.totalPay!=null)out.total=out.totalPay;
  // medio de pago: se busca desde los totales hacia abajo
  const tail=lines.slice(totIdx>=0?Math.max(0,totIdx-1):Math.floor(lines.length/2)).join(' ');
  for(const [n,re] of RC_PAY)if(re.test(tail)){out.pay=n;break}
  // cálculo cantidad × precio y autocorrecciones
  out.items.forEach(it=>{if(it.unitPrice&&it.qty){const exp=Math.round(it.qty*it.unitPrice);
    if(it.gross==null||Math.abs(exp-it.gross)>Math.max(2,exp*.01)){if(it.gross!=null)out.fixes.push(`${it.name}: ${money(it.gross)} → ${money(exp)} (cantidad × precio)`);it.gross=exp;it.flags.push('calc')}}});
  out.items=out.items.filter(it=>it.gross!=null&&it.gross>0);
  rcReconcile(out);
  out.items.forEach(it=>{it.price=Math.max(0,it.gross-(it.discount||0))});
  const sumNet=out.items.reduce((s,i)=>s+i.price,0);
  out.score=(out.items.length?40:0)+(out.store?10:0)+(out.date?10:0)+(out.total!=null&&Math.abs(sumNet-out.total)<=1?40:0)+(out.count!=null&&out.count===out.items.length?5:0)-out.items.filter(i=>i.flags.includes('fix')).length;
  out.sumNet=sumNet;return out;
}
const RC_CONF={0:'689',6:'058',8:'0369',3:'85',5:'63',9:'80',1:'7',7:'1',2:'7',4:'9'};
function rcDigitFix(values,target){
  // busca UN dígito mal leído que haga cuadrar la suma: devuelve {i,newVal} o null
  const sum=values.reduce((s,v)=>s+v,0),sols=[];
  values.forEach((v,i)=>{const s=String(Math.round(v));for(let p=0;p<s.length;p++)for(const r of RC_CONF[s[p]]||''){const nv=+(s.slice(0,p)+r+s.slice(p+1));if(sum-v+nv===target)sols.push({i,newVal:nv})}});
  return sols.length===1?sols[0]:null;
}
function rcReconcile(o){
  const disc=o.items.filter(i=>i.discount>0);
  if(o.discTotal!=null&&disc.length){const s=disc.reduce((a,i)=>a+i.discount,0);
    if(s!==o.discTotal){const f=rcDigitFix(disc.map(i=>i.discount),o.discTotal);if(f){const it=disc[f.i];o.fixes.push(`Descuento de ${it.name}: ${money(it.discount)} → ${money(f.newVal)} (cuadrado con el total de descuentos)`);it.discount=f.newVal;it.flags.push('fix')}}}
  const target=o.subtotal!=null?o.subtotal:(o.total!=null&&o.discTotal!=null?o.total+o.discTotal:(o.total!=null&&!disc.length?o.total:null));
  if(target!=null&&o.items.length){const s=o.items.reduce((a,i)=>a+i.gross,0);
    if(s!==target){const f=rcDigitFix(o.items.map(i=>i.gross),target);if(f){const it=o.items[f.i];o.fixes.push(`${it.name}: ${money(it.gross)} → ${money(f.newVal)} (cuadrado con el subtotal)`);it.gross=f.newVal;it.flags.push('fix')}}}
  // mensajes de verificación
  const sumG=o.items.reduce((a,i)=>a+i.gross,0),sumD=o.items.reduce((a,i)=>a+i.discount,0),net=sumG-sumD;
  if(o.total!=null){if(Math.abs(net-o.total)<=1)o.checks.push({ok:true,t:`La suma de los productos (${money(net)}) cuadra con el total de la factura.`});
    else{o.checks.push({ok:false,t:`La suma de los productos da ${money(net)} y el total de la factura es ${money(o.total)} (diferencia de ${money(Math.abs(net-o.total))}). Revisa los valores marcados o si falta algún producto.`});o.items.forEach(i=>{if(!i.flags.length&&!i._q)i.flags.push('check')})}}
  else o.checks.push({ok:false,t:'No encontré el TOTAL de la factura para verificar la suma. Revisa que estén todos los productos.'});
  if(o.discTotal!=null&&Math.abs(sumD-o.discTotal)>1)o.checks.push({ok:false,t:`Los descuentos suman ${money(sumD)} y la factura dice ${money(o.discTotal)}.`});
  if(o.count!=null){if(o.count===o.items.length)o.checks.push({ok:true,t:`La factura dice ${o.count} productos y los encontré todos.`});
    else o.checks.push({ok:false,t:`La factura dice ${o.count} productos y encontré ${o.items.length}. Revisa si falta alguno.`})}
  o.items.filter(i=>i.notMarket).forEach(i=>o.checks.push({ok:false,t:`"${i.name}" parece la renovación de una membresía, no mercado. Bórrala de la lista si no quieres que cuente en el mercado.`}));
  if(!o.store)o.checks.push({ok:false,t:'No reconocí el almacén: elígelo.'});
  if(!o.date)o.checks.push({ok:false,t:'No encontré la fecha: revísala.'});
  if(!o.pay)o.checks.push({ok:false,t:'No identifiqué el medio de pago: elígelo.'});
}
var pendQ=null;
function rcSim(a,b){a=a.replace(/[^A-Z]/g,'');b=b.replace(/[^A-Z]/g,'');if(!a||!b)return 0;if(a.length>=6&&a.slice(0,6)===b.slice(0,6))return 1;
  const bg=s=>{const m={};for(let i=0;i<s.length-1;i++){const k=s.substr(i,2);m[k]=(m[k]||0)+1}return m},A=bg(a),B=bg(b);let c=0,n=0;for(const k in A){n+=A[k];c+=Math.min(A[k],B[k]||0)}for(const k in B)n+=B[k];return n?2*c/n:0}
/* Une las lecturas: agrupa el mismo producto visto en cada pasada y busca la combinación de valores que cuadra con el total */
function rcMerge(results){
  const best=results[0],P=results.length,clusters=[];
  results.forEach((r,pi)=>r.items.forEach(it=>{let c=clusters.find(c=>rcSim(c.key,it.scan)>=.6);
    if(!c){c={key:it.scan,cnt:new Array(P).fill(0),vars:[]};clusters.push(c)}c.cnt[pi]++;c.vars.push({it,pi})}));
  const slots=[];
  clusters.forEach(c=>{const mult=Math.max(...c.cnt),present=c.cnt.filter(Boolean).length,freq={};
    c.vars.forEach(v=>{freq[v.it.gross]=(freq[v.it.gross]||0)+1+(v.pi===0?.5:0)});
    const vals=Object.keys(freq).map(Number).sort((a,b)=>freq[b]-freq[a]);
    const bestVals=c.vars.filter(v=>v.pi===0).map(v=>v.it.gross);
    for(let k=0;k<mult;k++){const def=bestVals[k]!=null?bestVals[k]:vals[0];const opts=[def,...vals.filter(v=>v!==def)];if(present*2<P||k>=Math.min(...c.cnt.filter(Boolean)))opts.push(0);
      slots.push({c,opts,k})}});
  const totals=[...new Set(results.map(r=>r.total).filter(t=>t!=null))].sort((a,b)=>results.filter(r=>r.total===b).length-results.filter(r=>r.total===a).length);
  if(!totals.length||slots.length>60)return null;
  const disc=s=>{const v=s.c.vars.find(v=>v.it.gross===s.opts[s.ch]);return v?v.it.discount||0:0};
  const net=()=>slots.reduce((a,s)=>a+(s.opts[s.ch]?s.opts[s.ch]-disc(s):0),0);
  let found=null;
  for(const T of totals){slots.forEach(s=>s.ch=0);if(net()===T){found=T;break}
    const alt=slots.filter(s=>s.opts.length>1);let tries=0;
    const dfs=(from,left)=>{if(net()===T)return true;if(!left||++tries>20000)return false;
      for(let i=from;i<alt.length;i++)for(let j=1;j<alt[i].opts.length;j++){alt[i].ch=j;if(dfs(i+1,left-1))return true;alt[i].ch=0}return false};
    if(dfs(0,3)){found=T;break}}
  if(found==null)return null;
  const items=[],fixes=[...best.fixes];
  slots.forEach(s=>{const val=s.opts[s.ch];if(!val)return;const fromBest=s.c.vars.find(v=>v.pi===0),v=s.c.vars.find(v=>v.it.gross===val);
    const it={...(fromBest||v).it,gross:val,discount:v.it.discount||0,flags:(v.it.flags||[]).filter(f=>f!=='check'&&f!=='fix')};if(it.notMarket)it.flags.push('check');
    if(!fromBest||s.k>=s.c.cnt[0]){fixes.push(`${it.name}: no salía en la primera lectura; lo encontré en otra lectura de la foto`);it.flags.push('fix')}
    else if(s.ch!==0){fixes.push(`${it.name}: ${money(s.opts[0])} → ${money(val)} (otra lectura de la foto da este valor y así cuadra el total)`);it.flags.push('fix')}
    items.push(it)});
  const o={...best,items,total:found,checks:[],fixes};
  rcReconcile(o);o.items.forEach(it=>{it.price=Math.max(0,it.gross-(it.discount||0))});
  o.sumNet=o.items.reduce((s,i)=>s+i.price,0);
  o.score=(o.items.length?40:0)+(o.store?10:0)+(o.date?10:0)+(Math.abs(o.sumNet-o.total)<=1?40:0)+(o.count!=null&&o.count===o.items.length?5:0)-o.items.filter(i=>i.flags.includes('fix')).length;
  return Math.abs(o.sumNet-o.total)<=1?o:null;
}

/* ---------- pantalla: escanear ---------- */
function scanReceipt(){
  const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
  inp.onchange=async()=>{const file=inp.files[0];if(!file)return;
    openModal('Leyendo tu factura',`<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><img src="${URL.createObjectURL(file)}" style="width:120px;max-height:180px;object-fit:cover;border-radius:12px;box-shadow:var(--shadow)">
      <div style="flex:1;min-width:200px"><b id="ocrSt">Preparando el lector…</b><div class="pbar" style="margin-top:10px"><i id="ocrBar" style="width:3%;background:var(--brand)"></i><span id="ocrPct"></span></div>
      <p class="small muted" style="margin-bottom:0">Todo ocurre en tu computador: la foto no se envía a ningún lado. La primera vez tarda unos segundos más.</p></div></div>`,null,false);
    const st=(t,p)=>{const a=$('#ocrSt'),b=$('#ocrBar'),c=$('#ocrPct');if(a)a.textContent=t;if(b)b.style.width=Math.max(3,Math.round(p*100))+'%';if(c)c.textContent=Math.round(p*100)+'%'};
    try{const r=await ocrRead(file,st);
      if(!r.items.length){closeModal();return toast('No pude identificar productos en la foto. Intenta con una foto más cercana, derecha y con buena luz.','bad')}
      const al=MK().aliases||{};
      const rows=r.items.map(it=>{const a=al[mkNorm(it.scan)],p=a&&prodOf(a)||prodByName(it.name);
        return{pid:p?p.id:null,name:p?p.name:cap(it.name.toLowerCase()),scan:it.scan,cat:p?p.cat:guessMkCat(it.name),qty:+(+it.qty).toFixed(3),unit:p&&it.unit==='und'?p.unit:it.unit,
          gross:it.gross,discount:it.discount||0,price:it.price,flag:it.flags.includes('check')?'check':it.flags.includes('fix')||it.flags.includes('calc')?'fix':''}});
      // si ya registraste una factura de este mismo NIT, uso la tienda y el medio de pago que elegiste esa vez
      const kn=r.nit&&(MK().nits||{})[r.nit];if(kn){if(!r.store)r.store=kn.store;if(!r.pay&&kn.pay){r.pay=kn.pay;r.checks=r.checks.filter(c=>!/medio de pago/.test(c.t));r.checks.push({ok:true,t:`Medio de pago: usé ${kn.pay}, como la última vez en ${kn.store||'esta tienda'}.`})}}
      closeModal(true);
      editPurchase(null,rows,{nit:r.nit,date:r.date||today(),store:r.store,pay:r.pay,receipt:r.total,file,checks:r.checks,fixes:r.fixes,raw:r.raw});
    }catch(e){closeModal();toast('No pude leer la factura: '+esc(e.message||e),'bad')}
  };
  inp.click();
}