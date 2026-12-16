const V='bib-v3',SHELL=['./','./index.html','./bg.jpg','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='share').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method==='POST'&&u.pathname.endsWith('/share-target')){
    e.respondWith((async()=>{
      const fd=await e.request.formData(),c=await caches.open('share');
      for(const k of await c.keys())await c.delete(k);
      const files=fd.getAll('files').filter(f=>f&&f.name!==undefined);
      const meta={title:fd.get('title')||'',text:fd.get('text')||'',url:fd.get('url')||'',files:files.map((f,i)=>({name:f.name,type:f.type,key:'f'+i}))};
      await c.put('meta',new Response(JSON.stringify(meta)));
      for(let i=0;i<files.length;i++)await c.put('f'+i,new Response(files[i],{headers:{'content-type':files[i].type}}));
      return Response.redirect('./?share=1',303);
    })());
    return;
  }
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
    if(u.origin===location.origin&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp))}
    return res}).catch(()=>caches.match('./index.html'))));
});
