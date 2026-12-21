// DanniOS · ayudante de avisos para el Mac.
// Lo ejecuta el Mac cada minuto. Lee «DanniOS-avisos.json» (lo escribe DanniOS en tu carpeta
// de respaldos) y muestra las notificaciones a su hora, aunque DanniOS y Chrome estén cerrados.
// No se conecta a internet ni envía nada fuera de tu Mac.
ObjC.import('Foundation');
function run(){
  const app=Application.currentApplication();app.includeStandardAdditions=true;
  const fm=$.NSFileManager.defaultManager;
  const HOME=ObjC.unwrap($.NSHomeDirectory());
  const DIR=HOME+'/Library/Application Support/DanniOS';
  const read=p=>{const s=$.NSString.stringWithContentsOfFileEncodingError(p,$.NSUTF8StringEncoding,null);return s.isNil()?null:ObjC.unwrap(s)};
  const write=(p,t)=>{try{$(t).writeToFileAtomicallyEncodingError(p,true,$.NSUTF8StringEncoding,null)}catch(e){}};
  const exists=p=>!!p&&fm.fileExistsAtPath(p);
  const mtime=p=>{try{const a=fm.attributesOfItemAtPathError(p,null);return a.isNil()?0:a.fileModificationDate.timeIntervalSince1970}catch(e){return 0}};
  const sh=c=>{try{return app.doShellScript(c)}catch(e){return ''}};
  fm.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(DIR,true,$(),null);

  // 1) encontrar el archivo de avisos más reciente
  const cands=[];
  const cached=read(DIR+'/avisos-ruta.txt');if(exists(cached))cands.push(cached);
  sh("mdfind -name 'DanniOS-avisos.json' 2>/dev/null; true").split('\r').join('\n').split('\n').forEach(p=>{p=p.trim();if(p&&p.indexOf('/.Trash/')<0&&p.slice(-19)==='DanniOS-avisos.json'&&exists(p))cands.push(p)});
  if(!cands.length){
    sh("find \"$HOME/Documents\" \"$HOME/Desktop\" \"$HOME/Downloads\" \"$HOME/Library/Mobile Documents/com~apple~CloudDocs\" -maxdepth 4 -name 'DanniOS-avisos.json' 2>/dev/null; find \"$HOME\" -maxdepth 3 -path \"$HOME/Library\" -prune -o -name 'DanniOS-avisos.json' -print 2>/dev/null; true").split('\r').join('\n').split('\n').forEach(p=>{p=p.trim();if(p&&exists(p))cands.push(p)});
  }
  if(!cands.length){write(DIR+'/estado.json',JSON.stringify({ultimaRevision:new Date().toString(),archivo:null}));return}
  let Q=cands[0];cands.forEach(p=>{if(mtime(p)>mtime(Q))Q=p});
  if(Q!==cached)write(DIR+'/avisos-ruta.txt',Q);

  // 2) leer avisos
  let q=null;try{q=JSON.parse(read(Q)||'null')}catch(e){}
  if(!q||!Array.isArray(q.items)){write(DIR+'/estado.json',JSON.stringify({ultimaRevision:new Date().toString(),archivo:Q,error:'no pude leer el archivo (¿carpeta protegida por macOS?)'}));return}

  // 3) enviar los que tocan (y no se hayan enviado)
  let sent={};try{sent=JSON.parse(read(DIR+'/avisos-enviados.json')||'{}')||{}}catch(e){sent={}}
  const now=new Date(),parse=s=>{const m=String(s).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]):null};
  let n=0;
  for(const it of q.items){
    if(n>=4)break;
    if(!it||!it.key||sent[it.key])continue;
    if(q.on===false&&String(it.key).indexOf('test|')!==0)continue;
    const a=parse(it.at),u=parse(it.until);if(!a||!u)continue;
    if(a<=now&&now<=u){
      try{app.displayNotification(String(it.body||''),{withTitle:String(it.title||'DanniOS'),soundName:'Glass'})}catch(e){}
      sent[it.key]=now.getTime();n++;
    }
  }
  const lim=now.getTime()-40*864e5;Object.keys(sent).forEach(k=>{if(sent[k]<lim)delete sent[k]});
  if(n)write(DIR+'/avisos-enviados.json',JSON.stringify(sent));
  write(DIR+'/estado.json',JSON.stringify({ultimaRevision:now.toString(),archivo:Q,generado:q.generated,activo:q.on!==false,enviadosAhora:n}));
  // señal de vida para DanniOS: así sabe que el ayudante está funcionando
  write(Q.replace(/[^\/]*$/,'')+'DanniOS-ayudante.json',JSON.stringify({t:now.getTime(),v:'1.5',enviadosAhora:n}));
}
