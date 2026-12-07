import { fields, areas, statuses, normalize, today, money } from './public/model.js';

const fail = message => { throw new Error(message); };
function cleanField(field,value,state){
 if(value == null || String(value).trim() === ''){
  if(field.required) fail('Completa '+field.label+'.');
  return '';
 }
 const text = String(value).trim();
 if(text.length > (field.type === 'textarea' ? 4000 : 700)) fail(field.label+' tiene demasiado texto.');
 switch(field.type){
  case 'url': {
   let url;
   try { url = new URL(text); } catch { fail('Ingresa una URL válida.'); }
   if(!['https:','http:'].includes(url.protocol)) fail('La URL debe comenzar por https:// o http://.');
   return url.href;
  }
  case 'date':
   if(!/^\d{4}-\d{2}-\d{2}$/.test(text) || !Number.isFinite(Date.parse(text)) || new Date(text).toISOString().slice(0,10)!==text) fail('Fecha inválida en '+field.label+'. Usa AAAA-MM-DD.');
   return text;
  case 'money':
  case 'integer': {
   const number = Number(text);
   if(!/^(?:\d+)(?:\.\d{1,2})?$/.test(text) || !Number.isFinite(number) || number>1e12 || (field.type==='integer' && !Number.isInteger(number))) fail('Número inválido en '+field.label+'.');
   return number;
  }
  case 'status': {
   const status = statuses.find(item => normalize(item) === normalize(text));
   if(!status) fail('Elige uno de los estados disponibles.');
   return status;
  }
  case 'product':
   if(!state.products.some(product=>product.id===text)) fail('Selecciona un producto existente.');
   return text;
  default: return text;
 }
}
function change(state,op){
 const {area,action,id} = op;
 if(!Object.hasOwn(areas,area)) fail('Área inválida.');
 if(action==='column' || action==='rename'){
  const label = cleanField({label:'Nombre',required:true},op.label,state);
  if(label.length>60) fail('Usa un nombre de hasta 60 caracteres.');
  if(action==='rename') state.titles[area]=label;
  else {
   if(fields(area,state).some(item=>normalize(item.label)===normalize(label))) fail('Ya existe una columna con ese nombre.');
   const columns = state.custom[area] ??= [];
   if(columns.length>=20) fail('Se alcanzó el máximo de 20 columnas adicionales.');
   columns.push({key:'custom_'+crypto.randomUUID(),label,type:'text'});
  }
  return;
 }
 if(!['create','update','delete'].includes(action)) fail('Acción inválida.');
 const records=state[area];
 const index=records.findIndex(row=>row.id===id);
 if(action!=='create' && index<0) fail('El registro ya no está disponible.');
 const previous=records[index];
 if(area==='products' && action==='delete' && state.sales.some(sale=>sale.product===id)) fail('Este producto está vinculado a una venta.');
 if(action==='delete') records.splice(index,1);
 else {
  const incoming=op.values;
  if(!incoming || typeof incoming!=='object' || Array.isArray(incoming)) fail('Ingresa los campos del registro.');
  if(Object.keys(incoming).some(key=>!fields(area,state).some(field=>field.key===key))) fail('Uno de los campos no existe.');
  const draft={...previous,...incoming};
  const row=Object.fromEntries(fields(area,state).map(field=>[field.key,cleanField(field,draft[field.key],state)]));
  row.id=previous?.id ?? crypto.randomUUID();
  if(area==='products' && row.sku && records.some(item=>item.id!==row.id && normalize(item.sku)===normalize(row.sku))) fail('El SKU ya existe.');
  if(area==='products' && row.stock==='' && state.sales.some(sale=>sale.product===row.id)) fail('Conserva una cantidad de stock para este producto vinculado a ventas.');
  if(area==='sales'){
   if(row.product && !(row.quantity>0)) fail('Indica las unidades vendidas.');
   if(!row.product) row.quantity='';
  }
  if(action==='create') records.unshift(row);
  else records[index]=row;
 }
 if(area==='sales'){
  const current=action==='delete' ? null : records[action==='create' ? 0 : index];
  // Apply the net difference. Stock and the sale are persisted together.
  for(const product of state.products){
   const returned=previous?.product===product.id ? previous.quantity : 0;
   const sold=current?.product===product.id ? current.quantity : 0;
   if(returned===sold) continue;
   if(product.stock==='' || product.stock==null) fail('Confirma primero el stock de '+product.name+'.');
   const next=product.stock+returned-sold;
   if(next<0) fail('Stock insuficiente para '+product.name+'.');
   product.stock=next;
  }
 }
}
// Aplica un cambio y deja constancia de quién lo hizo. Conserva los últimos 500.
function applyChange(state,op,author){
 const find=()=>state[op.area]?.find?.(row=>row.id===op.id);
 const before=find();
 const known=new Set(state[op.area]?.map?.(row=>row.id));
 change(state,op);
 const structural=op.action==='column' || op.action==='rename';
 const row=op.action==='create' ? state[op.area].find(item=>!known.has(item.id)) : find() ?? before;
 const entry={at:new Date().toISOString(),by:author,area:op.area,action:op.action,
  id:structural?undefined:row.id,name:structural?String(op.label).trim():row.name};
 state.history=[entry,...(state.history ?? [])].slice(0,500);
}
function areaFrom(word){
 return ({cliente:'customers',clientes:'customers',venta:'sales',ventas:'sales',gasto:'expenses',gastos:'expenses',producto:'products',productos:'products',inventario:'products'})[normalize(word)];
}
function resolve(state,proposal){
 const {area,action,selector,label,values:raw}=proposal;
 if(!Object.hasOwn(areas,area)) fail('Indica Clientes, Ventas, Gastos o Inventario.');
 if(action==='column' || action==='rename') return {area,action,label};
 if(!['create','update','delete'].includes(action)) fail('Acción de chat inválida.');
 const values={};
 for(const [key,value] of Object.entries(raw ?? {})){
  const field=fields(area,state).find(item=>[normalize(item.key),normalize(item.label)].includes(normalize(key)));
  if(!field) fail('No encontré el campo «'+key+'». Usa el nombre que aparece en la tabla.');
  values[field.key]=field.type==='product' && value ? matching(state.products,value).id : value;
 }
 const id=action==='create' ? undefined : matching(state[area],selector).id;
 return {area,action,id,values};
}
function matching(rows,selector){
 const query=normalize(selector);
 if(!query) fail('Indica el nombre exacto o el SKU.');
 const matches=rows.filter(row=>[row.name,row.id,row.sku,row.local].some(value=>value && normalize(value)===query));
 if(matches.length!==1) fail(matches.length ? 'Hay varios registros con ese nombre. Usa un SKU, local o ID único.' : 'No encontré «'+selector+'».');
 return matches[0];
}
function localProposal(message,state){
 const structural=message.match(/^(?:agrega|añade|crea) (?:una )?columna "([^"]+)" (?:en|a) (\S+)\s*$/i);
 if(structural) return {area:areaFrom(structural[2]),action:'column',label:structural[1]};
 const rename=message.match(/^renombra (\S+) (?:como|a) "([^"]+)"\s*$/i);
 if(rename) return {area:areaFrom(rename[1]),action:'rename',label:rename[2]};
 const status=message.match(/^marca (?:al cliente )?"([^"]+)" como (.+)$/i);
 if(status) return {area:'customers',action:'update',selector:status[1],values:{status:status[2]}};
 const editing=message.match(/^(crea|agrega|registra|edita|actualiza|elimina) (?:un |una |el |la )?(cliente|venta|gasto|producto) "([^"]+)"(.*)$/i);
 if(editing){
  const [,rawVerb,entity,name,extra]=editing;
  const verb=normalize(rawVerb);
  const action=verb==='elimina' ? 'delete' : ['edita','actualiza'].includes(verb) ? 'update' : 'create';
  const area=areaFrom(entity);
  const values=action==='create' ? {name} : {};
  if(action==='create' && area==='customers') values.status='Nuevo';
  if(action==='create' && ['sales','expenses'].includes(area)) values.date=today();
  for(const part of extra.trim().replace(/^;/,'').split(';').filter(x=>x.trim())){
   const assignment=part.match(/^\s*([^=]+?)\s*=\s*(.*)$/s);
   if(!assignment) fail('Escribe los campos como «Campo = valor», separados por punto y coma.');
   values[assignment[1]]=assignment[2];
  }
  if(!Object.keys(values).length && action==='update') fail('Indica al menos un campo para cambiar.');
  return {area,action,selector:name,values};
 }
 if(/resumen|balance|cu[aá]nt/i.test(message)){
  const total=area=>state[area].reduce((sum,row)=>sum+Math.round(row.amount*100),0)/100;
  return {reply:state.customers.length+' clientes · '+state.products.length+' productos · '+money(total('sales'))+' en ventas · '+money(total('expenses'))+' en gastos · saldo '+money(total('sales')-total('expenses'))+'.'};
 }
 return null;
}
async function chat(message,state,online,env){
 const local=localProposal(message,state);
 if(local || !online) return local;
 const key=env.OPENAI_API_KEY;
 if(!key) fail('Configura OPENAI_API_KEY para usar el modelo conectado.');
 const schema=Object.fromEntries(Object.keys(areas).map(area=>[area,fields(area,state)]));
 const response=await fetch('https://api.openai.com/v1/chat/completions',{
  method:'POST',headers:{'Authorization':'Bearer '+key,'Content-Type':'application/json'},signal:AbortSignal.timeout(25000),
  body:JSON.stringify({model:env.AREA_AI_MODEL || 'gpt-4.1-mini',response_format:{type:'json_object'},messages:[
   {role:'system',content:'Responde solo JSON. Para cambios devuelve {area,action,selector,values,label}. action: create, update, delete, column o rename. selector: nombre actual exacto o SKU. values usa claves válidas. label para columna/nombre del área. Si hay ambigüedad o faltan datos devuelve {reply} en español. COP sin separadores de miles, fechas AAAA-MM-DD. Fecha actual '+today()+'. Estados '+statuses.join(', ')+'. Esquema '+JSON.stringify(schema)},
   {role:'user',content:message}
  ]})
 });
 if(!response.ok) fail('El modelo conectado respondió con un error ('+response.status+').');
 return JSON.parse((await response.json()).choices[0].message.content);
}
export { change, applyChange, resolve, chat, fail };
