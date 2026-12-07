import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';

const url='http://127.0.0.1:'+(process.env.AREA_PORT || 5188);
const ready=async()=>{
 try{
  const result=await fetch(url+'/api/state',{signal:AbortSignal.timeout(600)});
  const state=await result.json();
  return result.ok && Array.isArray(state.customers) && Array.isArray(state.products) && Number.isInteger(state.revision);
 }catch{return false;}
};
const open=()=>spawn('explorer.exe',[url],{stdio:'ignore',detached:true,windowsHide:true}).unref();
if(await ready()) open();
else{
 const server=spawn(process.execPath,['server.mjs'],{stdio:'inherit',windowsHide:true});
 let exitCode;
 server.on('exit',code=>{exitCode=code ?? 1; process.exitCode=exitCode;});
 for(let attempt=0;attempt<40 && exitCode===undefined;attempt++){
  if(await ready()){open();break;}
  await wait(200);
 }
}