import test from 'node:test';
import assert from 'node:assert/strict';
import { bestRate, quote, shortages, minute } from './public/rentals.mjs';
const rates = [{type:'block',minutes:60,price:15000},{type:'block',minutes:1440,price:100000},
  {type:'overnight',from:1080,until:480,price:80000}];
const chair = {id:'chair',quantity:50,repair:5,rates};
const pack = {id:'party',rates,parts:[{id:'chair',quantity:10}]};
const day = '2026-12-19T', next = '2026-12-20T';
const req = {start:day+'18:00',end:next+'08:00',lines:[{product:pack,quantity:2},{product:chair,quantity:5}]};
test('charges only for billable time, preserves rate snapshots',()=>{
  const q = quote({...req,delivery:20000,discount:5000,before:60,after:30});
  assert.equal(q.total,575000);
  assert.deepEqual(q.stock,{chair:25});
  assert.equal(q.from,minute(day+'17:00'));
  assert.equal(q.to,minute(next+'08:30'));
  assert.notEqual(q.lines[0].product.rates,rates);
});
test('cutoffs, partial hours, 2 days, invalid dates',()=>{
  assert.equal(bestRate(rates,day+'17:59',req.end).amount,100000);
  assert.equal(bestRate(rates,req.start,next+'08:01').amount,100000);
  assert.equal(bestRate(rates,day+'18:00',day+'19:01').amount,30000);
  assert.equal(bestRate(rates,req.start,'2026-12-21T18:00').amount,200000);
  assert.throws(()=>minute('2026-02-29T10:00'));
  assert.throws(()=>quote({...req,end:req.start}));
});
test('shared stock, consecutive reservations, edits and late returns',()=>{
  const q = quote(req);
  const a = {...q,id:1,status:'confirmed',stock:{chair:20},to:q.from+100};
  const b = {...q,id:2,status:'confirmed',stock:{chair:20},from:a.to};
  const check = (jobs,edit) => shortages(q,[chair],jobs,q.from,edit);
  assert.deepEqual(check([a,b,{...a,status:'draft'}]),[]);
  assert.equal(check([a,{...b,from:a.to-1}])[0].short,20);
  assert.deepEqual(check([a,{...b,from:a.to-1}],1),[]);
  assert.equal(check([a,{...b,from:q.from-60,to:q.from,status:'out'}])[0].short,20);
});
