import test from 'node:test';
import assert from 'node:assert/strict';
import {minute} from './public/rentals.mjs';
import {apply,blank,monthly,expensesOf,balance,demo} from './public/model.mjs';

const when=minute('2026-12-20T10:00');
const cost={date:'2026-12-18',amount:10001,method:'Cash',category:'Fuel',vendor:'Station',note:'Delivery'};
const add=(s,data,expenseId)=>apply(s,{type:'expense',data,expenseId},'Owner',when);
test('legacy state, centavos, category totals and loss with no collections',()=>{
 const s=blank();
 delete s.expenses;
 assert.equal(monthly(s,'2026-12').profit,0);
 let next=add(s,cost);
 next=add(next,{...cost,amount:2});
 next=add(next,{...cost,amount:400,category:'Labor'});
 const m=monthly(next,'2026-12');
 assert.equal(m.spent,10403);
 assert.equal(m.profit,-10403);
 assert.equal(m.margin,null);
 assert.deepEqual(m.categories,[['Fuel',10003],['Labor',400]]);
 assert.equal(expensesOf(next,null).length,3);
 assert.equal(s.expenses,undefined);
});
test('cash dates, partial payments, cancellations and later refunds',()=>{
 let s=apply(blank(),{type:'catalog'},'Owner',when);
 const data={name:'Test',phone:'',address:'',notes:'',start:'2027-01-05T10:00',end:'2027-01-05T14:00',before:0,after:0,lines:[{id:'p1',quantity:1}],delivery:0,discount:0,total:60000,status:'confirmed'};
 s=apply(s,{type:'save',data},'Owner',when);
 s=apply(s,{type:'payment',id:1,amount:25000,method:'Cash'},'Owner',when);
 s=add(s,{...cost,job:1});
 assert.equal(expensesOf(s,1).length,1);
 assert.equal(balance(s,s.jobs[0]),35000);
 const dec=monthly(s,'2026-12');
 assert.equal(dec.profit,14999);
 assert.equal(dec.margin,14999/25000);
 assert.equal(monthly(s,'2027-01').received,0);
 s=apply(s,{type:'cancel',id:1},'Owner',when);
 s=apply(s,{type:'payment',id:1,amount:25000,method:'Cash',refund:true},'Dad',minute('2027-01-01T00:00'));
 assert.equal(monthly(s,'2026-12').profit,14999);
 const jan=monthly(s,'2027-01');
 assert.equal(jan.refunds,25000);
 assert.equal(jan.profit,-25000);
 assert.equal(jan.margin,null);
});
test('editing moves the expense once, void preserves history and cannot be replayed',()=>{
 let s=add(blank(),cost);
 s=add(s,{...cost,amount:500,date:'2026-11-30'},1);
 assert.equal(monthly(s,'2026-12').spent,0);
 assert.equal(monthly(s,'2026-11').spent,500);
 assert.equal(s.expenses[0].versions[0].amount,10001);
 assert.equal(s.expenses[0].versions[0].actor,'Owner');
 const command={type:'voidExpense',expenseId:1,reason:'Duplicate'};
 assert.throws(()=>apply(s,{...command,reason:' '},'Dad',when));
 s=apply(s,command,'Dad',when);
 assert.equal(monthly(s,'2026-11').spent,0);
 assert.equal(s.expenses[0].voided.actor,'Dad');
 assert.throws(()=>apply(s,command,'Owner',when));
 assert.throws(()=>add(s,cost,1));
 assert.equal(add(s,cost).expenses[1].id,2);
});
test('invalid amounts, dates and references are rejected',()=>{
 for(const change of [{date:'2026-12-21'},{date:'2026-02-30'},{date:'malformed'},{amount:0},{amount:-1},{amount:1.5},{amount:1000000000},{category:'Invalid'},{method:'Invalid'},{job:8},{note:'x'.repeat(301)}]){
  assert.throws(()=>add(blank(),{...cost,...change}));
 }
 assert.throws(()=>add(blank(),cost,1));
 const s=demo(when);
 s.jobs[0].status='draft';
 assert.throws(()=>add(s,{...cost,job:1}));
 assert.equal(monthly(s,'2026-12').spent,63500);
});
