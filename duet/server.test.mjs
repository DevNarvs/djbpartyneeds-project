import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createApp} from './server.mjs';
import {nowPH,wall,calculate,apply,blank,paid,balance} from './public/model.mjs';

function requestReservation(){
 const start=Math.ceil(nowPH()/1440)*1440+600;
 return {name:'A',phone:'',address:'Taytay',notes:'',start:wall(start),end:wall(start+240),before:0,after:0,delivery:0,discount:0,lines:[{id:'p1',quantity:3},{id:'p2',quantity:60}],status:'confirmed',total:210000};
}
test('two admins, atomic booking, stale updates, private data, payment replay and restart',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'duet-test-'));
 let server,base;
 async function listen(){
  server=createApp(dir);
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  base='http://127.0.0.1:'+server.address().port;
 }
 async function call(path,body,cookie=''){
  const r=await fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Origin:base,Cookie:cookie},body:body?JSON.stringify(body):undefined});
  return {code:r.status,session:r.headers.get('set-cookie')?.split(';')[0],...await r.json()};
 }
 await listen();
 try{
  const owner=randomUUID(),dad=randomUUID();
  const a=(await call('setup',{owner,dad,samples:true})).session;
  const b=(await call('login',{name:'Dad',password:dad})).session;
  assert.ok(a&&b&&a!==b);
  assert.equal((await call('state')).state,null);
  const rev=(await call('state',null,a)).state.rev;
  const command={type:'save',data:requestReservation()};
  assert.equal((await call('change',{command,rev})).code,401);
  const results=await Promise.all([a,b].map(k=>call('change',{command,rev},k)));
  assert.deepEqual(results.map(r=>r.code).sort(),[200,409]);
  const clash=await call('change',{command,rev:rev+1},a);
  assert.equal(clash.code,400);assert.match(clash.error,/available/);
  const payment={rev:rev+1,command:{type:'payment',id:1,amount:50000,method:'Cash'}};
  assert.equal((await call('change',payment,b)).code,200);
  assert.equal((await call('change',payment,b)).code,409);
  await new Promise(r=>server.close(r));
  await listen();
  const c=(await call('login',{name:'Owner',password:owner})).session;
  const s=(await call('state',null,c)).state;
  assert.equal(s.jobs.length,1);assert.equal(paid(s,s.jobs[0]),50000);
  assert.equal(s.payments[0].actor,'Dad');
  assert.equal((await call('state',null,b)).account,null);
 }finally{server.close()}
});
test('bundle savings, frozen rates, refund after cancellation',()=>{
 let s=apply(blank(),{type:'catalog'},'Owner');
 const d=requestReservation();
 assert.equal(calculate(s,d).savings,30000);
 s=apply(s,{type:'save',data:d},'Owner');
 const p=structuredClone(s.products[3]);p.rates[0].price=10000;
 s=apply(s,{type:'product',product:p},'Dad');
 assert.equal(calculate(s,d,s.jobs[0]).total,210000);
 assert.equal(calculate(s,d).total,120000);
 s=apply(s,{type:'payment',id:1,amount:70000,method:'Cash'},'Owner');
 s=apply(s,{type:'cancel',id:1},'Owner');
 assert.equal(balance(s,s.jobs[0]),-70000);
 s=apply(s,{type:'payment',id:1,amount:70000,refund:true,method:'Cash'},'Dad');
 assert.equal(balance(s,s.jobs[0]),0);
 assert.equal(s.payments.length,2);
});
