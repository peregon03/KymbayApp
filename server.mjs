import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { change, applyChange, resolve, chat, fail } from './domain.mjs';
import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fields, areas } from './public/model.js';

const files = new Map([['/','index.html'],['/app.js','app.js'],['/model.js','model.js'],['/style.css','style.css'],['/logo.png','logo.png']]);
const root = new URL('./',import.meta.url);
const port = Number(process.env.AREA_PORT || 5188);
const host = '127.0.0.1';
const database = process.env.AREA_DATABASE || fileURLToPath(new URL('datos/administracion.json',root));
if (!process.env.AREA_DATABASE) mkdirSync(new URL('datos/',root),{recursive:true});
function load(){
 try { return JSON.parse(readFileSync(database,'utf8')); }
 catch(error){
  if(error.code !== 'ENOENT') throw error;
  return {revision:0, customers:[], sales:[], expenses:[], products:JSON.parse(readFileSync(new URL('catalogo.json',root),'utf8')),custom:{},titles:{}};
 }
}
const proposals=new Map();
async function body(req){
 if(!req.headers['content-type']?.startsWith('application/json')) fail('Tipo de solicitud inválido.');
 const chunks=[];
 let size=0;
 for await(const chunk of req){
  size+=chunk.length;
  if(size>45000) fail('Solicitud demasiado grande.');
  chunks.push(chunk);
 }
 return JSON.parse(Buffer.concat(chunks).toString());
}
const types={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png'};
http.createServer(async(req,res)=>{
 const send=(code,value)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));};
 try{
  const origin='http://'+host+':'+port;
  if(![host+':'+port,'localhost:'+port].includes(req.headers.host)) return send(403,{error:'Host inválido.'});
  const path=new URL(req.url,origin).pathname;
  if(req.method==='GET' && files.has(path)){
   const file=files.get(path);
   res.writeHead(200,{'Content-Type':types[file.split('.').pop()]+(file.endsWith('.png')?'':'; charset=utf-8'),'X-Content-Type-Options':'nosniff'});
   return res.end(readFileSync(new URL('public/'+file,root)));
  }
  if(req.method==='GET' && ['/api/state','/api/backup'].includes(path)){
   if(path.endsWith('backup')) res.setHeader('Content-Disposition','attachment; filename="kymbaya-respaldo.json"');
   return send(200,{...load(),online:!!process.env.OPENAI_API_KEY});
  }
  if(req.method!=='POST' || !['/api/change','/api/chat','/api/confirm'].includes(path)) return send(404,{error:'Ruta no disponible.'});
  if(req.headers.origin && ![origin,'http://localhost:'+port].includes(req.headers.origin)) return send(403,{error:'Origen inválido.'});
  const input=await body(req);
  const state=load();
  if(path==='/api/chat'){
   for(const [token,pending] of proposals) if(pending.expires<Date.now()) proposals.delete(token);
   const message=String(input.message ?? '').trim();
   if(!message || message.length>3000) fail('Escribe una solicitud de hasta 3000 caracteres.');
   const draft=await chat(message,state,input.online===true,process.env);
   if(!draft || draft.reply) return send(200,{reply:draft?.reply || 'Puedo crear, editar y eliminar registros, agregar columnas o renombrar áreas. Usa uno de los ejemplos del chat.'});
   const op=resolve(state,draft);
   change(structuredClone(state),op);
   const token=randomUUID();
   proposals.set(token,{op,revision:state.revision,expires:Date.now()+600000});
   const row=state[op.area].find(item=>item.id===op.id);
   const labels={create:'Crear registro',update:'Editar '+row?.name,delete:'Eliminar '+row?.name,column:'Agregar columna',rename:'Renombrar tabla'};
   const details=op.label || Object.entries(op.values ?? {}).map(([key,value])=>fields(op.area,state).find(field=>field.key===key).label+' = '+(key==='product' ? state.products.find(product=>product.id===value)?.name ?? value : value)).join(' · ');
   return send(200,{token,reply:labels[op.action]+' en '+(state.titles[op.area] || areas[op.area].title)+(details?' · '+details:'')});
  }
  const pending=path==='/api/confirm' ? proposals.get(input.token) : input;
  if(!pending || (path==='/api/confirm' && pending.expires<Date.now())) fail('La propuesta caducó. Vuelve a escribir la solicitud.');
  if(pending.revision!==state.revision) return send(409,{error:'Los datos cambiaron. Actualiza la vista y vuelve a intentarlo.'});
  applyChange(state,pending.op,'Equipo local');
  state.revision++;
  const temporary=database+'.tmp';
  writeFileSync(temporary,JSON.stringify(state,null,2),'utf8');
  renameSync(temporary,database);
  if(path==='/api/confirm') proposals.delete(input.token);
  send(200,{...state,online:!!process.env.OPENAI_API_KEY});
 }catch(error){send(400,{error:error.message || 'No se pudo completar la acción.'});}
}).listen(port,host,()=>console.log('KYMBAYA disponible en http://'+host+':'+port));