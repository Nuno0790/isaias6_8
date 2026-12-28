'use strict';
const CASCA='i68-casca-1',EXTRA='i68-extra-1';
const ARQUIVOS=['./','artes.js','biblia.js','app.js','manifest.webmanifest','logo.png','icone-192.png','icone-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CASCA).then(c=>Promise.all(ARQUIVOS.map(a=>
    fetch(a,{cache:'reload'}).then(r=>r.ok?c.put(new URL(a,self.location).href,r):null).catch(()=>null)
  ))).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(n=>Promise.all(
    n.filter(k=>k.startsWith('i68-')&&k!==CASCA&&k!==EXTRA).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET')return;
  if(u.origin===self.location.origin){e.respondWith(redePrimeiro(q,u));return}
  const fonte=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  const capitulo=u.hostname==='bible.helloao.org'&&/\/\d+\.simple\.json$/.test(u.pathname);
  if(fonte||capitulo)e.respondWith(guardadoPrimeiro(q));
});

/* arquivos do app: tenta a internet e usa a cópia guardada se ela falhar ou demorar */
async function redePrimeiro(q,u){
  const c=await caches.open(CASCA),chave=u.origin+u.pathname;
  let salvo=await c.match(chave);
  if(!salvo&&q.mode==='navigate')salvo=await c.match(self.registration.scope);
  const rede=fetch(q).then(r=>{if(r.ok)c.put(chave,r.clone()).catch(()=>{});return r});
  if(!salvo)return rede;
  return Promise.race([rede.catch(()=>salvo),new Promise(ok=>setTimeout(()=>ok(salvo),5000))]);
}

/* fontes e capítulos já lidos: usa a cópia guardada */
async function guardadoPrimeiro(q){
  const c=await caches.open(EXTRA),salvo=await c.match(q);
  if(salvo)return salvo;
  const r=await fetch(q);
  if(r.ok)c.put(q,r.clone()).catch(()=>{});
  return r;
}
