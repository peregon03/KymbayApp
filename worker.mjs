// Entrada para Cloudflare Workers: envía /api/* a la API y el resto a los archivos de public/.
import {onRequest} from './functions/api/[[route]].js';

export default {
 fetch(request,env){
  if(new URL(request.url).pathname.startsWith('/api/')) return onRequest({request,env});
  return env.ASSETS.fetch(request);
 }
};
