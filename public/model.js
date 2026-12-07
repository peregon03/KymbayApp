export const statuses = ['Nuevo','Visitado','Contactado','Posible cliente','Propuesta enviada','Negociación','Cliente','En pausa','Descartado'];
const f = (key,label,type='text',required=false) => ({key,label,type,required});
export const areas = {
 customers: {title:'Clientes', one:'cliente', description:'Visitas, prospectos y próximos seguimientos.', fields:[
 f('name','Nombre','text',true),f('local','Local o negocio'),f('url','URL de Google Maps','url'),f('visit','Día visitado','date'),f('status','Estado','status',true),f('phone','Teléfono / WhatsApp'),f('next','Próximo seguimiento','date'),f('action','Próxima acción'),f('notes','Notas','textarea')]},
 sales: {title:'Ventas',one:'venta',description:'Ingresos y productos o servicios vendidos.',fields:[
 f('name','Concepto','text',true),f('date','Fecha','date',true),f('amount','Total en COP','money',true),f('product','Producto de inventario','product'),f('quantity','Unidades','integer'),f('contact','Cliente'),f('unit','Unidad de negocio'),f('notes','Notas','textarea')]},
 expenses: {title:'Gastos',one:'gasto',description:'Egresos de la operación de KYMBAYA.',fields:[
 f('name','Concepto','text',true),f('date','Fecha','date',true),f('amount','Total en COP','money',true),f('category','Categoría'),f('contact','Proveedor'),f('unit','Unidad de negocio'),f('notes','Notas','textarea')]},
 products: {title:'Inventario',one:'producto',description:'Catálogo, existencias y precios en pesos colombianos.',fields:[
 f('name','Producto','text',true),f('sku','SKU'),f('category','Categoría'),f('stock','Stock disponible','integer'),f('cost','Costo unitario en COP','money'),f('price','Precio unitario en COP','money'),f('source','Origen / proveedor'),f('notes','Notas','textarea')]}
};
export const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
export const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Bogota'}).format(new Date());
export const money = value => new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:2,minimumFractionDigits:0}).format(value);
export function fields(area,state){
 return areas[area].fields.concat(state.custom[area] ?? []);
}