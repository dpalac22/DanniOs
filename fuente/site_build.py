import os,shutil,json
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));S=os.path.join(D,'site')
os.makedirs(S,exist_ok=True)
import hashlib
_h=open(os.path.join(D,'DanniOS.html'),encoding='utf-8').read()
BUILD=hashlib.sha1(_h.encode('utf-8')).hexdigest()[:12]
open(os.path.join(S,'index.html'),'w',encoding='utf-8').write(_h.replace('__DANNIOS_BUILD__',BUILD))
json.dump({'v':BUILD},open(os.path.join(S,'version.json'),'w'))
im=Image.open(os.path.join(D,'macapp','icon_1024.png')).convert('RGBA')
for n in (180,192,512):
    bg=Image.new('RGBA',im.size,(255,255,255,255)) if n==180 else Image.new('RGBA',im.size,(0,0,0,0))
    bg.alpha_composite(im);bg.resize((n,n),Image.LANCZOS).save(os.path.join(S,f'icon-{n}.png'))
json.dump({"name":"DanniOS","short_name":"DanniOS","start_url":"./","scope":"./","display":"standalone","background_color":"#faf6f1","theme_color":"#8b6cf0","lang":"es",
 "icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"}]},open(os.path.join(S,'manifest.webmanifest'),'w'),ensure_ascii=False)
v=BUILD
open(os.path.join(S,'sw.js'),'w').write("""// DanniOS: funciona sin internet y se actualiza sola. No guarda tus datos aquí.
const C='dannios-%s',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // primero la versión nueva de internet; si no hay conexión, la guardada
  if(u.pathname.endsWith('version.json'))return;
  const rq=e.request.mode==='navigate'?new Request(e.request.url,{cache:'no-cache',credentials:'same-origin'}):new Request(e.request,{cache:'no-cache'});
  e.respondWith(fetch(rq).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
"""%v)
print('site ok',sorted(os.listdir(S)))
