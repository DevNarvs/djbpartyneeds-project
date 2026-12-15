import {quote, bestRate, minute, shortages} from './rentals.mjs';
export const wall = n=>new Date(n*60000).toISOString().slice(0,16);
export const nowPH=()=>Math.floor(Date.now()/60000)+480;
export const cash=n=>'₱'+(n/100).toLocaleString('en-PH',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
export const sum=(arr,fn)=>arr.reduce((n,x)=>n+fn(x),0);
export const paid=(s,j)=>sum(s.payments.filter(p=>p.job===j.id),p=>p.amount);
export const balance=(s,j)=>(j.status==='cancelled'?0:j.total)-paid(s,j);
export const blank=()=>({rev:0,business:'Duet',town:'Taytay',before:0,after:0,products:[],customers:[],jobs:[],payments:[],expenses:[],history:[]});
export const active=s=>s.products.filter(p=>!p.archived);
export const items=s=>s.products.filter(p=>!p.parts);
const requireThat=(condition,msg)=>{if(!condition)throw Error(msg)};
const txt=(s,len=120,required=true)=>{
 requireThat(typeof s==='string'&&(!required||s.trim())&&s.length<=len,'Check required fields and text length.');
 return s.trim();
};
const num=(x,min=0,max=999999999)=>{
 requireThat(Number.isSafeInteger(x)&&x>=min&&x<=max,'Enter a whole number from '+min+' to '+max+'.');return x;
};
export const expenseCategories=['Fuel','Transport & tolls','Labor','Repairs','Supplies','Equipment','Rent & storage','Utilities','Marketing','Other'];
export const payMethods=['Cash','GCash','Maya','Bank transfer','Other'];
export const expensesOf=(s,id)=>(s.expenses??[]).filter(e=>!e.voided&&e.job===id);
export const depositHeld=j=>sum(j.deposits??[],d=>d.amount);
export const depositDueBack=j=>['returned','cancelled'].includes(j.status)&&depositHeld(j)>0;
export function mapPin(value){
 const pin=txt(value??'',60,false);
 if(!pin)return '';
 const parts=pin.split(',').map(v=>v.trim());
 requireThat(parts.length===2&&parts.every((v,i)=>/^[+-]?\d+(\.\d+)?$/.test(v)&&Math.abs(Number(v))<=(i?180:90)),'Enter a valid latitude and longitude separated by a comma.');
 return parts.join(', ');
}
export function directions(j){
 const destination=j.pin||j.address;
 if(!destination)return '';
 const query=new URLSearchParams({api:'1',destination,travelmode:'driving'});
 return 'https://www.google.com/maps/dir/?'+query;
}

// Cash basis. Booking values, outstanding balances and inventory changes never add cash.
export function monthly(s,period){
 const payments=s.payments.filter(p=>p.at.slice(0,7)===period);
 const expenses=(s.expenses??[]).filter(e=>!e.voided&&e.date.slice(0,7)===period)
  .sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
 const received=sum(payments,p=>Math.max(0,p.amount));
 const refunds=sum(payments,p=>Math.max(0,-p.amount));
 const net=received-refunds,spent=sum(expenses,e=>e.amount),profit=net-spent;
 const groups=new Map();
 for(const e of expenses)groups.set(e.category,(groups.get(e.category)??0)+e.amount);
 const categories=[...groups].sort((a,b)=>b[1]-a[1]);
 return {period,payments,expenses,received,refunds,net,spent,profit,margin:net>0?profit/net:null,categories};
}

function recordExpense(s,c,actor,at){
 // Existing databases predate expense tracking.
 const entries=s.expenses??=[];
 const prior=entries.find(e=>e.id===c.expenseId);
 const voiding=c.type==='voidExpense';
 if(voiding||c.expenseId!=null)requireThat(prior&&!prior.voided,'This expense is missing or already voided.');
 if(voiding){
  prior.voided={actor,at,reason:txt(c.reason,180)};
  return prior;
 }
 const d=c.data;
 const date=txt(d.date,10);
 minute(date+'T00:00');
 requireThat(date>='1000-01-01'&&date<=at.slice(0,10),'Choose today or an earlier payment date.');
 requireThat(expenseCategories.includes(d.category),'Choose an expense category.');
 requireThat(payMethods.includes(d.method),'Choose a payment method.');
 const job=d.job??null;
 requireThat(job===null||s.jobs.some(j=>j.id===job&&j.status!=='draft'),'Choose a saved reservation or a general expense.');
 const entry={id:prior?.id??entries.length+1,date,amount:num(d.amount,1),category:d.category,method:d.method,
  job,note:txt(d.note??'',300,false),vendor:txt(d.vendor??'',100,false),actor,at};
 if(prior){
  const {versions,...previous}=prior;
  entry.versions=[...versions,previous];
  entries[entries.indexOf(prior)]=entry;
 }else entries.push({...entry,versions:[]});
 return entry;
}

export const serviceTypes={start:'Sent for repair',finish:'Repair completed',check:'Maintenance check'};
function logService(s,p,kind,quantity,note,actor,at,expenseId=null){
 (s.maintenance??=[]).push({item:p.id,kind,quantity,note,actor,at,expenseId});
}
export function serviceHistory(s,item){
 const records=(s.maintenance??[]).filter(x=>x.item===item).map(x=>({...x,title:serviceTypes[x.kind]}));
 for(const j of s.jobs)for(const issue of j.issues??[]){
  if(issue.item!==item)continue;
  const damage=issue.kind==='damaged';
  records.push({...j.inspection,job:j.id,title:damage?'Damage reported':'Reported missing',quantity:issue.quantity});
  for(const update of issue.updates)records.push({...update,job:j.id,title:update.outcome==='retire'?'Removed from inventory':damage?'Repaired and restored':'Recovered'});
 }
 return records.reverse().sort((a,b)=>b.at.localeCompare(a.at));
}
function service(s,c,actor,at){
 const p=items(s).find(i=>i.id===c.item);
 requireThat(p&&Object.hasOwn(serviceTypes,c.kind),'Choose an item and service type.');
 const quantity=num(c.quantity,1,p.quantity),note=txt(c.note,300);
 if(c.kind==='start'){
  const out=sum(s.jobs.filter(j=>j.status==='out'),j=>j.stock[p.id]||0);
  requireThat(quantity<=p.quantity-p.repair-(p.held??0)-out,'Only available units can go for repair. Manage damaged returns in Dispatch.');
  p.repair+=quantity;
 }else if(c.kind==='finish'){
  requireThat(quantity<=p.repair,'Too many units. Manage damaged returns in Dispatch.');
  p.repair-=quantity;
 }
 const cost=num(c.cost??0);
 const expense=cost?recordExpense(s,{data:{amount:cost,category:'Repairs',date:at.slice(0,10),method:c.method,note:(p.name+' · '+note).slice(0,300)}},actor,at):null;
 logService(s,p,c.kind,quantity,note,actor,at,expense?.id??null);
 return serviceTypes[c.kind]+' · '+quantity+' × '+p.name+(expense?' · Expense #'+expense.id:'');
}

export function catalog(){
 const r=(hours,pesos)=>({type:'block',minutes:hours*60,price:pesos*100});
 const night=pesos=>({type:'overnight',from:1080,until:480,price:pesos*100});
 return [
  {id:'p1',name:'Karaoke set',quantity:3,repair:0,extras:'2 microphones, Power cables',rates:[r(1,150),r(24,1000),night(800)]},
  {id:'p2',name:'Chairs',quantity:60,repair:0,extras:'',rates:[r(24,10)]},
  {id:'p3',name:'Tables',quantity:8,repair:0,extras:'',rates:[r(24,120)]},
  {id:'p4',name:'Party bundle',parts:[{id:'p1',quantity:1},{id:'p2',quantity:20}],rates:[r(1,175),r(24,1100),night(900)]}
 ];
}
function product(s,p){
 const old=s.products.find(x=>x.id===p.id);
 requireThat(!p.id||old,'Unknown item.');
 const x={id:old?.id||'p'+(s.products.length+1),name:txt(p.name,65),archived:!!p.archived};
 requireThat(!active(s).some(q=>q.id!==x.id&&q.name.toLowerCase()===x.name.toLowerCase()),'That name is already in use.');
 requireThat(!old||!!old.parts===!!p.parts,'Item type cannot change.');
 requireThat(p.rates.length>0&&p.rates.length<=25&&p.rates.some(r=>r.type==='block'),'Add at least one duration rate.');
 x.rates=p.rates.map(r=>r.type==='overnight'?{type:'overnight',from:num(r.from,1,1439),until:num(r.until,0,r.from-1),price:num(r.price)}:{type:'block',minutes:num(r.minutes,1,525600),price:num(r.price)});
 if(p.parts){
  requireThat(p.parts.length&&new Set(p.parts.map(a=>a.id)).size===p.parts.length,'Choose the bundle contents.');
  x.parts=p.parts.map(a=>{
   requireThat(items(s).some(i=>i.id===a.id&&(!i.archived||x.archived)),'Choose an active item.');
   return {id:a.id,quantity:num(a.quantity,1,99999)};
  });
 }else{
  x.quantity=num(p.quantity,0,99999);x.repair=num(p.repair,0,x.quantity);x.extras=txt(p.extras||'',300,false);
  x.held=old?.held??0;
  requireThat(x.repair+x.held<=x.quantity,'Include units on hold in the total. Do not count them again under repair.');
  if(x.archived)requireThat(!active(s).some(q=>q.parts?.some(a=>a.id===x.id)),'Remove this item from active bundles first.');
 }
 return x;
}
export function conflicts(s,j,now=nowPH()){
 return shortages(j,items(s),s.jobs,now,j.id??null);
}
export function free(s,id,from,to,now=nowPH()){
 const request={stock:{[id]:100000},from,to};
 return conflicts(s,request,now)[0].available;
}
export function calculate(s,d,old){
 const products=old?.catalog??active(s);
 const counts=new Map();
 for(const a of d.lines){
  requireThat(products.some(p=>p.id===a.id),'The catalog changed. Check the selected equipment.');
  counts.set(a.id,num((counts.get(a.id)||0)+num(a.quantity,1,99999),1,99999));
 }
 const amount=p=>bestRate(p.rates,d.start,d.end).amount;
 const bundles=products.filter(p=>p.parts&&p.parts.every(a=>counts.has(a.id))).map(p=>({
  p,saving:sum(p.parts,a=>a.quantity*amount(products.find(x=>x.id===a.id)))-amount(p)
 })).sort((a,b)=>b.saving-a.saving);
 let savings=0;
 for(const {p,saving} of bundles){
  if(saving<=0||d.auto===false)continue;
  const count=Math.min(...p.parts.map(a=>Math.floor(counts.get(a.id)/a.quantity)));
  if(!count)continue;
  for(const a of p.parts)counts.set(a.id,counts.get(a.id)-a.quantity*count);
  counts.set(p.id,(counts.get(p.id)||0)+count);savings+=saving*count;
 }
 const lines=products.filter(p=>counts.get(p.id)).map(product=>({product,quantity:counts.get(product.id)}));
 const q=quote({lines,start:d.start,end:d.end,before:num(d.before,0,10080),after:num(d.after,0,10080),delivery:num(d.delivery),discount:num(d.discount)});
 requireThat(q.total<=999999999,'Quote exceeds the maximum amount.');
 const list=[];
 for(const [id,n] of Object.entries(q.stock)){
  const p=products.find(p=>p.id===id);
  list.push(n+' × '+p.name);
  for(const extra of (p.extras||'').split(',').map(v=>v.trim()).filter(Boolean))list.push((n>1?n+' × ':'')+extra);
 }
 return {...q,savings,list,requested:d.lines.map(a=>({id:a.id,quantity:a.quantity})),auto:d.auto!==false};
}
export function followUps(s,now=nowPH()){
 const groups={urgent:[],equipment:[],money:[]};
 for(const j of s.jobs){
  const packing=j.status==='confirmed';
  if(packing||j.status==='out'){
   const at=packing?j.start:j.end;
   const shortages=packing&&j.to>now?conflicts(s,j,now):[];
   if(minute(at)<now||shortages.length)
    groups.urgent.push({j,at,late:minute(at)<now,shortages});
  }
  for(const [index,issue] of (j.issues??[]).entries()){
   if(issue.open)groups.equipment.push({j,index,issue,at:j.returned});
  }
  if(j.status==='draft')continue;
  if(depositDueBack(j))groups.money.push({j,deposit:depositHeld(j),at:j.returned??j.start});
  const due=balance(s,j);
  if(due<0||due>0&&(j.status!=='confirmed'||minute(j.start)<=now))
   groups.money.push({j,due,at:j.start});
 }
 for(const list of Object.values(groups))list.sort((a,b)=>a.at.localeCompare(b.at));
 return groups;
}

function inspectReturn(s,j,c,actor,t){
 const rows=c.issues??[];
 requireThat(Array.isArray(rows)&&rows.length<=Object.keys(j.stock).length*2,'Check the quantities reported.');
 const seen=new Set(),counts=new Map();
 j.issues=rows.map(({item,kind,quantity})=>{
  const p=items(s).find(i=>i.id===item);
  requireThat(p&&j.stock[item]&&['damaged','missing'].includes(kind),'Select an item from this rental.');
  requireThat(!seen.has(item+kind),'Combine counts for the same item.');
  seen.add(item+kind);
  const total=(counts.get(item)||0)+num(quantity,1,j.stock[item]);
  requireThat(total<=j.stock[item],p.name+' exceeds the rented quantity.');
  counts.set(item,total);
  p.held=(p.held||0)+quantity;
  requireThat(p.held+p.repair<=p.quantity,'Check total and manual repairs in Settings for '+p.name+'.');
  return {item,kind,quantity,open:quantity,retired:0,updates:[]};
 });
 const note=txt(c.note??'',500,false);
 requireThat(!rows.length||note,'Describe the damage or missing items.');
 j.inspection={note,actor,at:t};
}

function newCustomer(s,source){
 const {name,phone,address,pin='',created,by}=source;
 const customer={id:s.customers.length+1,name,phone,address,pin,created,by,memo:''};
 s.customers.push(customer);
 return customer.id;
}
// Run on freshly decoded or cloned state. A name alone cannot identify a renter.
export function withCustomers(s){
 s.customers??=[];
 for(const j of s.jobs)if(j.customer==null)j.customer=newCustomer(s,j);
 return s;
}
export function customerSummary(s,id){
 const jobs=s.jobs.filter(j=>j.customer===id).sort((a,b)=>b.start.localeCompare(a.start)||b.id-a.id);
 const booked=jobs.filter(j=>j.status!=='draft');
 return {jobs,completed:jobs.filter(j=>j.status==='returned').length,
  paid:sum(booked,j=>paid(s,j)),held:sum(booked,depositHeld),
  due:sum(booked,j=>Math.max(0,balance(s,j))),refund:sum(booked,j=>Math.max(0,-balance(s,j)))};
}
function snapshot(s,j,c){
 return {business:s.business,name:j.name,start:j.start,end:j.end,reference:txt(c.reference??'',90,false)};
}
export function receiptData(s,id){
 const match=/^D(\d+)-(\d+)$/.exec(id);
 const payment=match?null:s.payments.find(p=>'P'+p.id===id);
 const j=s.jobs.find(j=>j.id===(match?+match[1]:payment?.job));
 const entry=match?j?.deposits?.[Number(match[2])-1]:payment;
 requireThat(j&&entry,'Transaction not found.');
 const {at,amount,method,actor,receipt}=entry;
 return {id,job:j.id,deposit:!!match,at,amount,method,actor,legacy:!receipt,
  ...(receipt??{business:s.business,name:j.name})};
}
export function apply(state,c,actor,now=nowPH()){
 const s=withCustomers(structuredClone(state)),t=wall(now);
 let j=s.jobs.find(j=>j.id===c.id),event='',jobId=null;
 if(c.type==='customer'){
  const d=c.data,prior=s.customers.find(x=>x.id===c.customer);
  requireThat(c.customer==null||prior,'Customer not found.');
  const fields={name:txt(d.name,90),phone:txt(d.phone??'',48,false),address:txt(d.address??'',240,false),pin:mapPin(d.pin),memo:txt(d.memo??'',1000,false)};
  if(!prior)newCustomer(s,{...fields,created:t,by:actor});
  const profile=prior??s.customers.at(-1);
  Object.assign(profile,fields,{updated:t,updatedBy:actor});
  event=(prior?'Updated':'Added')+' customer #'+profile.id+' · '+profile.name;
 }else if(c.type==='service'){
  event=service(s,c,actor,t);
 }else if(c.type==='expense'||c.type==='voidExpense'){
  const e=recordExpense(s,c,actor,t);
  event=(e.voided?'Voided':c.expenseId?'Edited':'Added')+' expense #'+e.id+' · '+e.category+' · '+cash(e.amount);
  jobId=e.job;
 }else if(c.type==='catalog'){
  requireThat(!s.products.length,'The inventory is already set up.');
  s.products=catalog();event='Added sample inventory';
 }else if(c.type==='settings'){
  s.business=txt(c.business,42);s.town=txt(c.town,60,false);s.before=num(c.before,0,10080);s.after=num(c.after,0,10080);event='Updated business settings';
 }else if(c.type==='product'){
  const x=product(s,c.product),idx=s.products.findIndex(p=>p.id===x.id);
  if(!x.parts){
   const change=x.repair-(s.products[idx]?.repair??0);
   if(change)logService(s,x,change>0?'start':'finish',Math.abs(change),'Repair count adjusted in Settings',actor,t);
  }
  if(idx>=0)s.products[idx]=x;else s.products.push(x);
  event=(x.archived?'Archived ':idx>=0?'Updated ':'Added ')+x.name;
 }else if(c.type==='save'){
  const d=c.data;
  requireThat(!c.id||j&&['confirmed','draft'].includes(j.status),'This booking cannot be edited.');
  requireThat(['confirmed','draft'].includes(d.status)&&!(j?.status==='confirmed'&&d.status==='draft'),'Invalid booking status.');
  const q=calculate(s,d,j);
  requireThat(q.total===d.total,'The price changed. Review the quote.');
  requireThat(!j||paid(s,j)<=q.total,'Refund the excess payment before reducing the price.');
  if(d.status==='confirmed'){
   const issue=conflicts(s,{...q,id:j?.id},now)[0];
   if(issue)throw Error(issue.name+' • '+issue.available+' available, '+issue.requested+' needed.');
  }
  const record={...q,id:j?.id??s.jobs.length+1,catalog:structuredClone(j?.catalog??active(s)),name:txt(d.name,90),phone:txt(d.phone,48,false),address:txt(d.address,240,false),notes:txt(d.notes,1000,false),status:d.status,created:j?.created??t,by:j?.by??actor,packed:[],checked:[]};
  record.pin=mapPin(d.pin);
  record.customer=d.customer??j?.customer??newCustomer(s,record);
  requireThat(s.customers.some(x=>x.id===record.customer),'Choose a saved customer or create a new profile.');
  record.depositTarget=num(d.depositTarget??j?.depositTarget??0);
  requireThat(!j||!record.depositTarget||record.depositTarget>=depositHeld(j),'Refund the excess security deposit before reducing the target.');
  event=(j?'Updated ':'Created ')+record.status+' booking';
  if(j)Object.assign(j,record);else s.jobs.push(record);
  jobId=record.id;
 }else{
  requireThat(j,'Booking not found.');jobId=j.id;
  if(c.type==='linkCustomer'){
   requireThat(s.customers.some(x=>x.id===c.customer),'Customer not found.');
   event='Moved booking from customer #'+j.customer+' to #'+c.customer;
   j.customer=c.customer;
  }else if(c.type==='location'){
   requireThat(['draft','confirmed','out'].includes(j.status),'This booking is closed.');
   j.address=txt(c.address,240,false);j.pin=mapPin(c.pin);
   event='Updated delivery location';
  }else if(c.type==='deposit'){
   requireThat(j.status!=='draft'&&['collect','refund'].includes(c.kind),'Confirm the booking and choose a deposit action.');
   const refund=c.kind==='refund',amount=num(c.amount,1),held=depositHeld(j);
   requireThat(payMethods.includes(c.method),'Choose a payment method.');
   if(refund)requireThat(amount<=held,'Refund cannot exceed the security deposit held.');
   else{
    requireThat(['confirmed','out'].includes(j.status),'This booking is closed.');
    requireThat(held+amount<=(j.depositTarget||999999999),'Amount exceeds the remaining security deposit.');
   }
   (j.deposits??=[]).push({amount:refund?-amount:amount,method:c.method,note:txt(c.note??'',180,false),actor,at:t,
    receipt:{...snapshot(s,j,c),held:held+(refund?-amount:amount)}});
   event=(refund?'Refunded':'Collected')+' security deposit · '+cash(amount)+' · '+c.method;
  }else if(c.type==='check'){
   requireThat(['confirmed','out'].includes(j.status),'Checklist is closed.');
   const a=j.status==='confirmed'?j.packed:j.checked;
   const i=num(c.index,0,j.list.length-1);
   if(a.includes(i))a.splice(a.indexOf(i),1);else a.push(i);
   event=(a.includes(i)?'Checked ':'Unchecked ')+j.list[i];
  }else if(c.type==='send'){
   requireThat(j.status==='confirmed'&&j.packed.length===j.list.length,'Complete the packing list first.');
   const from=Math.min(now,j.from);
   requireThat(j.to>now,'Reschedule this booking before sending it out.');
   const issue=conflicts(s,{...j,from},now)[0];
   if(issue)throw Error('Not enough stock to dispatch '+issue.name+'.');
   j.handoff={note:txt(c.note??'',500,false),actor,at:t};
   j.status='out';j.from=from;j.sent=t;event='Sent out';
  }else if(c.type==='return'){
   requireThat(j.status==='out'&&j.checked.length===j.list.length,'Review the whole checklist first.');
   inspectReturn(s,j,c,actor,t);
   j.status='returned';j.to=now+j.after;j.returned=t;event='Returned';
   if(j.issues.length)event+=' · '+j.issues.map(x=>x.quantity+' × '+items(s).find(p=>p.id===x.item).name+' '+x.kind).join(', ');
  }else if(c.type==='resolve'){
   requireThat(j.status==='returned'&&j.issues?.length,'No return issues found.');
   const issue=j.issues[num(c.index,0,j.issues.length-1)];
   requireThat(issue.open>0,'This issue is already closed.');
   const quantity=num(c.quantity,1,issue.open),p=items(s).find(p=>p.id===issue.item);
   requireThat(p&&p.held>=quantity&&['restore','retire'].includes(c.outcome),'Check the stock update.');
   const retire=c.outcome==='retire',note=txt(c.note??'',300,retire);
   p.held-=quantity;issue.open-=quantity;
   if(retire){p.quantity-=quantity;issue.retired+=quantity}
   issue.updates.push({at:t,actor,quantity,outcome:c.outcome,note});
   event=(retire?'Removed from inventory':'Restored to stock')+' · '+quantity+' × '+p.name;
  }else if(c.type==='cancel'){
   requireThat(['confirmed','draft'].includes(j.status),'Cannot cancel this booking.');
   j.status='cancelled';event='Cancelled';
  }else if(c.type==='payment'){
   requireThat(j.status!=='draft','Confirm the booking first.');
   const amount=num(c.amount,1)*(c.refund?-1:1);
   requireThat(amount<0?paid(s,j)>=-amount:balance(s,j)>=amount,'Check the payment or refund amount.');
   const method=txt(c.method,40);
   const net=paid(s,j)+amount,total=j.status==='cancelled'?0:j.total;
   s.payments.push({id:s.payments.length+1,at:t,job:j.id,actor,method,amount,note:txt(c.note||'',180,false),
    receipt:{...snapshot(s,j,c),net,total,remaining:total-net}});
   event=(amount<0?'Refunded ':'Received ')+cash(Math.abs(amount))+' · '+method;
  }else throw Error('Unknown action.');
 }
 s.rev++;
 s.history.unshift({rev:s.rev,at:t,actor,event,job:jobId});
 return s;
}
export function demo(now=nowPH()){
 let s=blank();s.products=catalog();
 const mid=Math.floor(now/1440)*1440;
 const make=(name,address,start,end,lines,delivery,amount,actor,base=mid,customer)=>{
  const d={name,address:address+', Taytay',phone:'',notes:'',start:wall(base+60*start),end:wall(base+60*end),lines,before:0,after:0,delivery,discount:0,status:'confirmed'};
  d.customer=customer;d.total=calculate(s,d).total;
  s=apply(s,{type:'save',data:d},actor,base-420);
  s=apply(s,{type:'payment',id:s.jobs.length,amount,method:actor==='Dad'?'Cash':'GCash'},actor,base+480);
 };
 const set={id:'p1',quantity:1},chairs={id:'p2',quantity:20};
 make('Ana Reyes','San Juan',10,18,[set,chairs],40000,50000,'You');
 make('Marco Cruz','Dolores',8,14,[set],0,90000,'Dad');
 make('Bea Santos','Muzon',17,32,[set,chairs],90000,50000,'You');
 make('Lia Garcia','Dolores',10,17,[{id:'p3',quantity:2}],0,24000,'Dad',mid-1440);
 s.jobs[3].depositTarget=50000;
 s=apply(s,{id:4,type:'deposit',kind:'collect',amount:50000,method:'Cash'},'Dad',mid-850);
 s=apply(s,{type:'service',item:'p1',quantity:1,kind:'check',note:'Tested audio and replaced microphone batteries.'},'You',mid-900);
 const step=(minutes,type,extra={})=>{s=apply(s,{type,id:4,...extra},'Dad',mid+minutes)};
 step(-845,'check',{index:0});
 step(-840,'send',{note:'Both tables open and lock correctly.'});
 step(-421,'check',{index:0});
 step(-420,'return',{note:'One folding leg will not lock. Set the table aside.',issues:[{item:'p3',kind:'damaged',quantity:1}]});
 for(const [category,amount,method,job,note] of [
  ['Fuel',35000,'Cash',1,'Delivery fuel'],['Supplies',8500,'GCash',null,'Cable ties'],['Labor',20000,'Cash',2,'Loading and setup']
 ])s=apply(s,{type:'expense',data:{category,amount,method,job,note,date:wall(now).slice(0,10)}},job===2?'Dad':'You',now);
 // Prior months in the resettable demo only. Use the regular booking and return
 // workflow so every point on the chart reconciles to a real sample record.
 const prior=new Date(mid*60000);
 prior.setUTCDate(10);
 for(const [name,sets,cost,category] of [
  ['Ana Reyes',2,420,'Fuel'],['Mia Tan',1,720,'Repairs'],['Ben Diaz',2,300,'Labor'],
  ['Jo Cruz',1,150,'Fuel'],['Gia Santos',2,540,'Transport & tolls']
 ]){
  prior.setUTCMonth(prior.getUTCMonth()-1);
  const base=prior.getTime()/60000;
  make(name,'Muzon',10,14,[{...set,quantity:sets}],0,60000*sets,'Dad',base,name==='Ana Reyes'?1:undefined);
  const j=s.jobs.at(-1);
  const record=(type,mins,index)=>{s=apply(s,{type,id:j.id,index},'Dad',base+mins)};
  for(const i of j.list.keys())record('check',595,i);
  record('send',600);
  for(const i of j.list.keys())record('check',840,i);
  record('return',845);
  s=apply(s,{type:'expense',data:{date:wall(base).slice(0,10),amount:cost*100,method:'Cash',job:j.id,category}},'Dad',base+850);
 }
 s.history.sort((a,b)=>b.at.localeCompare(a.at)||b.rev-a.rev);
 s.payments.sort((a,b)=>a.at.localeCompare(b.at));
 return s;
}
