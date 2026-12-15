import w from './obs-worker.mjs';
const store={}; const env={SITES:{get:async(k,t)=>store[k]?JSON.parse(store[k]):null, put:async(k,v)=>{store[k]=v}}};
const H={'Origin':'https://xaviermeex.github.io','Content-Type':'application/json'};
const post=b=>w.fetch(new Request('https://x.workers.dev/add',{method:'POST',headers:H,body:JSON.stringify(b)}),env);
for(const b of [{lat:50.6326,lon:5.5797,name:'Liège',cc:'be'},{lat:50.64,lon:5.61,name:'Liège',cc:'BE'},{lat:35.68,lon:139.69,name:'Tokyo<script>',cc:'JP'},{lat:95,lon:0}]){ const r=await post(b); console.log(r.status, await r.text()); }
let r=await w.fetch(new Request('https://x.workers.dev/add',{method:'POST',headers:{'Origin':'https://evil.com'},body:'{}'}),env); console.log('evil',r.status);
r=await w.fetch(new Request('https://x.workers.dev/sites',{headers:{Origin:'https://xaviermeex.github.io'}}),env); console.log(r.headers.get('access-control-allow-origin'), await r.text());
r=await w.fetch(new Request('https://x.workers.dev/add',{method:'OPTIONS',headers:{Origin:'null'}}),env); console.log('opt',r.status,r.headers.get('access-control-allow-origin'));
