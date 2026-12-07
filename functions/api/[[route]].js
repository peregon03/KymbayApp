import {change,applyChange,resolve,chat,fail} from '../../domain.mjs';
import {areas,fields} from '../../public/model.js';

const cookieName='__Host-kymbaya-session';
const table='/rest/v1/kymbaya_admin_state';
const encode=new TextEncoder();
const decode=new TextDecoder();
const base64=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const bytes=value=>Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),char=>char.charCodeAt(0));
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
const problem=(error,status)=>json({error},status);
const cookie=(token,maxAge)=>cookieName+'='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+maxAge;
const accessToken=request=>(request.headers.get('Cookie')||'').split(';').map(item=>item.trim()).find(item=>item.startsWith(cookieName+'='))?.slice(cookieName.length+1);
function supabase(env,path,{method='GET',data,token,admin=false}={}){
 const headers=new Headers({apikey:admin?env.SUPABASE_SECRET_KEY:env.SUPABASE_PUBLISHABLE_KEY});
 if(token) headers.set('Authorization','Bearer '+token);
 if(data!==undefined) headers.set('Content-Type','application/json');
 if(method==='PATCH') headers.set('Prefer','return=representation');
 return fetch(env.SUPABASE_URL.replace(/\/$/,'')+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
}
async function readBody(request){
 if(!request.headers.get('Content-Type')?.startsWith('application/json')) fail('Solicitud inválida.');
 const reader=request.body?.getReader();
 if(!reader) fail('Solicitud vacía.');
 let length=0;
 let body='';
 const decoder=new TextDecoder();
 while(true){
  const {done,value}=await reader.read();
  if(done) break;
  length+=value.byteLength;
  if(length>45000){await reader.cancel();fail('Solicitud demasiado grande.');}
  body+=decoder.decode(value,{stream:true});
 }
 return JSON.parse(body+decoder.decode());
}
function signKey(env){
 return crypto.subtle.importKey('raw',encode.encode(env.SUPABASE_SECRET_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
async function makeProposal(env,userId,op,revision){
 const payload=base64(encode.encode(JSON.stringify({userId,op,revision,expires:Date.now()+600000})));
 const signature=await crypto.subtle.sign('HMAC',await signKey(env),encode.encode(payload));
 return payload+'.'+base64(new Uint8Array(signature));
}
async function readProposal(env,userId,token){
 try{
  const [payload,signature,extra]=String(token||'').split('.');
  if(!payload || !signature || extra!==undefined) return null;
  if(!await crypto.subtle.verify('HMAC',await signKey(env),bytes(signature),encode.encode(payload))) return null;
  const proposal=JSON.parse(decode.decode(bytes(payload)));
  if(proposal.userId===userId && proposal.expires>=Date.now()) return proposal;
 }catch{}
 return null;
}
// ADMIN_USER_ID admite varios UID separados por coma.
const allowed=(env,id)=>!!id && env.ADMIN_USER_ID.split(',').map(item=>item.trim()).includes(id);
async function load(env){
 const response=await supabase(env,table+'?id=eq.1&select=revision,state',{admin:true});
 if(!response.ok) return null;
 return (await response.json())[0];
}
export async function onRequest({request,env}){
 const url=new URL(request.url);
 const route=url.pathname.replace(/\/$/,'').split('/').pop();
 if(!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.SUPABASE_SECRET_KEY || !env.ADMIN_USER_ID)
  return problem('Falta configurar Supabase y el usuario autorizado en Cloudflare.',503);
 if(request.method==='POST' && request.headers.get('Origin')!==url.origin) return problem('Origen inválido.',403);
 if(route==='logout' && request.method==='POST') return json({ok:true},200,{'Set-Cookie':cookie('',0)});
 if(route==='login' && request.method==='POST'){
  try{
   const {email,password}=await readBody(request);
   if(typeof email!=='string' || typeof password!=='string' || !email || !password) return problem('Completa el correo y la contraseña.',400);
   const response=await supabase(env,'/auth/v1/token?grant_type=password',{method:'POST',data:{email,password}});
   if(response.status===429) return problem('Demasiados intentos. Espera y vuelve a intentarlo.',429);
   if(response.status>=500) return problem('Supabase Auth no está disponible en este momento.',502);
   if(!response.ok) return problem('El correo o la contraseña son incorrectos.',401);
   const session=await response.json();
   if(!allowed(env,session.user?.id)) return problem('Esta cuenta no tiene acceso al área administrativa.',403);
   return json({ok:true},200,{'Set-Cookie':cookie(session.access_token,Math.min(session.expires_in,3600))});
  }catch{return problem('No se pudo iniciar sesión. Comprueba la configuración de Supabase.',502);}
 }
 const token=accessToken(request);
 if(!token) return problem('Inicia sesión para continuar.',401);
 try{
  const userResponse=await supabase(env,'/auth/v1/user',{token});
  if(userResponse.status>=500 || userResponse.status===429) return problem('Supabase Auth no está disponible en este momento.',502);
  if(!userResponse.ok) return problem('Vuelve a iniciar sesión.',401);
  const user=await userResponse.json();
  if(!allowed(env,user.id)) return problem('Esta cuenta no tiene acceso al área administrativa.',403);
  const reading=request.method==='GET' && ['state','backup'].includes(route);
  const writing=request.method==='POST' && ['change','chat','confirm'].includes(route);
  if(!reading&&!writing) return problem('Ruta no disponible.',404);
  const row=await load(env);
  if(!row) return problem('La base de datos todavía no está lista. Ejecuta el SQL de instalación en Supabase.',503);
  const state={...row.state,revision:row.revision};
  const online=!!env.OPENAI_API_KEY;
  if(reading){
   const headers=route==='backup'?{'Content-Disposition':'attachment; filename="kymbaya-respaldo.json"'}:{};
   return json({...state,online,cloud:true},200,headers);
  }
  const input=await readBody(request);
  if(route==='chat'){
   const message=String(input.message??'').trim();
   if(!message || message.length>3000) return problem('Escribe una solicitud de hasta 3000 caracteres.',400);
   const draft=await chat(message,state,input.online===true,env);
   if(!draft || draft.reply) return json({reply:draft?.reply || 'Usa los ejemplos del chat para solicitar un cambio o consultar el resumen.'});
   const op=resolve(state,draft);
   change(structuredClone(state),op);
   const proposal=await makeProposal(env,user.id,op,state.revision);
   const original=state[op.area].find(item=>item.id===op.id);
   const actions={create:'Crear registro',update:'Editar '+original?.name,delete:'Eliminar '+original?.name,column:'Agregar columna',rename:'Renombrar tabla'};
   const details=op.label || Object.entries(op.values??{}).map(([key,value])=>{
    const field=fields(op.area,state).find(item=>item.key===key);
    return field.label+' = '+(key==='product'?state.products.find(item=>item.id===value)?.name ?? value:value);
   }).join(' · ');
   return json({token:proposal,reply:actions[op.action]+' en '+(state.titles[op.area]||areas[op.area].title)+(details?' · '+details:'')});
  }
  const pending=route==='confirm'?await readProposal(env,user.id,input.token):input;
  if(!pending) return problem('La propuesta caducó. Vuelve a escribir la solicitud.',400);
  if(pending.revision!==state.revision) return problem('Los datos cambiaron. Actualiza la página y vuelve a intentarlo.',409);
  applyChange(state,pending.op,user.email || user.id);
  state.revision++;
  const update=await supabase(env,table+'?id=eq.1&revision=eq.'+pending.revision,{method:'PATCH',admin:true,data:{state,revision:state.revision}});
  if(!update.ok) return problem('Supabase no pudo guardar el cambio. Inténtalo de nuevo.',502);
  if(!(await update.json()).length) return problem('Los datos cambiaron. Actualiza la página y vuelve a intentarlo.',409);
  return json({...state,online,cloud:true});
 }catch(error){
  if(error instanceof SyntaxError) return problem('Solicitud inválida.',400);
  if(error instanceof TypeError || error instanceof DOMException) return problem('No se pudo completar la solicitud. Vuelve a intentarlo.',502);
  return problem(error.message || 'No se pudo completar la operación.',400);
 }
}