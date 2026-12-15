import test from 'node:test';
import assert from 'node:assert/strict';
import {apply,blank,calculate,free,followUps,balance,wall} from './public/model.mjs';
import {minute} from './public/rentals.mjs';

const start=minute('2026-12-20T10:00');
const cmd=(s,type,extra={},at=start)=>apply(s,{type,id:1,...extra},'Dad',at);
function book(s,from=start){
 const data={status:'confirmed',start:wall(from),end:wall(from+240),before:0,after:30,
  name:'Customer',phone:'',address:'',notes:'',delivery:0,discount:0,lines:[{id:'p4',quantity:3}]};
 data.total=calculate(s,data).total;
 return apply(s,{type:'save',data},'Owner',start-60);
}
function checked(){
 let s=book(cmd(blank(),'catalog'));
 for(const index of s.jobs[0].list.keys())s=cmd(s,'check',{index});
 s=cmd(s,'send',{note:'Old scratch on handle'});
 for(const index of s.jobs[0].list.keys())s=cmd(s,'check',{index});
 return s;
}
const issues=[{item:'p2',kind:'damaged',quantity:3},{item:'p2',kind:'missing',quantity:2}];
test('bundle inspection, turnaround, shortage alert, partial repair, loss and history',()=>{
 let s=book(checked(),start+300);
 const due=balance(s,s.jobs[0]);
 s=cmd(s,'return',{issues,note:'Three broken, two short'},start+240);
 const j=s.jobs[0];
 assert.equal(j.handoff.note,'Old scratch on handle');
 assert.equal(j.inspection.actor,'Dad');
 assert.equal(j.stock.p2,60);
 assert.equal(balance(s,j),due);
 const available=(time)=>free(s,'p2',start+time,start+time+5,start+240);
 assert.equal(available(250),0);
 assert.equal(available(280),55);
 assert.equal(followUps(s,start+241).urgent[0].shortages[0].short,5);
 assert.equal(followUps(s,start+241).equipment.length,2);
 assert.throws(()=>cmd(s,'product',{product:{...s.products[1],quantity:4}}),/on hold/);
 s=cmd(s,'product',{product:{...s.products[1],held:0,repair:1}});
 assert.equal(available(280),54);
 s=cmd(s,'resolve',{index:0,quantity:1,outcome:'restore',note:'Fixed'},start+245);
 assert.equal(available(250),0);
 assert.equal(available(280),55);
 assert.throws(()=>cmd(s,'resolve',{index:0,quantity:3,outcome:'restore'}));
 assert.throws(()=>cmd(s,'resolve',{index:1,quantity:2,outcome:'retire'}));
 s=cmd(s,'resolve',{index:1,quantity:2,outcome:'retire',note:'Confirmed loss'},start+246);
 assert.equal(available(280),55);
 assert.equal(s.products[1].quantity,58);
 assert.throws(()=>cmd(s,'resolve',{index:1,quantity:2,outcome:'restore'}),/closed/);
 s=cmd(s,'resolve',{index:0,quantity:2,outcome:'restore'},start+247);
 assert.equal(available(280),57);
 assert.equal(s.jobs[0].issues[0].updates.length,2);
 assert.equal(followUps(s,start+247).equipment.length,0);
 assert.equal(s.products[1].held,0);
 assert.equal(s.payments.length,0);
});
test('invalid returns cannot change stock or create duplicate holds',()=>{
 const s=checked();
 for(const invalid of [[...issues,issues[0]],[{...issues[0],quantity:59},issues[1]],
  [{...issues[0],item:'p3'}],[{...issues[0],quantity:-1}],[{...issues[0],quantity:1.5}],[{...issues[0],kind:'other'}]]){
  assert.throws(()=>cmd(s,'return',{issues:invalid,note:'Check'}));
 }
 assert.throws(()=>cmd(s,'return',{issues,note:' '}),/Describe/);
 assert.equal(s.products[1].held??0,0);
 const done=cmd(s,'return',{issues,note:'Details'});
 assert.throws(()=>cmd(done,'return',{issues,note:'Again'}));
 assert.throws(()=>book(done,start+300),/available/);
});
test('follow-ups respect booking times, overdue pickups, refunds and payments',()=>{
 let s=book(cmd(blank(),'catalog'));
 assert.equal(followUps(s,start-1).money.length,0);
 assert.equal(followUps(s,start+1).urgent.length,1);
 assert.equal(followUps(s,start+1).money.length,1);
 s=cmd(s,'payment',{amount:s.jobs[0].total,method:'Cash'});
 assert.equal(followUps(s,start+1).money.length,0);
 s=cmd(s,'cancel');
 assert.ok(followUps(s,start+1).money[0].due<0);
 s=cmd(s,'payment',{amount:s.jobs[0].total,method:'Cash',refund:true});
 assert.deepEqual(followUps(s,start+1),{urgent:[],equipment:[],money:[]});
 const out=checked();
 assert.equal(followUps(out,start+241).urgent.length,1);
 assert.equal(followUps(cmd(out,'return'),start+241).urgent.length,0);
});
