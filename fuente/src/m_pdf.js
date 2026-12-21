
/* =========================================================
   IMPORTAR EXTRACTOS EN PDF (se leen solo en tu navegador)
   ========================================================= */
const PDFJS_VER='3.11.174';
let pdfjsP=null;
function loadPdfJs(){
  if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
  if(pdfjsP)return pdfjsP;
  // El lector de PDF (pdf.js, licencia Apache 2.0) viene incluido dentro de DanniOS: funciona sin internet.
  const emb=id=>{const el=document.getElementById(id);return el?el.textContent.trim():''};
  const toURL=b=>{const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return URL.createObjectURL(new Blob([u],{type:'text/javascript'}))};
  pdfjsP=new Promise((res,rej)=>{
    const lib=emb('pdfjs-lib'),wk=emb('pdfjs-worker'),cdn=`https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VER}/`;
    const s=document.createElement('script');
    s.src=lib?toURL(lib):cdn+'pdf.min.js';
    s.onload=()=>{const L=window.pdfjsLib;if(!L){pdfjsP=null;return rej(new Error('lector'))}
      L.GlobalWorkerOptions.workerSrc=wk?toURL(wk):cdn+'pdf.worker.min.js';res(L)};
    s.onerror=()=>{pdfjsP=null;s.remove();rej(new Error('sin internet'))};
    document.head.appendChild(s);
  });
  return pdfjsP;
}
const MONEY_RE=/^[-−]?\s*\$?\s*[-−]?\s*\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{1,2})?$/;
const isMoneyCell=s=>MONEY_RE.test(s)&&(/\$/.test(s)||/[.,]\d{2}$/.test(s)||/[.,]\d{3}/.test(s));
const isDateCell=s=>!!parseDate(s)&&/\d/.test(s)&&s.length<=20;

async function pdfToRows(file){
  const L=await loadPdfJs();
  const task=L.getDocument({data:new Uint8Array(await file.arrayBuffer())});
  task.onPassword=(update,reason)=>{
    const p=prompt(reason===2?'Esa clave no abrió el PDF. Intenta de nuevo:':'Este extracto tiene clave (normalmente tu cédula). Escríbela para abrirlo. No se guarda:');
    if(p===null)task.destroy();else update(p);
  };
  const pdf=await task.promise;
  const rows=[];let allText='',head=null,headText='';
  for(let pn=1;pn<=pdf.numPages;pn++){
    const page=await pdf.getPage(pn),tc=await page.getTextContent(),vp=page.getViewport({scale:1});
    // coordenadas tal como se ve la página (algunos bancos generan el PDF "girado" por dentro)
    const items=tc.items.filter(i=>i.str&&i.str.trim()).map(i=>{const t=L.Util.transform(vp.transform,i.transform);return{s:i.str,x:t[4],y:-t[5],w:i.width||0}});
    allText+=' '+items.map(i=>i.s).join(' ');
    // 1) agrupar en renglones por altura
    items.sort((a,b)=>b.y-a.y||a.x-b.x);
    const lines=[];
    for(const it of items){const ln=lines.find(l=>Math.abs(l.y-it.y)<2.5);if(ln)ln.items.push(it);else lines.push({y:it.y,items:[it]})}
    // 2) unir pedacitos cercanos en "celdas"
    const cells=[];
    for(const ln of lines){
      ln.items.sort((a,b)=>a.x-b.x);let cur=null;
      for(const it of ln.items){
        if(cur&&it.x-(cur.x+cur.w)<7){cur.s+=(it.x-(cur.x+cur.w)>1.2&&!cur.s.endsWith(' ')?' ':'')+it.s;cur.w=it.x+it.w-cur.x}
        else{cur={s:it.s,x:it.x,y:ln.y,w:it.w};cells.push(cur)}
      }
    }
    cells.forEach(c=>c.s=c.s.replace(/\s+/g,' ').trim());
    // 3) encabezados de columnas (Fecha / Descripción / Referencia / Valor…)
    const hdr=cells.filter(c=>/^(fecha|descripci[oó]n|concepto|detalle|referencia|documento|valor|monto|d[eé]bito|cr[eé]dito|oficina)$/i.test(c.s));
    if(hdr.length>=2)head=hdr.map(c=>({n:c.s.toLowerCase(),x:c.x}));
    // 4) cada fecha marca el inicio de un movimiento
    const anchors=cells.filter(c=>isDateCell(c.s)).sort((a,b)=>b.y-a.y);
    if(pn===1)headText=cells.filter(c=>!anchors.length||c.y>anchors[0].y+5).map(c=>c.s).join(' ');
    if(!anchors.length)continue;
    const gaps=anchors.slice(1).map((a,i)=>anchors[i].y-a.y).filter(g=>g>4).sort((a,b)=>a-b);
    const maxD=(gaps.length?gaps[Math.floor(gaps.length/2)]:40)*0.55;
    const recs=anchors.map(a=>({a,desc:[],ref:[],amt:[]}));
    for(const c of cells){
      if(anchors.includes(c))continue;
      let best=null,bd=1e9;for(const r of recs){const d=Math.abs(r.a.y-c.y);if(d<bd){bd=d;best=r}}
      if(!best||bd>maxD)continue;
      if(isMoneyCell(c.s)){best.amt.push(c);continue}
      let col='desc';
      if(head){let hb=null,hd=1e9;for(const h of head){const d=Math.abs(h.x-c.x);if(d<hd){hd=d;hb=h}}
        if(hb&&/referencia|documento|oficina/.test(hb.n))col='ref';
        if(hb&&/fecha/.test(hb.n)&&c.x<best.a.x+best.a.w+10)continue;}
      (col==='ref'?best.ref:best.desc).push(c);
    }
    for(const r of recs){
      const txt=a=>a.sort((p,q)=>q.y-p.y||p.x-q.x).map(c=>c.s).join(' ').replace(/\s+/g,' ').trim();
      const amts=r.amt.sort((p,q)=>p.x-q.x).map(c=>c.s);
      if(!amts.length)continue;
      rows.push([r.a.s,txt(r.desc),txt(r.ref).replace(/^-$/,''),...amts]);
    }
  }
  const n=Math.max(4,...rows.map(r=>r.length));
  const header=['Fecha','Descripción','Referencia','Valor'];for(let i=4;i<n;i++)header.push('Valor '+(i-2));
  const bank=/bancolombia|tabot/i.test(headText)?'Bancolombia':/davivienda/i.test(headText)?'Davivienda':/bancolombia/i.test(allText)?'Bancolombia':'';
  return{rows:rows.length?[header,...rows]:[],bank,pages:pdf.numPages};
}