/** Cloudflare Worker: puente CORS. Configura APPS_SCRIPT_URL y SITE_ORIGIN como variables. */
const h = (origin) => ({'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'Content-Type','vary':'Origin'});
const out = (data,status,headers) => new Response(JSON.stringify(data),{status,headers});
export default { async fetch(req,env) {
 const origin=req.headers.get('Origin')||'';
 if(origin!==env.SITE_ORIGIN) return out({ok:false,error:'Origen no autorizado.'},403,{'content-type':'application/json'});
 const headers=h(env.SITE_ORIGIN);
 if(req.method==='OPTIONS') return new Response(null,{status:204,headers});
 try {
  if(req.method==='GET') {
   const u=new URL(req.url); if(u.searchParams.get('action')!=='campus') return out({ok:false,error:'Acción no permitida.'},400,headers);
   const target=new URL(env.APPS_SCRIPT_URL); target.searchParams.set('action','campus');
   const upstream=await fetch(target.toString(),{redirect:'follow'}); const data=await upstream.json(); return out(data,upstream.ok?200:502,headers);
  }
  if(req.method==='POST') {
   const body=await req.json(); if(body.action!=='registrar'||!body.datos) return out({ok:false,error:'Solicitud no válida.'},400,headers);
   const upstream=await fetch(env.APPS_SCRIPT_URL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),redirect:'follow'}); const data=await upstream.json(); return out(data,upstream.ok?200:502,headers);
  }
  return out({ok:false,error:'Método no permitido.'},405,headers);
 } catch(e) { return out({ok:false,error:'Error de conexión con el backend.'},502,headers); }
}};
