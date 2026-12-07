import {areas,fields,statuses,today,money,normalize} from './model.js';

const $=selector=>document.querySelector(selector);
const esc=value=>String(value ?? '').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const nav=[['home','Resumen','◫'],['customers','Clientes','◎'],['sales','Contabilidad','▤'],['products','Inventario','▧'],['chat','Asistente','✦'],['history','Historial','◷']];
let state;
let area;
let filter='';
let search='';
let messages=[];
let busy=false;
let toastTimer;
const title=key=>state.titles[key] || areas[key].title;
const date=value=>value ? new Intl.DateTimeFormat('es-CO',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z')) : '—';
const moment=value=>new Intl.DateTimeFormat('es-CO',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Bogota'}).format(new Date(value));
const actionNames={create:'Creó',update:'Editó',delete:'Eliminó',column:'Agregó la columna',rename:'Renombró la tabla a'};
function toast(message){
 $('#toast').textContent=message;
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('#toast').textContent='',4500);
}
async function api(path,data){
 const response=await fetch('/api/'+path,data===undefined ? {} : {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const result=await response.json();
 if(!response.ok){
  if(response.status===401 && path!=='login') loginView(result.error);
  throw new Error(result.error);
 }
 return result;
}
function loginView(message=''){
 state=null;
 messages=[];
 $('#logout').hidden=true;
 $('#workspace-status').textContent='';
 $('#nav').replaceChildren();
 if($('#editor').open) $('#editor').close();
 document.body.classList.add('login-mode');
 $('#view').innerHTML='<section class="panel login"><img src="/logo.png" alt="KYMBAYA"><h1>Área administrativa</h1><p>Inicia sesión con tu cuenta autorizada.</p><form id="login-form"><label>Correo electrónico<input name="email" type="email" autocomplete="username" required></label><label>Contraseña<input name="password" type="password" autocomplete="current-password" required></label><p class="form-error" role="alert"></p><button type="submit">Iniciar sesión</button></form></section>';
 const form=$('#login-form');
 form.querySelector('.form-error').textContent=message;
 form.onsubmit=async event=>{
  event.preventDefault();
  const submit=form.querySelector('button');
  submit.disabled=true;
  try{
   await api('login',Object.fromEntries(new FormData(form)));
   state=await api('state');
   render();
  }catch(error){form.querySelector('.form-error').textContent=error.message;}
  finally{submit.disabled=false;}
 };
}
function render(){
 document.body.classList.remove('login-mode');
 $('#logout').hidden=!state.cloud;
 $('#workspace-status').textContent=state.cloud?'Conectado a Supabase':'Espacio local';
 const key=location.hash.slice(1);
 area=['home','chat','history',...Object.keys(areas)].includes(key)?key:'home';
 const current=area==='expenses'?'sales':area;
 $('#nav').innerHTML=nav.map(([key,label,icon])=>'<a href="#'+key+'" '+(key===current?'aria-current="page"':'')+'><span aria-hidden="true">'+icon+'</span>'+esc(state.titles[key] && key!=='sales'?title(key):label)+'</a>').join('');
 $('#crumb').textContent=area in areas?title(area):({chat:'Asistente',history:'Historial'}[area]||'Resumen');
 if(area==='home') return home();
 if(area==='chat') return chatView();
 if(area==='history') return historyView();
 tableView();
}
function historyView(){
 const entries=state.history || [];
 $('#view').innerHTML='<header class="page-header"><div><h1>Historial</h1><p>Quién hizo cada cambio y cuándo. Se conservan los últimos 500.</p></div></header><div class="table">'+
 (entries.length?'<table><thead><tr>'+['Fecha','Usuario','Cambio','Área','Registro'].map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+
 entries.map(entry=>'<tr>'+[moment(entry.at),entry.by,actionNames[entry.action],title(entry.area),entry.name].map(value=>'<td>'+esc(value)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<p class="empty">Todavía no hay cambios registrados.</p>')+'</div>';
}
function sum(key){return state[key].reduce((sum,row)=>sum+Math.round(row.amount*100),0)/100;}
function metric(label,value,detail){
 return '<div class="metric"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong><small>'+esc(detail)+'</small></div>';
}
function home(){
 const due=state.customers.filter(row=>row.next && row.next<=today() && !['Descartado','En pausa'].includes(row.status)).sort((a,b)=>a.next.localeCompare(b.next));
 const low=state.products.filter(row=>Number.isInteger(row.stock)&&row.stock<=3);
 $('#view').innerHTML='<section class="hero"><small>KYMBAYA GROUP</small><h1>Área administrativa</h1><p>Gestiona clientes, movimientos y productos desde un solo lugar.</p><button data-new="customers">+ Registrar cliente</button></section>'+
 '<section class="cards">'+metric('Clientes',state.customers.length,due.length+' seguimientos pendientes')+metric('Ventas',money(sum('sales')),'Acumulado en COP')+metric('Gastos',money(sum('expenses')),'Acumulado en COP')+metric('Saldo registrado',money(sum('sales')-sum('expenses')),'Ventas menos gastos')+'</section>'+
 '<div class="dashboard-panels"><section class="panel"><div class="line"><h2>Seguimientos pendientes</h2><a href="#customers">Ver clientes</a></div>'+
 (due.slice(0,6).map(row=>'<div class="line"><button class="secondary" data-edit="'+esc(row.id)+'" data-area="customers">'+esc(row.local||row.name)+'</button><small>'+date(row.next)+'</small></div>').join('')||'<p>Estás al día con los seguimientos programados.</p>')+
 '</section><section class="panel"><div class="line"><h2>Inventario</h2><a href="#products">Ver productos</a></div><div class="line"><span>Referencias</span><strong>'+state.products.length+'</strong></div><div class="line"><span>Stock bajo (0 a 3)</span><strong>'+low.length+'</strong></div><div class="line"><span>Stock por verificar</span><strong>'+state.products.filter(row=>row.stock===''||row.stock==null).length+'</strong></div></section></div>';
}
const summaryFields={customers:['name','local','url','visit','status','next'],sales:['name','date','amount','product','quantity','contact'],expenses:['name','date','amount','category','contact'],products:['name','sku','category','stock','cost','price']};
function tableView(){
 const accounting=['sales','expenses'].includes(area);
 const options=area==='customers'?statuses:area==='products'?['Stock confirmado','Stock por verificar']:[];
 $('#view').innerHTML='<header class="page-header"><div><h1>'+esc(accounting?'Contabilidad':title(area))+'</h1><p>'+esc(areas[area].description)+'</p></div><button data-new="'+area+'">+ Registrar '+areas[area].one+'</button></header>'+
 (accounting?'<div class="cards">'+metric('Ventas',money(sum('sales')),'Ingresos registrados')+metric('Gastos',money(sum('expenses')),'Egresos registrados')+metric('Saldo',money(sum('sales')-sum('expenses')),'Ventas menos gastos')+'</div><div class="tabs">'+['sales','expenses'].map(key=>'<a class="'+(key===area?'active':'')+'" href="#'+key+'">'+esc(title(key))+'</a>').join('')+'</div>':'')+
 '<div class="toolbar"><input id="search" type="search" aria-label="Buscar registros" placeholder="Buscar en '+esc(title(area).toLowerCase())+'…" value="'+esc(search)+'">'+
 (options.length?'<select id="filter" aria-label="Filtrar registros"><option value="">Todos</option>'+options.map(option=>'<option '+(option===filter?'selected':'')+'>'+esc(option)+'</option>').join('')+'</select>':'')+'<small id="count"></small></div><div id="rows" class="table"></div>';
 $('#search').addEventListener('input',event=>{search=event.target.value;rows();});
 $('#filter')?.addEventListener('change',event=>{filter=event.target.value;rows();});
 rows();
}
function cell(field,value){
 if(field.key==='stock' && (value===''||value==null)) return '<span class="tag warn">Por verificar</span>';
 if(value===''||value==null) return '—';
 switch(field.type){
  case 'date': return date(value);
  case 'money': return money(value);
  case 'url': return '<a href="'+esc(value)+'" target="_blank" rel="noopener noreferrer">Abrir mapa ↗</a>';
  case 'status': return '<span class="tag">'+esc(value)+'</span>';
  case 'product': return esc(state.products.find(item=>item.id===value)?.name || value);
  default: return esc(value);
 }
}
function rows(){
 const all=fields(area,state);
 const columns=summaryFields[area].map(key=>all.find(field=>field.key===key)).concat(state.custom[area]||[]);
 const records=state[area].filter(row=>{
  const matches=Object.values(row).some(value=>normalize(value).includes(normalize(search))) || (row.product && normalize(state.products.find(item=>item.id===row.product)?.name).includes(normalize(search)));
  const stock=row.stock===''||row.stock==null?'Stock por verificar':'Stock confirmado';
  return matches && (!filter || (area==='customers'?row.status===filter:stock===filter));
 });
 $('#count').textContent=records.length+' de '+state[area].length;
 $('#rows').innerHTML=records.length?'<table><thead><tr>'+columns.map(field=>'<th scope="col">'+esc(field.label)+'</th>').join('')+'<th scope="col">Acciones</th></tr></thead><tbody>'+
 records.map(row=>'<tr>'+columns.map(field=>'<td>'+cell(field,row[field.key])+'</td>').join('')+'<td><button class="secondary" data-edit="'+esc(row.id)+'" data-area="'+area+'">Editar</button></td></tr>').join('')+'</tbody></table>':'<p class="empty">'+(state[area].length?'No hay coincidencias con los filtros.':'Todavía no hay registros en esta tabla.')+'</p>';
}
function inputFor(field,row){
 const {key,label,type,required}=field;
 const value=row[key] ?? (type==='status'?'Nuevo':key==='date'?today():'');
 const attr='name="'+key+'" '+(required?'required':'');
 let control;
 if(['status','product'].includes(type)){
  const options=type==='status'?statuses.map(item=>[item,item]):[['','Sin producto vinculado'],...state.products.map(item=>[item.id,item.name+(item.sku?' · '+item.sku:'')])];
  control='<select '+attr+'>'+options.map(([id,text])=>'<option value="'+esc(id)+'" '+(value===id?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select>';
 } else if(type==='textarea') control='<textarea '+attr+' rows="3" maxlength="4000">'+esc(value)+'</textarea>';
 else {
  const numeric=['integer','money'].includes(type);
  control='<input '+attr+' type="'+(numeric?'number':type)+'" '+(numeric?'min="0" max="1000000000000" step="'+(type==='money'?'0.01':'1')+'"':'maxlength="700"')+' value="'+esc(value)+'">';
 }
 return '<label class="'+(type==='textarea'?'wide':'')+'">'+esc(label)+(required?' *':'')+control+'</label>';
}
function editor(key,id){
 const row=state[key].find(item=>item.id===id) || {};
 const revision=state.revision;
 const last=id && state.history?.find(entry=>entry.id===id);
 const dialog=$('#editor');
 const form=$('#edit-form');
 form.innerHTML='<div class="dialog-head"><h2>'+(id?'Editar ':'Registrar ')+areas[key].one+'</h2><button type="button" class="secondary" data-close aria-label="Cerrar">×</button></div><div class="form-grid">'+fields(key,state).map(field=>inputFor(field,row)).join('')+'</div>'+
 (key==='sales'?'<p>Si vinculas un producto, la venta descuenta las unidades de su stock.</p>':'')+
 (last?'<p>Último cambio: '+esc(last.by)+' · '+esc(moment(last.at))+'</p>':'')+
 '<p class="form-error" role="alert"></p><div class="dialog-actions">'+(id?'<button type="button" class="danger" data-delete>Eliminar</button>':'')+'<button type="button" class="secondary" data-close>Cancelar</button><button type="submit">Guardar</button></div>';
 async function save(action){
  const buttons=form.querySelectorAll('button');
  buttons.forEach(button=>button.disabled=true);
  try{
   state=await api('change',{revision,op:{area:key,action,id,values:Object.fromEntries(new FormData(form))}});
   dialog.close(); render(); toast(action==='delete'?'Registro eliminado.':'Registro guardado.');
  }catch(error){form.querySelector('.form-error').textContent=error.message;}
  finally{buttons.forEach(button=>button.disabled=false);}
 }
 form.onsubmit=event=>{event.preventDefault();save(id?'update':'create');};
 form.querySelector('[data-delete]')?.addEventListener('click',()=>{if(confirm('¿Eliminar este registro?')) save('delete');});
 dialog.showModal();
}
const examples=['Crea cliente "Laura" local = Café Central; estado = Visitado','Marca "Laura" como Posible cliente','Registra gasto "Transporte" total en COP = 25000','Agrega columna "Barrio" en clientes','Renombra inventario como "Catálogo"','Resumen'];
function chatView(){
 $('#view').innerHTML='<header class="page-header"><div><h1>Asistente</h1><p>Solicita cambios en registros, agrega columnas o renombra una tabla.</p></div></header>'+
 '<section class="panel chat"><h2>Chat administrativo</h2><p>'+(state.online?'Comandos locales disponibles. Activa el modelo conectado para interpretar otras solicitudes.':'Comandos locales disponibles. El modelo de IA requiere una clave de API.')+'</p>'+
 '<div class="examples">'+examples.map((value,index)=>'<button class="secondary" data-example="'+index+'">'+esc(value)+'</button>').join('')+'</div><div class="messages" id="messages" aria-live="polite"></div>'+
 '<form id="chat-form"><label>Solicitud<textarea id="message" rows="3" maxlength="3000" required placeholder="Escribe lo que quieres cambiar…"></textarea></label><div class="chat-actions"><div>'+
 (state.online?'<label><input type="checkbox" id="online"> Permitir enviar esta solicitud a OpenAI</label>':'')+'</div><button '+(busy?'disabled':'')+'>Enviar</button></div></form></section>';
 chatMessages();
 $('#chat-form').onsubmit=async event=>{
  event.preventDefault();
  if(busy)return;
  const message=$('#message').value.trim();
  if(!message)return;
  const online=$('#online')?.checked===true;
  messages.push({you:true,reply:message});
  busy=true; $('#message').value=''; $('#chat-form button').disabled=true; chatMessages();
  const checkbox=$('#online');
  if(checkbox)checkbox.checked=false;
  try{messages.push(await api('chat',{message,online}));}
  catch(error){messages.push({reply:error.message});}
  finally{busy=false;if(area==='chat'){chatMessages();$('#chat-form button').disabled=false;}}
 };
}
function chatMessages(){
 const box=$('#messages');
 if(!box)return;
 box.innerHTML=messages.map((message,index)=>'<div class="bubble '+(message.you?'you':'')+'">'+esc(message.reply)+(message.token?'<div><button data-confirm="'+index+'">Aplicar cambio</button><button class="secondary" data-cancel="'+index+'">Descartar</button></div>':'')+'</div>').join('');
 box.scrollTop=box.scrollHeight;
}
document.addEventListener('click',async event=>{
 const button=event.target.closest('button');
 if(!button)return;
 const data=button.dataset;
 if(data.new) editor(data.new);
 if(data.edit) editor(data.area,data.edit);
 if('close' in data) $('#editor').close();
 if('example' in data){$('#message').value=examples[data.example];$('#message').focus();}
 if('cancel' in data){delete messages[data.cancel].token;messages.push({reply:'Cambio descartado.'});chatMessages();}
 if('confirm' in data){
  const draft=messages[data.confirm];
  if(!draft.token)return;
  button.disabled=true;
  try{state=await api('confirm',{token:draft.token});delete draft.token;messages.push({reply:'Cambio aplicado.'});render();}
  catch(error){delete draft.token;messages.push({reply:error.message});chatMessages();}
 }
});
window.addEventListener('hashchange',()=>{filter='';search='';if(state)render();});
$('#now').textContent=new Intl.DateTimeFormat('es-CO',{dateStyle:'long',timeZone:'America/Bogota'}).format(new Date());
$('#logout').onclick=async()=>{
 try{
  await api('logout',{});
  loginView('Sesión cerrada.');
 }catch(error){toast(error.message);}
};
try{state=await api('state');render();}
catch(error){
 if(!document.body.classList.contains('login-mode')) $('#view').textContent='No se pudieron cargar los datos. '+error.message;
}
