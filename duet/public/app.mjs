import {minute,bestRate,capacity,reservedUnits} from './rentals.mjs';
import {customerSummary,receiptData} from './model.mjs';
import {depositHeld,depositDueBack,serviceHistory,directions,mapPin} from './model.mjs';
import {active,items,wall,nowPH,cash,sum,paid,balance,calculate,apply,free,conflicts,demo,followUps,expenseCategories,payMethods,monthly,expensesOf} from './model.mjs';
const $=s=>document.querySelector(s), root=$('#app'),sheet=$('#sheet');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<svg aria-hidden="true"><use href="/icons.svg#${n}"/></svg>`;
const btn=(key,text,cls='',more='')=>`<button type="button" class="${cls}" data-action="${key}" ${more}>${text}</button>`;
const ib=(key,i,alt)=>btn(key,icon(i),'icon',`aria-label="${alt}" title="${alt}"`);
const cta=(key,text,i='arrow-right',more='')=>btn(key,text+icon(i),'primary',more);
const line=(a,b,cls='')=>`<div class="between ${cls}"><span>${a}</span><strong>${b}</strong></div>`;
const field=(name,label,value='',type='text',attrs='')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const number=(n,l,v,extra='')=>field(n,l,v,'number','min="0" required '+extra);
const money=(n,l,v=0)=>number(n,l,v/100,'step=".01" inputmode="decimal"');
const choices=(name,label,values,current)=>`<label>${label}<select name="${name}">${values.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(current)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const empty=(text,extra='')=>`<div class="empty">${icon('calendar-range')}<p>${text}</p>${extra}</div>`;
const form=(id,body,label)=>`<form id="${id}">${body}<div class="error" role="alert"></div><button type="submit" class="primary">${label}${icon('check')}</button></form>`;
const cents=n=>Math.round(Number(n)*100);
const today=()=>wall(nowPH()).slice(0,10);
const midnight=d=>minute(d+'T00:00');
const offset=(d,n)=>wall(midnight(d)+n*1440).slice(0,10);
const date=(d,options={month:'short',day:'numeric'})=>new Date(d.slice(0,10)+'T00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',...options});
const time=v=>{const [h,m]=v.slice(11).split(':');return (+h%12||12)+(m==='00'?'':':'+m)+(+h>=12?' PM':' AM')};
const when=v=>date(v)+' · '+time(v);
const duration=n=>(Math.floor(n/60)?Math.floor(n/60)+'h ':'')+(n%60?n%60+'m':'');
const dayName=d=>date(d,{weekday:'long',month:'long',day:'numeric'});
const initials=n=>n.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const range=j=>time(j.start)+' – '+(j.start.slice(0,10)===j.end.slice(0,10)?'':date(j.end)+' ')+time(j.end);
const labels={draft:'Draft',confirmed:'Confirmed',out:'Out on rent',returned:'Returned',cancelled:'Cancelled'};
const badge=status=>`<span class="tag ${status}">${labels[status]}</span>`;
const itemIcon=p=>p.parts?'package':/chair/i.test(p.name)?'armchair':/table/i.test(p.name)?'table':/karaoke|mic|speaker/i.test(p.name)?'mic-vocal':'box';
let s,account,preview=false,live,connected=false,ready=false,local=false,busy=false,toastTimer;
let page='stock',day=today(),start=day+'T18:00',end=offset(day,1)+'T08:00',itemId,mode='day',filter='all',query='',month=day.slice(0,7),report='history';
let draft,editing,quoteRev,dialogRev,shownJob,modal,editProduct,stale=false;
let expenseFilter='';
const job=id=>s.jobs.find(j=>j.id===+id);
const product=id=>s.products.find(p=>p.id===id);
const list=()=>items(s).filter(p=>!p.archived);
const packName=j=>j.lines.map(l=>l.quantity+' × '+l.product.name).join(', ');
const flash=msg=>{const el=$('#toast');el.textContent=msg;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200)};
function open(title,body,kind='other'){
 clearPaper();
 modal=kind;dialogRev=s?.rev;stale=false;
 sheet.innerHTML=`<header class="between"><h2>${title}</h2>${ib('close','x','Close')}</header><div class="inside">${body}</div>`;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
function close(){clearPaper();sheet.close();modal=null;shownJob=null;stale=false}
function error(e){
 const area=sheet.open?sheet:root, target=area.querySelector('.error');
 if(target){target.textContent=e.message;target.scrollIntoView({block:'nearest'})}else flash(e.message);
}
async function api(path,body){
 const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 const val=await r.json();
 if(!r.ok){if(r.status===401&&account)location.reload();throw Error(val.error)}
 return val;
}
function updateStatus(){
 for(const el of document.querySelectorAll('.sync'))el.textContent=preview?'Demo':connected?'Live':'Reconnecting';
 document.body.classList.toggle('offline',!connected&&!preview);
}
async function sync(){
 const data=await api('state');
 if(!data.account||data.account!==account)return location.reload();
 if(data.state.rev<=s.rev)return;
 s=data.state;
 if(page==='quote'&&draft&&$('#quoteForm')){$('#changed')?.removeAttribute('hidden');reprice()}
 else if(page==='settings'&&$('#business')?.dataset.dirty){
  $('#business .error').textContent='Another admin saved changes. Reopen Settings before editing business preferences.';
  $('#business button[type=submit]').disabled=true;
 }
 else render();
 if(sheet.open){
  if(modal==='job'){const top=sheet.scrollTop;detail(shownJob);sheet.scrollTop=top}
  else if(modal==='profile'){const top=sheet.scrollTop;showProfile(profileId,false);sheet.scrollTop=top}
  else if(modal==='maintenance'){const top=sheet.scrollTop;maintenance(serviceItem);sheet.scrollTop=top}
  else if(modal==='agreement'||modal==='receipt'){detail(shownJob);sheet.querySelector('.inside').insertAdjacentHTML('afterbegin','<p class="warning">Updated booking data. Review the current details before printing.</p>')}
  else if(modal==='calendar')monthView(sheet.dataset.month);
  else{stale=true;sheet.querySelector('.inside').insertAdjacentHTML('afterbegin','<p class="warning">Another update arrived. Reopen this form to review the latest data.</p>')}
 }
}
async function boot(){
 const data=await api('state');ready=data.ready;local=data.fromPC;account=data.account;
 if(!account){
  if(ready||!local)return login();
  preview=true;s=demo();render();return;
 }
 s=data.state;render();
 live=new EventSource('/api/live');
 live.onopen=()=>{connected=true;updateStatus()};
 live.onerror=()=>{connected=false;updateStatus();sync().catch(()=>{})};
 live.onmessage=e=>{if(+e.data>s.rev&&!busy)sync().catch(error)};
}
async function change(command,revision=sheet.open?dialogRev:s.rev){
 if(busy)throw Error('Saving…');
 if((sheet.open&&stale)||revision!==s.rev)throw Error('The data changed. Reopen this view and check your entries.');
 busy=true;
 try{
  if(preview)s=apply(s,command,'You');
  else s=(await api('change',{command,rev:revision})).state;
  dialogRev=s.rev;
 }finally{busy=false;if(!preview)setTimeout(()=>sync().catch(()=>{}),150)}
}
const brand=()=>`<div class="brand"><img src="/mark.svg" alt="">${esc(s?.business||'Duet')}</div>`;
function login(){
 root.innerHTML=`<main id="main" class="login"><div class="panel stack">${brand()}<h1>${ready?'Welcome back':'Set up Duet'}</h1>${ready?form('login',choices('name','Account',[['Owner','Owner'],['Dad','Dad']],'Owner')+field('password','Password','','password','required autocomplete="current-password"'),'Sign in'):'<p>Create the two admin accounts on the host computer first.</p>'}${btn('demo','Explore sample bookings','secondary')}</div></main>`;
}
function setup(){
 open('Create admin accounts',form('setup',`<p>Start with an empty calendar. Demo reservations and payments won’t be copied.</p>${['Owner','Dad'].map(n=>field(n.toLowerCase(),n+' password','','password','minlength="10" maxlength="128" required autocomplete="new-password"')).join('')}<small>Use different passwords with at least 10 characters each.</small><label class="inline"><input type="checkbox" name="samples">Start with editable sample items and rates</label>`,'Create accounts'));
}
const links=[
 ['Rentals',[['stock','calendar-range','Availability'],['dispatch','truck','Dispatch'],['quote','calculator','Quote']]],
 ['Records',[['customers','users','Customers'],['rentals','history','Rental history'],['receipts','receipt','Receipts']]],
 ['Business',[['money','wallet','Money'],['settings','settings-2','Settings']]]
];
const navLink=([key,glyph,label])=>btn('go:'+key,icon(glyph)+label,page===key?'current':'',page===key?'aria-current="page"':'');
function modules(){
 return `<div class="module-list" role="navigation" aria-label="Modules">${links.map(([label,group])=>
  `<div role="group" aria-label="${label}"><div class="module-label" aria-hidden="true">${label}</div>${group.map(navLink).join('')}</div>`
 ).join('')}</div>`;
}
function nav(){
 return `<nav aria-label="Quick access">${[...links[0][1],...links[2][1]].map(navLink).join('')}</nav>${modules()}`;
}
const drawer=document.createElement('dialog');
drawer.id='moduleDrawer';
drawer.setAttribute('aria-label','Navigation menu');
function openMenu(){
 drawer.innerHTML=`<header class="between">${brand()}${ib('closeMenu','x','Close menu')}</header>${modules()}`;
 document.body.append(drawer);
 $('#openMenu').setAttribute('aria-expanded','true');
 drawer.showModal();
 drawer.scrollTop=0;
}
function closeMenu(){
 if(!drawer.open)return;
 drawer.close();
 drawer.remove();
 $('#openMenu')?.setAttribute('aria-expanded','false');
}
drawer.addEventListener('cancel',e=>{e.preventDefault();closeMenu()});
drawer.addEventListener('click',e=>{if(e.target===drawer&&e.clientX>=drawer.getBoundingClientRect().right)closeMenu()});
matchMedia('(min-width:850px)').addEventListener('change',e=>{if(e.matches)closeMenu()});
const status=()=>`<span class="sync"></span>`;
function render(){
 const pages={stock:stockPage,dispatch:dispatchPage,quote:quotePage,money:moneyPage,settings:settingsPage,customers:customersPage,rentals:recordsPage,receipts:recordsPage};
 root.innerHTML=`<div class="shell"><aside>${brand()}${nav()}<div class="profile">${status()}<strong>${preview?'Sample data':account}</strong>${preview?btn('setup',ready?'Sign in':'Set up accounts','secondary'):btn('logout',icon('log-out')+'Sign out','subtle')}</div></aside>
 <main id="main"><div class="mobile between"><div class="mobile-brand">${btn('menu',icon('menu'),'icon','id="openMenu" aria-label="Open menu" aria-haspopup="dialog" aria-expanded="'+drawer.open+'"')}${brand()}</div><div class="row">${status()}${preview?btn('setup',ready?'Sign in':'Set up','text'):btn('go:settings',account,'text')}</div></div>
 ${pages[page]()}</main></div>`;
 updateStatus();
 if(page==='quote'&&$('#quoteForm'))reprice();
}
function go(p){
 if(drawer.open){closeMenu();if(page===p)return}
 if(sheet.open)close();
 if(page!=='quote'&&p==='quote'&&!draft)begin();
 page=p;render();window.scrollTo(0,0);
}
function dayPick(d){
 const delta=midnight(d)-midnight(day);
 start=wall(minute(start)+delta);end=wall(minute(end)+delta);day=d;
}
function monthView(d){
 sheet.dataset.month=d;
 const first=d.slice(0,7)+'-01',last=offset(first,32).slice(0,7)+'-01';
 const shift=(new Date(first+'T00:00Z').getUTCDay()+6)%7;
 const cells=Array.from({length:(midnight(last)-midnight(first))/1440},(_,i)=>{
  const val=offset(first,i),lo=midnight(val);
  const n=s.jobs.filter(j=>!['cancelled','draft'].includes(j.status)&&j.from<lo+1440&&j.to>lo).length;
  return btn('pick:'+val,(i+1)+`<small>${n||''}</small>`,val===day?'selected':val===today()?'today':'',`aria-label="${dayName(val)}, ${n} bookings"`);
 }).join('');
 open('Calendar',`<div class="stack"><div class="between">${ib('month:'+offset(first,-1),'chevron-left','Previous month')}<h2>${date(first,{month:'long',year:'numeric'})}</h2>${ib('month:'+last,'chevron-right','Next month')}</div>
 <div class="monthgrid">${['M','T','W','T','F','S','S'].map(l=>'<span>'+l+'</span>').join('')}${'<i></i>'.repeat(shift)}${cells}</div>
 <small>Numbers under dates count bookings, including multi-day rentals.</small>
 ${btn('pick:'+today(),'Go to today','secondary')}</div>`,'calendar');
}
function dates(){
 const weekday=new Date(day+'T00:00Z').getUTCDay(),first=offset(day,-((weekday+6)%7));
 return `<div class="between month">${btn('month:'+day,date(day,{month:'long',year:'numeric'})+icon('chevron-down'),'dateLabel')}
 <div class="row">${ib('week:-7','chevron-left','Previous week')}${btn('date:'+today(),'Today','text')}${ib('week:7','chevron-right','Next week')}</div></div>
 <div class="week">${Array.from({length:7},(_,i)=>{
  const d=offset(first,i),lo=midnight(d);
  const has=s.jobs.some(j=>!['draft','cancelled'].includes(j.status)&&j.from<lo+1440&&j.to>lo);
  return btn('date:'+d,`<span>${date(d,{weekday:'short'})}</span><strong>${+d.slice(-2)}</strong><i class="${has?'dot':''}"></i>`,d===day?'selected':'',`aria-label="${dayName(d)}" aria-pressed="${d===day}"`)
 }).join('')}</div>`;
}
function events(){
 const t=nowPH();
 return s.jobs.flatMap(j=>['confirmed','out'].includes(j.status)?[
  ...(j.status==='confirmed'?[{j,at:j.start,type:'Delivery',late:minute(j.start)<t}]:[]),
  {j,at:j.end,type:'Pickup',late:j.status==='out'&&minute(j.end)<t}]:[])
  .filter(e=>e.at.startsWith(day)||(day===today()&&e.late)).sort((a,b)=>a.at.localeCompare(b.at));
}
const dueLabel=j=>balance(s,j)>0?cash(balance(s,j))+' due':balance(s,j)<0?'Refund '+cash(-balance(s,j)):'Paid';
function stop(e){
 const {j,at,type,late}=e;
 return btn('job:'+j.id,`<span class="hour">${time(at)}${!at.startsWith(day)?'<small>'+date(at)+'</small>':''}</span><span class="grow"><strong>${esc(j.name)}</strong><small>${type} · ${esc(j.address||'No address')}</small></span>${late?'<span class="late">Late</span>':icon('chevron-right')}`,'stop');
}
function stops(count=20){
 const rows=events();
 return `<section class="panel stack"><div class="between"><h2>${day===today()?'Today’s stops':date(day)+' stops'}</h2>${btn('stops','Dispatch'+icon('arrow-up-right'),'text')}</div><div>${rows.slice(0,count).map(stop).join('')||empty('No deliveries or pickups scheduled.')}</div></section>`;
}
function timeline(p){
 const t=nowPH(),lo=midnight(day)+480,hi=lo+960;
 const jobs=s.jobs.filter(j=>reservedUnits(j,p.id)&&['out','confirmed','returned'].includes(j.status)).map(j=>({j,l:Math.max(j.from,lo),r:Math.min(hi,j.status==='out'&&j.to<=t?Infinity:j.to)})).filter(a=>a.l<a.r).sort((a,b)=>a.l-b.l);
 const usable=capacity(p);
 if(!usable)return '<div class="warning">No usable units. Check holds and repairs.</div>';
 const lanes=Array.from({length:Math.min(6,usable)},()=>[]);
 const pos=(l,r)=>`left:${(l-lo)/9.6}%;width:${(r-l)/9.6}%`;
 const a=Math.max(lo,minute(start)),z=Math.min(hi,minute(end));
 const region=z>a?`<i class="selectedTime" style="${pos(a,z)}"></i>`:'';
 let overflow=false;
 if(usable<=6){
  for(const {j,l,r} of jobs){
   let need=reservedUnits(j,p.id);
   for(const lane of lanes)if(need&&(!lane.length||lane.at(-1).r<=l)){lane.push({j,l,r});need--}
   if(need)overflow=true;
  }
 }
 const scale=`<div class="scale"><span>8 am</span><span>Noon</span><span>4 pm</span><span>8 pm</span><span>12 am</span></div>`;
 let rows='';
 if(usable>6){
  rows=`<span>In use</span><div class="counts">${Array.from({length:8},(_,i)=>{
   const n=usable-free(s,p.id,lo+i*120,lo+i*120+120);
   return `<span style="--used:${100*n/usable}%">${n}</span>`
  }).join('')}</div>`;
 }else rows=lanes.map((lane,i)=>`<span>Unit 0${i+1}</span><div class="lane">${region}${lane.map(({l,r,j})=>btn('job:'+j.id,r-l>=140?esc(j.name.split(' ')[0]):'','bar',`style="${pos(l,r)}" aria-label="${esc(j.name)} · ${esc(range(j))}"`)).join('')}</div>`).join('');
 return `<div class="graph"><span></span>${scale}${rows}</div>${overflow?'<div class="warning">Stock conflict. Check Dispatch.</div>':''}<div class="legend">${usable>6?'Peak rented quantity per 2 hours':'<span>Booked</span><span>Free</span><span>Selected time</span>'}</div>`;
}
function stockPage(){
 const opts=list(),p=opts.find(p=>p.id===itemId)||opts[0];itemId=p?.id;
 const head=`<div class="heading"><h1>Availability</h1>${btn('bookings',icon('clipboard-list')+'Bookings','secondary')}</div>`;
 if(!p)return head+empty('Add your equipment and prices to check availability.',cta('go:settings','Set up inventory'));
 const from=minute(start),to=minute(end),available=free(s,p.id,from,to);
 return head+`<div class="layout"><div class="panel stack mainpanel">${dates()}
 <div class="slot">${btn('period',icon('clock-3')+`<span>${range({start,end})}</span>`+icon('chevron-down'),'slotButton')}</div>
 <div class="between"><label class="itemLabel">${esc(p.name)}${icon('chevron-down')}<select aria-label="Equipment" id="item">${opts.map(q=>`<option value="${q.id}" ${q===p?'selected':''}>${esc(q.name)}</option>`).join('')}</select></label><small>${duration(to-from)}selected</small></div>
 ${timeline(p)}
 ${p.held?btn('holds',icon('circle-alert')+p.held+' on hold · Review in Dispatch'+icon('chevron-right'),'text'):''}
 <div class="result">${icon(available?'circle-check':'circle-alert')}<div><h2>${available} of ${p.quantity} free</h2><small>${esc(p.name)} · ${date(day)} to ${when(end)}${p.repair?' · '+p.repair+' under repair':''}</small></div></div>
 ${cta('new:'+p.id,'Quote this time')}</div>
 <div class="stack side"><section class="panel stack"><div class="between"><h2>All equipment</h2>${ib('go:settings','sliders-horizontal','Manage equipment')}</div>
 <div>${opts.map(q=>btn('focus:'+q.id,icon(itemIcon(q))+`<span class="grow">${esc(q.name)}</span><strong>${free(s,q.id,from,to)} / ${q.quantity}</strong>`,'stockrow '+(q===p?'active':''))).join('')}</div></section>${stops(4)}</div></div>`;
}
function period(){
 open('Rental time',form('period',`<p>${dayName(day)}</p><div class="segments">${['Morning','Afternoon','Evening','Overnight'].map((n,i)=>btn('preset:'+i,n)).join('')}</div>${field('start','Start',start,'datetime-local','required')}${field('end','End',end,'datetime-local','required')}<small>Philippine time · Availability includes all dates in the rental.</small>`,'Check stock'));
}

const segments=(options,v,a)=>`<div class="segments">${options.map(([key,label])=>btn(a+':'+key,label,key===v?'selected':'')).join('')}</div>`;
let customerQuery='',profileId,historyFilter='all';
const profileFor=id=>s.customers.find(c=>c.id===+id);
const profileAddress=c=>[c.phone,c.address].filter(Boolean).join(' · ');
function customerRows(search,action){
 const term=search.trim().toLowerCase(),digits=term.replace(/\D/g,'');
 const matches=s.customers.filter(c=>[c.name,c.address,c.phone,'#'+c.id].join(' ').toLowerCase().includes(term)||
  digits.length>=3&&c.phone.replace(/\D/g,'').includes(digits)).sort((a,b)=>a.name.localeCompare(b.name)||a.id-b.id);
 const counts=new Map();
 for(const j of s.jobs)counts.set(j.customer,(counts.get(j.customer)||0)+1);
 return matches.map(c=>{
  const count=counts.get(c.id)||0;
  return btn(action+':'+c.id,`<span class="avatar">${esc(initials(c.name))}</span><span class="grow"><strong>${esc(c.name)}</strong>
   <small>#${c.id} · ${esc(profileAddress(c)||'No contact details')}</small></span>
   ${action==='profile'?`<span class="right">${count}<small>${count===1?'booking':'bookings'}</small></span>`:icon('chevron-right')}`,'jobrow customer-row');
 }).join('')||empty(s.customers.length?'No matching customers.':'New customers will appear here when you save a booking.');
}
function customerSearch(action,value=''){
 return `<label>Find a customer<input type="search" autocomplete="off" placeholder="Name, phone, address or ID" id="customerSearch" data-choose="${action}" value="${esc(value)}"></label>
  <div id="customerRows">${customerRows(value,action)}</div>`;
}
function customersPage(){
 return `<div class="heading"><h1>Customers</h1>${btn('editProfile',icon('plus')+'Customer','secondary')}</div>
  <div class="panel stack dispatch">${customerSearch('profile',customerQuery)}${btn('bookings',icon('arrow-left')+'All bookings','text')}</div>`;
}
function customerForm(c){
 open(c?'Edit profile':'New customer',form('profileForm',`
  <input type="hidden" name="customer" value="${c?.id??''}">
  ${field('name','Customer name',c?.name,'text','required maxlength="90"')}
  ${field('phone','Phone',c?.phone,'tel','maxlength="48"')}
  ${field('address','Default delivery address',c?.address,'text','maxlength="240"')}
  ${pinField(c?.pin)}
  <label>Private notes<textarea name="memo" maxlength="1000" rows="3">${esc(c?.memo)}</textarea></label>
  <small>Changes apply to future bookings. Private notes stay off printed copies.</small>`,'Save profile')+
  (c?btn('profile:'+c.id,icon('arrow-left')+'Back to profile','text'):''));
}
function rentalsFor(jobs){
 const filtered=jobs.filter(j=>historyFilter==='all'||j.status===historyFilter);
 return filtered.map(j=>btn('job:'+j.id,`<div class="grow"><strong>#${j.id} · ${date(j.start,{month:'short',day:'numeric',year:'numeric'})}</strong>
  <small>${esc(packName(j))}</small><small>${esc(j.address)}</small>
  <small>${j.status==='cancelled'?'Original total':'Total'} ${cash(j.total)}${j.status==='draft'?'':' · Paid '+cash(paid(s,j))}</small></div>
  <div class="right">${badge(j.status)}${j.status==='draft'?'':`<small>${dueLabel(j)}</small>`}</div>`,'jobrow')).join('')||empty('No bookings in this view.');
}
function showProfile(id,reset=true){
 profileId=+id;shownJob=null;
 if(reset)historyFilter='all';
 const c=profileFor(id),summary=customerSummary(s,c.id);
 open('Customer #'+c.id,`<div class="stack">
  <div class="between"><h2>${esc(c.name)}</h2>${btn('editProfile:'+id,icon('pencil')+'Edit','text')}</div>
  <div class="notes">${esc([c.phone,c.address,c.pin].filter(Boolean).join('\n'))}</div>
  ${c.memo?`<div><small>Private notes</small><p class="notes">${esc(c.memo)}</p></div>`:''}
  <div class="soft compact">${line('Completed rentals',summary.completed)}${line('Net rent paid',cash(summary.paid))}${line('Outstanding rent',cash(summary.due))}
   ${summary.refund?line('Refunds due',cash(summary.refund)):''}${summary.held?line('Deposits held',cash(summary.held)):''}</div>
  ${cta('quoteFor:'+c.id,'New booking','calendar-plus')}
  <section class="compact"><h3>Rental history</h3>
   ${choices('rentalFilter','Status',Object.entries({all:'All statuses',...labels}),historyFilter)}
   <div id="customerHistory">${rentalsFor(summary.jobs)}</div></section>
  ${btn('customers',icon('users')+'All customers','text')}</div>`,'profile');
}
function selectCustomer(id){
 const c=profileFor(id);
 close();
 const f=$('#quoteForm').elements;
 f.customer.value=String(c.id);
  if(!editing)$('#quoteForm [data-action=clearProfile]').hidden=false;
 for(const key of ['name','address','pin','phone'])f[key].value=c[key]??'';
 $('#customerHint').textContent='Using profile #'+c.id+'. Changes here apply to this booking only.';
 reprice();
}
const defaultFilters=()=>({term:'',period:'all',kind:'all'});
const recordFilters={rentals:defaultFilters(),receipts:defaultFilters()};
const receiptKinds={payment:'Rental payment',refund:'Rental refund',deposit:'Security deposit',returnedDeposit:'Deposit refund'};
function allRecords(){
 if(page==='rentals'){
  const totals=new Map();
  for(const payment of s.payments)totals.set(payment.job,(totals.get(payment.job)||0)+payment.amount);
  return s.jobs.map(j=>({j,at:j.start,kind:j.status,description:packName(j),net:totals.get(j.id)||0}));
 }
 const jobs=new Map(s.jobs.map(j=>[j.id,j]));
 function transaction(j,e,id,deposit){
  const kind=deposit?(e.amount<0?'returnedDeposit':'deposit'):(e.amount<0?'refund':'payment');
  return {j,id,kind,at:e.at,name:e.receipt?.name??j.name,amount:Math.abs(e.amount),method:e.method,reference:e.receipt?.reference||''};
 }
 return s.payments.map(e=>transaction(jobs.get(e.job),e,'P'+e.id,false)).concat(
  s.jobs.flatMap(j=>(j.deposits??[]).map((e,i)=>transaction(j,e,'D'+j.id+'-'+(i+1),true)))
 );
}
function rentalRow({j,description,net}){
 const remaining=(j.status==='cancelled'?0:j.total)-net;
 const payment=j.status==='draft'?'Estimate':remaining>0?cash(remaining)+' due':remaining<0?'Refund '+cash(-remaining):'Paid';
 return btn('job:'+j.id,`<span class="grow"><strong>${esc(j.name)}</strong>
  <small>#${j.id} · ${when(j.start)}</small><small>${esc(description)}</small></span>
  <span class="record-value">${badge(j.status)}<strong>${cash(j.total)}</strong><small>${payment}</small></span>`,'jobrow record-row');
}
function transactionRow(r){
 return btn('receipt:'+r.id,`<span class="grow"><strong>${esc(r.name)}</strong>
  <small>${receiptKinds[r.kind]} · ${esc(r.method)}</small>
  <small>#${r.id} · Booking #${r.j.id} · ${when(r.at)}</small></span>
  <span class="record-value"><strong>${cash(r.amount)}</strong><small class="print-label">${icon('printer')}Print</small></span>`,
  'jobrow record-row',`aria-label="Print ${receiptKinds[r.kind].toLowerCase()} receipt ${r.id} for ${esc(r.name)}, ${cash(r.amount)}"`);
}
function recordResults(data){
 const filters=recordFilters[page],term=filters.term.trim().toLowerCase();
 const rows=data.filter(r=>{
  if(filters.kind!=='all'&&r.kind!==filters.kind)return false;
  if(filters.period!=='all'&&!r.at.startsWith(filters.period))return false;
  const j=r.j;
  return !term||[r.name??j.name,'#'+j.id,r.id&&'#'+r.id,r.reference,r.method,r.description,j.address,j.phone]
   .filter(Boolean).join(' ').toLowerCase().includes(term);
 }).sort((a,b)=>b.at.localeCompare(a.at)||b.j.id-a.j.id);
 const filtered=term||filters.kind!=='all'||filters.period!=='all';
 const receipts=page==='receipts';
 const label=receipts?'receipt':'booking';
 const header=`<div class="between record-count"><small role="status">${rows.length} ${label}${rows.length===1?'':'s'}</small>
  ${filtered?btn('resetRecords','Clear filters','text'):''}</div>`;
 if(!rows.length)return header+empty(filtered?'No matching '+label+'s.':receipts?'Record a payment or deposit to see its receipt here.':'Your bookings will appear here.');
 const groups=new Map();
 for(const r of rows){
  const key=r.at.slice(0,7);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(r);
 }
 return header+[...groups].map(([key,group])=>`<section class="record-group"><h2>${monthName(key)}</h2>${group.map(receipts?transactionRow:rentalRow).join('')}</section>`).join('');
}
function updateRecords(){
 $('#recordResults').innerHTML=recordResults(allRecords());
}
function recordsPage(){
 const receipts=page==='receipts',filters=recordFilters[page],data=allRecords();
 const months=[...new Set(data.map(r=>r.at.slice(0,7)))].sort().reverse();
 if(!months.includes(filters.period))filters.period='all';
 const kinds=receipts?receiptKinds:labels;
 return `<div class="heading"><h1>${receipts?'Receipts':'Rental history'}</h1>
  ${receipts?btn('bookings','Bookings'+icon('arrow-up-right'),'secondary'):btn('customers',icon('users')+'Customers','secondary')}</div>
  <div class="panel records-page"><div class="record-filters">
   <label class="record-search">${receipts?'Find a receipt':'Find a rental'}<span>${icon('search')}<input id="recordSearch" type="search" autocomplete="off" placeholder="${receipts?'Name, ID or reference':'Name, booking or item'}" value="${esc(filters.term)}"></span></label>
   ${choices('period',receipts?'Transaction month':'Rental start month',[['all','All months'],...months.map(m=>[m,monthName(m)])],filters.period)}
   ${choices('kind',receipts?'Transaction type':'Booking status',[['all',receipts?'All types':'All statuses'],...Object.entries(kinds)],filters.kind)}
  </div><div id="recordResults">${recordResults(data)}</div></div>`;
}
function bookings(){
 const matches=s.jobs.filter(j=>(filter==='all'||filter===j.status)&&[j.name,j.address,j.phone,'#'+j.id].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.start.localeCompare(a.start));
 return matches.map(j=>btn('job:'+j.id,`<div class="grow"><strong>#${j.id} · ${esc(j.name)}</strong><small>${when(j.start)} · ${esc(packName(j))}</small></div><div class="right">${badge(j.status)}<small>${dueLabel(j)}</small></div>`,'jobrow')).join('')||empty('No matching bookings.');
}
function ticket(e){
 const {j,type,at,late}=e,packing=j.status==='confirmed';
 return `<article class="ticket"><button class="ticketbody" data-action="job:${j.id}"><div class="between"><b>${icon('truck')} ${late?'OVERDUE · ':''}${type.toUpperCase()}</b><b>#${String(j.id).padStart(3,'0')}</b></div>
 <div class="between"><div class="bigtime">${time(at)}<small>${at.startsWith(day)?'':date(at)}</small></div>${icon('arrow-up-right')}</div>
 <h2>${esc(j.name)}</h2><div>${esc(j.address||'No address')}</div><div>${esc(packName(j))}</div></button>
 <div class="stub">${btn('job:'+j.id,icon('list-checks')+(packing?j.packed:j.checked).length+'/'+j.list.length+(packing?' packed':' reviewed'))}${btn('job:'+j.id,dueLabel(j)+icon('chevron-right'))}</div></article>`;
}
const issueTitle=(x,n=x.open)=>esc(product(x.item).name)+' · '+n+' '+x.kind;
function followUpPage({urgent,equipment,money}){
 const group=(label,rows)=>rows.length?`<section class="tasks"><h2>${label} <span>${rows.length}</span></h2>${rows.join('')}</section>`:'';
 const row=(j,i,title,sub)=>btn('job:'+j.id,icon(i)+`<span class="grow"><strong>${title}</strong><small>#${j.id} · ${esc(j.name)} · ${sub}</small></span>`+icon('chevron-right'),'jobrow');
 return group('Delivery and pickup',urgent.map(({j,at,late,shortages})=>{
  const message=[late?(j.status==='out'?'Pickup overdue':'Delivery overdue'):'',...shortages.map(x=>esc(x.name)+' · short by '+x.short)].filter(Boolean).join(' · ');
  return row(j,'clock-3',message,when(at));
 }))+group('Equipment on hold',equipment.map(({j,issue,at})=>row(j,'package',issueTitle(issue),date(at))))+
 group('Payments and refunds',money.map(({j,at,deposit})=>row(j,'banknote',deposit?'Review deposit · '+cash(deposit):dueLabel(j),date(at))))||
 empty('You’re up to date. No follow-ups right now.');
}
function dispatchPage(){
 const rows=events(),first=rows[0];
 const tasks=followUps(s),count=sum(Object.values(tasks),a=>a.length);
 const risks=tasks.urgent.filter(e=>e.shortages.length).map(e=>e.j);
 const tabs=segments([['day','Daily stops'],['all','All bookings'],['follow','Follow-ups'+(count?' <span class="task-count">'+count+'</span>':'')]],mode,'mode');
 return `<div class="heading dispatch-top"><h1>Dispatch</h1><div class="row">${btn('customers','Customers','text')}${btn('new:',icon('plus')+'Booking','secondary')}</div></div>
 <div class="panel stack dispatch">${tabs}
 ${mode==='follow'?followUpPage(tasks):`
 ${risks.length?`<div class="warning">Stock conflict${risks.map(j=>btn('job:'+j.id,'#'+j.id+' '+esc(j.name),'text')).join('')}</div>`:''}
 ${mode==='day'?dates()+`<h2>${dayName(day)}</h2>`+(first?ticket(first)+'<div>'+rows.slice(1).map(stop).join('')+'</div>':empty('No stops scheduled for this day.')):`<div class="filters"><input type="search" placeholder="Name, phone or number" aria-label="Search bookings" id="find" value="${esc(query)}"><select id="status" aria-label="Booking status">${Object.entries({all:'All statuses',...labels}).map(([v,t])=>`<option value="${v}" ${v===filter?'selected':''}>${t}</option>`).join('')}</select></div><div id="matches">${bookings()}</div>`}`}</div>`;
}
const bill=j=>`<div class="bill">${j.lines.map(l=>line(esc(l.product.name)+' × '+l.quantity+`<small>${l.periods} × ${cash(l.rate.price)} per unit</small>`,cash(l.subtotal))).join('')}
 ${j.savings?line('Bundle savings included',cash(j.savings),'saving'):''}${j.delivery?line('Delivery',cash(j.delivery)):''}${j.discount?line('Discount','−'+cash(j.discount)):''}${line('Total',cash(j.total),'total')}</div>`;
const pinField=pin=>field('pin','Map pin (optional)',pin,'text','maxlength="60" placeholder="Latitude, longitude" autocomplete="off"');
function locationBlock(j){
 const url=directions(j),editable=['confirmed','draft','out'].includes(j.status);
 return `<div class="location-block"><div class="notes">${esc([j.phone,j.address,j.pin&&'Pin · '+j.pin,j.notes].filter(Boolean).join('\n'))}</div>
 <div class="row wrap">${url?`<a class="map-link" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="${esc(url)}">Google Maps${icon('arrow-up-right')}</a>`:''}
 ${editable?btn('location',url?'Edit location':'Add location','text'):''}</div></div>`;
}
function locationForm(j){
 open('Delivery location',form('location',`<h3>#${j.id} · ${esc(j.name)}</h3>
  ${field('address','Delivery address',j.address,'text','maxlength="240"')}${pinField(j.pin)}
  <small>Google Maps uses the pin first. Changing the address clears the old pin. Update the client’s copy if you change the agreed location.</small>`,'Save location')+backToJob(j));
}
const depositText=j=>depositDueBack(j)?'Review refund · '+cash(depositHeld(j)):cash(depositHeld(j))+' held';
function depositBlock(j){
 const held=depositHeld(j),target=j.depositTarget||0,active=['confirmed','out'].includes(j.status);
 if(!active&&!j.deposits?.length)return '';
 const collect=active&&(!target||target>held);
 return `<section class="security compact"><div class="between"><h3>Security deposit</h3><strong>${cash(held)} held</strong></div>
  ${target&&active?line('Agreed deposit',cash(target)):''}
  <small>${depositDueBack(j)?'Review the deposit and record any refund.':'Refundable and separate from rent. Excluded from cash profit.'}</small>
  <div class="row wrap">${collect?btn('deposit:collect','Collect deposit','secondary'):''}${held?btn('deposit:refund','Refund deposit','secondary'):''}</div>
  ${j.deposits?.length?`<details><summary>Deposit history (${j.deposits.length})</summary><div class="compact">${j.deposits.slice().reverse().map(d=>`<div>${line(d.amount>0?'Collected':'Refunded',cash(Math.abs(d.amount)))}<small>${esc(d.method)} · ${esc(d.actor)} · ${stamp(d.at)}</small><p class="notes">${esc(d.note)}</p></div>`).join('')}</div></details>`:''}</section>`;
}
function depositForm(j,kind){
 const refund=kind==='refund',held=depositHeld(j),max=refund?held:j.depositTarget?j.depositTarget-held:0;
 open(refund?'Refund deposit':'Collect deposit',form('deposit',`
  <input type="hidden" name="kind" value="${kind}">
  <div><h3>#${j.id} · ${esc(j.name)}</h3><small>${cash(held)} held${j.depositTarget?' · '+cash(j.depositTarget)+' agreed':''}</small></div>
  ${field('amount','Amount (₱)',max?max/100:'','number',`required min=".01" step=".01" max="${(max||999999999)/100}" inputmode="decimal"`)}
  ${choices('method','Method',optionsFor(payMethods))}
   ${paymentFields()}
  <small>Record only money already ${refund?'returned to':'received from'} the renter. This does not transfer funds or change rent.</small>`,refund?'Record deposit refund':'Record deposit received')+backToJob(j));
}
function depositList(){
 const jobs=s.jobs.filter(j=>depositHeld(j)>0).sort((a,b)=>Number(depositDueBack(b))-Number(depositDueBack(a))||a.start.localeCompare(b.start));
 return `<section class="compact"><div class="between"><h3>Security deposits</h3><strong>${cash(sum(jobs,depositHeld))} held</strong></div>
 <small>All dates. Separate from rental payments and refunds.</small>
 <div>${jobs.map(j=>btn('job:'+j.id,`<span class="grow">${esc(j.name)}<small>#${j.id} · ${labels[j.status]}</small></span><strong>${depositText(j)}</strong>`,'jobrow deposit-row')).join('')||hint('No deposits held.')}</div>
 ${s.jobs.some(j=>j.deposits?.length)?btn('depositCSV',icon('download')+'Export all deposit activity','secondary'):''}</section>`;
}
function detail(id){
 const j=job(id);shownJob=id;
 const packing=j.status==='confirmed',out=j.status==='out',check=packing?j.packed:j.checked,canEdit=packing||j.status==='draft';
 open('Booking #'+j.id,`<div class="stack">
 <div class="between"><h2>${esc(j.name)}</h2>${badge(j.status)}</div>
 <div class="between profile-links">${btn('profile:'+j.customer,icon('users')+'Customer profile','text')}${btn('relink','Change profile','subtle')}</div>
 ${locationBlock(j)}
 <div class="compact">${line('Start',when(j.start))}${line('End',when(j.end))}<small>Booked by ${esc(j.by)} · ${when(j.created)}</small></div>
 ${canPrint(j)?btn('agreement',icon('printer')+'Print agreement','secondary agreement-link'):''}
 ${receiptList(j)}
 ${conditionRecord(j)}
 ${packing||out?`<section class="checklist"><h3>${packing?'Packing list':'Return checklist'} · ${check.length}/${j.list.length}</h3>
 ${out?'<small>Check each line you inspected, including missing items. Report any damage or loss in the next step.</small>':''}
 ${j.list.map((label,i)=>btn('check:'+i,`<i class="${check.includes(i)?'tick':''}">${check.includes(i)?icon('check'):''}</i>${esc(label)}`,'check',`aria-pressed="${check.includes(i)}"`)).join('')}
 ${cta(packing?'send':'return',packing?'Review handoff':'Review return','arrow-right',check.length!==j.list.length?'disabled':'')}</section>`:''}
 ${bill(j)}
 ${j.status!=='draft'?`<div class="compact">${line('Paid',cash(paid(s,j)))}${line(j.status==='cancelled'?'Refund due':'Balance',cash(Math.abs(balance(s,j))))}</div>
 <div class="row wrap">${balance(s,j)>0?btn('pay','Record payment','secondary')+btn('remind','Payment reminder','secondary'):''}${paid(s,j)?btn('refund','Refund','secondary'):''}</div>`:''}
 <div class="row wrap">${canEdit?btn('edit',icon('pencil')+(packing?'Edit booking':'Edit or confirm'),'secondary'):''}${btn('copy',icon('copy')+'Copy summary','secondary')}${canEdit?btn('cancel','Cancel booking','danger'):''}</div>
 ${j.status==='draft'?'':depositBlock(j)+jobCosts(j)}
 <details><summary>Activity</summary>${s.history.filter(h=>h.job===j.id).map(historyRow).join('')}</details><div class="error" role="alert"></div></div>`,'job');
}
const backToJob=j=>btn('job:'+j.id,icon('arrow-left')+'Back to booking','text');
const conditionNote=(label,entry)=>entry?`<div><strong>${label}</strong><p class="notes">${esc(entry.note||'No notes recorded')}</p><small>${esc(entry.actor)} · ${stamp(entry.at)}</small></div>`:'';
function conditionRecord(j){
 if(!j.handoff&&!j.inspection)return '';
 return `<section class="compact condition"><h3>Equipment condition</h3>
 ${conditionNote('At handoff',j.handoff)}${conditionNote('At return',j.inspection)}
 ${(j.issues||[]).map((x,i)=>`<div class="issue compact">
 <strong>${issueTitle(x,x.quantity)}</strong>
 ${x.updates.map(u=>conditionNote(u.quantity+(u.outcome==='retire'?' removed':' back in stock'),u)).join('')}
 ${x.open?btn('resolve:'+i,x.open+' on hold · Update stock'+icon('arrow-right'),'secondary'):'<small>Resolved</small>'}</div>`).join('')}</section>`;
}
function inspection(j,sending){
 const counts=Object.entries(j.stock).map(([id,n])=>{
  const item=j.catalog.find(p=>p.id===id);
  return `<div class="compact soft"><strong>${n} × ${esc(item.name)}</strong>
   ${item.extras?'<small>'+esc(item.extras)+'</small>':''}
   ${sending?'':`<div class="pair">${['damaged','missing'].map(k=>number(k+id,k==='damaged'?'Damaged':'Missing',0,'max="'+n+'" inputmode="numeric"')).join('')}</div>`}</div>`;
 }).join('');
 open(sending?'Review handoff':'Review return',form(sending?'handoff':'inspection',`
  <div><h3>#${j.id} · ${esc(j.name)}</h3><small>${sending?'Note any existing marks or defects before releasing the equipment.':'Leave counts at zero for items returned in good condition. For a missing accessory, hold the affected set.'}</small></div>
  ${sending?'':conditionNote('At handoff',j.handoff)}
  ${counts}
  <label>${sending?'Condition at handoff (optional)':'Return notes'}<textarea rows="3" name="note" maxlength="500"></textarea></label>
  <small>${sending?'Initial the condition on both paper copies. Keep one copy each.':'Describe any damage or loss. Affected items stay unavailable until resolved. The customer balance stays the same.'}</small>
  ${sending?'':'<output id="holdSummary" aria-live="polite"></output>'}`,sending?'Mark as sent out':'Complete return')+backToJob(j));
 if(!sending)reviewCounts();
}
function reportedIssues(j,d){
 return Object.keys(j.stock).flatMap(item=>['damaged','missing'].map(kind=>({item,kind,quantity:+d[kind+item]}))).filter(x=>x.quantity!==0);
}
function reviewCounts(){
 const f=$('#inspection'),j=job(shownJob),issues=reportedIssues(j,Object.fromEntries(new FormData(f)));
 const excess=Object.keys(j.stock).find(id=>sum(issues.filter(x=>x.item===id),x=>x.quantity)>j.stock[id]);
 const n=sum(issues,x=>x.quantity);
 f.elements.note.required=!!n;
 f.querySelector('button[type=submit]').disabled=!!excess;
 const out=$('#holdSummary');
 out.className=n?'warning':'clear-return';
 out.textContent=excess?'Check '+product(excess).name+'. The combined count exceeds '+j.stock[excess]+'.':n?n+' unit'+(n===1?'':'s')+' will be put on hold.':'No damage or loss reported.';
}
function resolution(j,index){
 const x=j.issues[index];
 open('Update stock',form('resolution',`
  <input type="hidden" name="index" value="${index}">
  <div><h3>${issueTitle(x)}</h3><small>#${j.id} · ${esc(j.name)}</small></div>
  ${conditionNote('At return',j.inspection)}
  ${choices('outcome','Stock update',[['restore',x.kind==='missing'?'Found · back in stock':'Repaired · back in stock'],['retire','Remove from inventory']])}
  ${field('quantity','Units to update',x.open,'number','required min="1" inputmode="numeric" max="'+x.open+'"')}
  <label>Resolution notes<textarea name="note" maxlength="300" rows="2"></textarea></label>
  <small id="outcomeHelp">Only release units that are ready to rent again.</small>`,'Save stock update')+backToJob(j));
}
function reminder(j){
 const message=`Hi ${j.name}, a quick reminder from ${s.business} about booking #${j.id} for ${stamp(j.start)}. The remaining balance is ${cash(balance(s,j))}. If you’ve already paid, please send the payment reference so we can check. Thank you!`;
 open('Payment reminder',`<div class="stack"><label>Message<textarea name="message" rows="7" maxlength="1000">${esc(message)}</textarea></label><small>Edit and copy this message to send it yourself.</small>${cta('copyReminder','Copy message','copy')}<p role="status" id="copyStatus"></p>${backToJob(j)}</div>`);
}
const canPrint=j=>['confirmed','out','returned'].includes(j?.status);
const stamp=v=>date(v,{month:'short',day:'numeric',year:'numeric'})+' · '+time(v);
function agreementHTML(j,copy){
 const info=(key,val)=>`<div><span>${key}</span><strong>${esc(val)||'<i class="write-in"></i>'}</strong></div>`;
 const ref='#'+String(j.id).padStart(4,'0');
 const sums=[['Subtotal',sum(j.lines,l=>l.subtotal)],['Delivery',j.delivery],['Discount',j.discount],['Total',j.total],['Paid, net',paid(s,j)],['Balance due',balance(s,j)]];
 return `<article class="contract">
  <div class="paper-head">
   <div class="paper-brand"><b>${esc(s.business)}</b><span>${preview?'SAMPLE ONLY · ':''}${copy}</span></div>
   <div class="paper-name">Reservation & rental agreement</div>
   <div class="paper-ref">Booking ${ref} · ${labels[j.status]}<span>Issued ${stamp(wall(nowPH()))} · PH time</span></div>
  </div>
  <div class="party-data">
   ${info('Renter',j.name)}${info('Contact number',j.phone)}
   ${info('Rental starts',stamp(j.start))}${info('Return or pickup',stamp(j.end))}
   ${info('Delivery address',j.address)}
  </div>
  <table><thead><tr><th>Rental item or bundle</th><th>Qty</th><th>Price per unit</th><th>Amount</th></tr></thead>
  <tbody>${j.lines.map(l=>`<tr><td>${esc(l.product.name)}</td><td>${l.quantity}</td><td>${cash(l.amount)}</td><td>${cash(l.subtotal)}</td></tr>`).join('')}</tbody></table>
  <div class="contents"><b>Equipment and accessories</b> · ${j.list.map(esc).join(' · ')}</div>
  <div class="charges">${sums.map(([k,v])=>info(k,cash(v))).join('')}</div>
  ${j.depositTarget||j.deposits?.length?`<div class="deposit-slip"><b>Refundable security deposit</b> · ${j.depositTarget?'Agreed '+cash(j.depositTarget)+' · ':''}Held ${cash(depositHeld(j))} · Separate from rent</div>`:''}
  <div class="terms">
   <h3>Renter’s acknowledgment</h3>
   <p>I am the renter named above. I confirm that booking ${ref} is mine and accept the listed items, times, location and charges. I will pay the balance due and make the equipment available for return or pickup on time. The equipment remains the provider’s property.</p>
   <h3>Care, damage and loss</h3>
   <p>I will take reasonable care of the equipment from handoff until return and promptly report damage or loss. If I, a household member or a guest damage or lose an item, I agree to pay reasonable, documented repair costs or, if lost or beyond repair, the cost of a comparable replacement adjusted for age and prior condition.</p>
   <p>This excludes ordinary wear, pre-existing damage or defects, and unavoidable events beyond our control. Before requesting payment, the provider will share an itemized assessment and supporting evidence, such as photos and a repair estimate, for review.</p>
  </div>
  <section class="condition"><h3>Equipment condition</h3>
   <div>At handoff, including existing damage<i></i>Both initials<i></i></div>
   <div>At return, including missing items<i></i>Both initials<i></i></div>
  </section>
  <section class="sign-off">
   <p>By signing below, both parties accept this agreement for booking ${ref}.</p>
   <div class="sign-pair">${['Renter','Provider'].map(role=>`<div><div class="sign-line">${role} · Signature over printed name</div><div class="sign-date">Date signed<i></i></div></div>`).join('')}</div>
  </section>
 </article>`;
}
let receiptKey;
const receiptTitle=r=>r.deposit?(r.amount<0?'Deposit refund receipt':'Security deposit receipt'):(r.amount<0?'Rental refund receipt':'Payment receipt');
function receiptHTML(r,copy){
 const refund=r.amount<0;
 const details=[
  ['Customer',esc(r.name)],['Booking','#'+r.job],
  ...(r.start?[['Rental starts',stamp(r.start)],['Rental ends',stamp(r.end)]]:[]),
  ['Payment method',esc(r.method)],['Recorded by',esc(r.actor)],
  ...(r.reference?[['Reference',esc(r.reference)]]:[])
 ];
 return `<article class="contract receipt">
  <div class="paper-head"><div class="paper-brand"><b>${esc(r.business)}</b><span>${preview?'SAMPLE ONLY · ':''}${copy}</span></div>
  <div class="paper-name">${receiptTitle(r)}</div>
  <div class="paper-ref">Receipt #${r.id}<span>${stamp(r.at)} · PH time</span></div></div>
  <div class="receipt-amount">${refund?'Amount refunded':'Amount received'}<strong>${cash(Math.abs(r.amount))}</strong></div>
  <div class="receipt-details">${details.map(([title,value])=>line(title,value)).join('')}</div>
  ${r.legacy?'<p>Earlier transaction. Names use current records. No historical balance was saved.</p>':
   r.deposit?line('Deposit held after this transaction',cash(r.held)):
   `<div class="receipt-details">${line('Rental total',cash(r.total))}${line('Net paid to date',cash(r.net))}${line(r.remaining<0?'Refund due':'Balance after transaction',cash(Math.abs(r.remaining)))}</div>`}
  <p>${r.deposit?'This refundable deposit is separate from rent. ':''}Payment acknowledgment only. This is not a tax invoice.</p>
  <div class="sign-pair"><div class="sign-line">Provider signature</div><div class="sign-line">Customer signature</div></div>
 </article>`;
}
function receiptList(j){
 const rows=s.payments.filter(p=>p.job===j.id).map(p=>'P'+p.id)
  .concat((j.deposits??[]).map((d,i)=>'D'+j.id+'-'+(i+1)))
  .map(id=>receiptData(s,id)).reverse().sort((a,b)=>b.at.localeCompare(a.at));
 if(!rows.length)return '';
 return `<section class="receipts"><h3>Receipts</h3>${rows.map(r=>btn('receipt:'+r.id,
  `<span class="grow">${receiptTitle(r)}<small>#${r.id} · ${when(r.at)} · ${esc(r.method)}</small></span><strong>${cash(Math.abs(r.amount))}</strong>${icon('printer')}`,'jobrow',`aria-label="Print ${receiptTitle(r).toLowerCase()} ${r.id}"`)).join('')}</section>`;
}
function printPreview(key){
 const isReceipt=!!key;
 if(isReceipt)shownJob=receiptData(s,key).job;
 const j=job(shownJob);
 if(!isReceipt&&!canPrint(j))return;
 receiptKey=key;
 open(isReceipt?'Print receipt':'Print agreement',`<div class="paper-tools">
  <label>Copies<select id="copies"><option value="both">Both copies</option><option ${isReceipt?'selected':''}>Renter copy</option><option>Provider copy</option></select></label>
  ${cta('printPaper','Print / PDF','printer')}
 </div>
 <small class="instructions">${preview?'Demo only. Use sample information. ':''}Check the details, then print or save as PDF. ${isReceipt?'':'For two copies, sign both and keep one each. Signatures stay on paper.'}</small>
 <div id="paperPreview"></div>
 <div class="error" role="alert"></div>${backToJob(j)}`,isReceipt?'receipt':'agreement');
 sheet.classList.add('agreement-dialog');
 const paper=document.createElement('div');paper.id='printPaper';paper.setAttribute('aria-hidden','true');
 document.body.append(paper);document.body.classList.add('printing-agreement');fillPaper();
}
function clearPaper(){
 $('#printPaper')?.remove();
 document.body.classList.remove('printing-agreement');
 sheet.classList.remove('agreement-dialog');
}
function fillPaper(){
 const j=job(shownJob);
 if(!(modal==='receipt'||modal==='agreement'&&canPrint(j))||dialogRev!==s.rev||stale)throw Error('Reopen the booking and review its current details.');
 const option=$('#copies').value;
 const names=option==='both'?['Renter copy','Provider copy']:[option];
 const pages=names.map(name=>modal==='receipt'?receiptHTML(receiptData(s,receiptKey),name):agreementHTML(j,name));
 $('#paperPreview').innerHTML=pages[0];
 $('#printPaper').innerHTML=pages.join('');
}
function historyRow(h){return `<p>${esc(h.event)}<small>${when(h.at)} · ${esc(h.actor)}</small></p>`}
const paymentFields=()=>field('reference','Reference on receipt (optional)','','text','maxlength="90"')+field('note','Private notes (optional)','','text','maxlength="180"');
function payment(refund){
 const j=job(shownJob);
 open(refund?'Record refund':'Record payment',form('payment',`<p>${esc(j.name)} · #${j.id}</p><input type="hidden" name="kind" value="${refund?'refund':'pay'}">`+
 money('amount','Amount (₱)',refund?paid(s,j):balance(s,j))+choices('method','Method',optionsFor(payMethods))+paymentFields(),refund?'Save refund':'Save payment'));
}
function begin(id,j){
 editing=j;quoteRev=s.rev;
 draft={customer:j?.customer??null,start:j?.start??start,end:j?.end??end,auto:j?.auto??true,before:j?.before??s.before,after:j?.after??s.after,delivery:j?.delivery??0,discount:j?.discount??0,name:j?.name||'',phone:j?.phone||'',address:j?.address??s.town,pin:j?.pin??'',depositTarget:j?.depositTarget??0,notes:j?.notes||'',lines:structuredClone(j?.requested??(id?[{id,quantity:1}]:[]))};
}
const rateLabel=r=>r.type==='overnight'?'overnight':duration(r.minutes).trim();
function quotePage(){
 const products=editing?.catalog||active(s);
 if(!products.length)return '<h1>Quick quote</h1>'+empty('Add your items and rates first.',cta('go:settings','Open Settings'));
 return `<div class="heading"><h1>${editing?'Edit #'+editing.id:'Quick quote'}</h1>${btn('reset',icon('rotate-ccw')+'Reset','text')}</div>
 <div id="changed" class="warning" ${quoteRev===s.rev?'hidden':''}>Another change was saved. ${btn('recheck','Refresh availability','text')}</div>
 <form id="quoteForm" class="layout"><div class="panel stack">
 <button type="button" class="running" data-action="jump"><span id="qhint">Rental total</span><b id="runningTotal">₱0</b>${icon('arrow-right')}</button>
 ${editing?'<small>Using the original catalog and rates. Saving an edit resets packing checks.</small>':''}
 <div class="pair dates">${field('start','Start',draft.start,'datetime-local','required')}${field('end','End',draft.end,'datetime-local','required')}</div>
 <div><h2>Equipment & bundles</h2>${products.map(p=>{
 const n=draft.lines.find(a=>a.id===p.id)?.quantity||0;
 return `<div class="quantity"><span class="grow"><strong>${esc(p.name)}</strong><small id="rate${p.id}"></small>${p.parts?'<small>'+p.parts.map(a=>a.quantity+' × '+esc(products.find(t=>t.id===a.id)?.name)).join(', ')+'</small>':''}</span>
 <div class="stepper">${ib('less:'+p.id,'minus','Remove '+esc(p.name))}<input type="number" inputmode="numeric" name="${p.id}" value="${n}" min="0" max="99999" aria-label="${esc(p.name)} quantity">${ib('more:'+p.id,'plus','Add '+esc(p.name))}</div></div>`}).join('')}</div>
 <label class="inline"><input type="checkbox" name="auto" ${draft.auto?'checked':''}>Apply matching bundle savings</label>
 <details><summary>Delivery, discount & timing</summary><div class="pair">${money('delivery','Delivery (₱)',draft.delivery)}${money('discount','Discount (₱)',draft.discount)}${number('before','Setup (min)',draft.before)}${number('after','Turnaround (min)',draft.after)}</div></details>
 </div><div class="panel stack">
 <div id="price" aria-live="polite"></div>
 <div><div class="between"><h2>Customer</h2>${s.customers.length?btn('chooseProfile',icon('users')+'Find customer','text'):''}</div>
 <input type="hidden" name="customer" value="${draft.customer??''}">
 <small id="customerHint">${draft.customer?'Using profile #'+draft.customer+'. Changes here apply to this booking only.':'Saving creates a new profile. Choose a saved customer for repeat rentals.'}</small>
 ${editing?'':btn('clearProfile','Use a new customer','text',draft.customer?'':'hidden')}</div>
 ${field('name','Name',draft.name,'text','required maxlength="90" autocomplete="off"')}
 ${field('phone','Phone',draft.phone,'tel','maxlength="48"')}${field('address','Delivery address',draft.address,'text','maxlength="240"')}
 ${pinField(draft.pin)}
 <div class="compact">${money('depositTarget','Refundable security deposit (₱)',draft.depositTarget)}<small>Optional. Excluded from the rental total. Record money received after confirmation.</small></div>
 <label>Notes<textarea name="notes" rows="2" maxlength="1000">${esc(draft.notes)}</textarea></label>
 <div class="error" role="alert"></div><small>No down payment needed to confirm.</small>
 <button class="primary" id="confirm" value="confirmed">${editing?.status==='confirmed'?'Save changes':'Confirm booking'}${icon('check')}</button>
 ${editing?.status!=='confirmed'?'<button class="secondary" id="draft" value="draft">Save draft</button>':''}</div></form>`;
}
function reprice(){
 const f=$('#quoteForm'),d=Object.fromEntries(new FormData(f)),products=editing?.catalog||active(s);
 const lines=products.filter(p=>+d[p.id]>0).map(p=>({id:p.id,quantity:+d[p.id]}));
 draft={...d,customer:d.customer?+d.customer:null,lines,auto:!!d.auto,before:+d.before,after:+d.after,delivery:cents(d.delivery),discount:cents(d.discount),depositTarget:cents(d.depositTarget)};
 const price=$('#price');$('#confirm').disabled=true;if($('#draft'))$('#draft').disabled=true;
 if(!draft.customer){
  const digits=d.phone.replace(/\D/g,'');
  const possible=s.customers.some(c=>c.name.toLowerCase()===d.name.trim().toLowerCase()||digits.length>=5&&c.phone.replace(/\D/g,'')===digits);
  const hint=$('#customerHint');
  hint.classList.toggle('warning',possible);
  hint.textContent=possible?'A saved customer has this name or phone. Use Find customer to link the booking, or save a separate profile.':'Saving creates a new profile. Choose a saved customer for repeat rentals.';
 }else $('#customerHint').classList.remove('warning');
 for(const p of products){
  try{const r=bestRate(p.rates,d.start,d.end);$('#rate'+p.id).textContent=cash(r.amount)+' · '+r.periods+' × '+rateLabel(r.rate)}
  catch{$('#rate'+p.id).textContent='Check times'}
 }
 try{
  const q=calculate(s,draft,editing),issues=conflicts(s,{...q,id:editing?.id});
  draft.total=q.total;
  $('#runningTotal').textContent=cash(q.total);
  $('#qhint').textContent=issues.length?'Check availability':q.savings?'Bundle applied':'Rental total';
  price.innerHTML=bill(q)+`<small>Reserved from ${when(wall(q.from))} to ${when(wall(q.to))}</small>`+issues.map(a=>`<div class="warning">${esc(a.name)} · ${a.available} free, ${a.requested} requested</div>`).join('');
  $('#confirm').disabled=!!issues.length||quoteRev!==s.rev;
  if($('#draft'))$('#draft').disabled=quoteRev!==s.rev;
 }catch(e){$('#runningTotal').textContent='₱0';$('#qhint').textContent='Rental total';price.innerHTML=`<div class="soft">${esc(e.message)}</div>`}
}
const costEntry=id=>(s.expenses??[]).find(e=>e.id===+id);
const peso=n=>n<0?'−'+cash(-n):cash(Math.abs(n));
const monthName=m=>date(m+'-01',{month:'long',year:'numeric'});
const marginLabel=m=>m===null?'—':(m*100).toLocaleString('en-PH',{maximumFractionDigits:1})+'%';
const expenseLink=e=>e.job?'#'+e.job+' · '+esc(job(e.job).name):'General expense';
const optionsFor=values=>values.map(v=>[v,v]);
function expenseRow(e){
 return btn('viewCost:'+e.id,`<div class="grow"><strong>${esc(e.category)}${e.vendor?' · '+esc(e.vendor):''}</strong><small>${date(e.date)} · ${expenseLink(e)}</small>${e.note?`<small>${esc(e.note)}</small>`:''}</div><div class="right"><strong>${cash(e.amount)}</strong><small>${e.voided?'Voided':esc(e.method)}</small></div>`,'jobrow cost-row');
}
function jobCosts(j){
 const linked=expensesOf(s,j.id),cost=sum(linked,e=>e.amount);
 return `<section class="job-costs"><div class="between"><h3>Booking expenses</h3>${btn('addCost:'+j.id,icon('plus')+'Add expense','text')}</div>
 ${linked.length?`<div>${linked.map(expenseRow).join('')}</div>
 <div class="compact soft">${line('Direct costs',cash(cost))}${line('Collected less costs',peso(paid(s,j)-cost))}<small>All dates. Excludes shared business expenses.</small></div>`:'<small>Track delivery, labor or repair costs here. These stay off the customer’s bill.</small>'}</section>`;
}
function costForm(e,linked){
 const jobs=s.jobs.filter(j=>j.status!=='draft').sort((a,b)=>b.start.localeCompare(a.start));
 const current=today(),selected=linked||month>=current.slice(0,7)?current:'';
 const key=e?.id??'';
 open(e?'Edit expense':'Add expense',form('costForm',`
  <input type="hidden" name="expenseId" value="${key}">
  ${field('amount','Amount paid (₱)',e?e.amount/100:'','number','min=".01" step=".01" max="9999999.99" inputmode="decimal" placeholder="0.00" required')}
  ${choices('category','Category',optionsFor(expenseCategories),e?.category)}
  ${field('date','Date paid',e?.date??selected,'date',`required min="1000-01-01" max="${current}"`)}
  ${choices('method','Paid with',optionsFor(payMethods),e?.method)}
  ${choices('job','Booking (optional)',[['','General business expense'],...jobs.map(j=>[j.id,`#${j.id} · ${j.name} · ${j.start.slice(0,10)}${j.status==='cancelled'?' · Cancelled':''}`])],e?.job??linked??'')}
  ${field('vendor','Paid to (optional)',e?.vendor,'text','maxlength="100"')}
  <label>Notes or receipt reference (optional)<textarea name="note" rows="2" maxlength="300">${esc(e?.note)}</textarea></label>
  <small>Internal record only. This won’t change a customer’s balance.</small>`,e?'Save changes':'Save expense')+
  (e?btn('viewCost:'+e.id,icon('arrow-left')+'Back to expense','text'):linked?backToJob(job(linked)):''),'costForm');
}
function viewCost(e){
 const details=x=>`<div class="compact soft">
  ${line(esc(x.category),cash(x.amount))}${line('Date paid',esc(x.date))}${line('Paid with',esc(x.method))}
  ${x.vendor?line('Paid to',esc(x.vendor)):''}
  <p>${expenseLink(x)}</p><p class="notes">${esc(x.note)}</p>
  <small>Recorded by ${esc(x.actor)} · ${stamp(x.at)}</small></div>`;
 open('Expense #'+e.id,`<div class="stack">${details(e)}
  ${e.voided?`<p class="warning">Voided by ${esc(e.voided.actor)} · ${stamp(e.voided.at)}<br>${esc(e.voided.reason)}</p>`:
  `<div class="pair">${btn('editCost:'+e.id,icon('pencil')+'Edit','secondary')}${btn('voidCost:'+e.id,'Void expense','danger')}</div>`}
  ${e.versions.length?`<details><summary>Previous entries (${e.versions.length})</summary><div class="compact">${e.versions.slice().reverse().map(details).join('')}</div></details>`:''}
  ${e.job?btn('job:'+e.job,'Open booking #'+e.job+icon('arrow-right'),'text'):''}</div>`,'viewCost');
}
function voidForm(e){
 open('Void expense',form('voidCost',`<input type="hidden" name="expenseId" value="${e.id}">
 <p>Exclude ${cash(e.amount)} for ${esc(e.category)} from ${monthName(e.date.slice(0,7))}? The original entry stays in the void history.</p>
 ${field('reason','Reason for voiding','','text','required maxlength="180"')}`,'Confirm void')+btn('viewCost:'+e.id,icon('arrow-left')+'Back to expense','text'));
}
function costList(r){
 const visible=r.expenses.filter(e=>!expenseFilter||e.category===expenseFilter);
 const voids=(s.expenses??[]).filter(e=>e.voided&&e.date.startsWith(month)).reverse();
 return `<div class="compact">
 ${choices('expenseFilter','Expense category',[['','All categories'],...optionsFor(expenseCategories)],expenseFilter)}
 ${line(visible.length+' expense'+(visible.length===1?'':'s'),cash(sum(visible,e=>e.amount)))}
 <div>${visible.map(expenseRow).join('')||empty('No expenses for this selection.')}</div>
 ${voids.length?`<details><summary>Voided expenses (${voids.length})</summary>${voids.map(expenseRow).join('')}</details>`:''}</div>`;
}
function profitTrend(){
 const cursor=new Date(month+'-01T00:00Z'),series=[];
 for(let i=0;i<6;i++){
  series.push(monthly(s,cursor.toISOString().slice(0,7)));
  cursor.setUTCMonth(cursor.getUTCMonth()-1);
 }
 const max=Math.max(1,...series.map(r=>Math.abs(r.profit)));
 return `<section class="trend"><h3>Six months of cash profit</h3>${series.reverse().map(r=>{
  const activity=r.payments.length||r.expenses.length;
  return btn('showMonth:'+r.period,`<span>${date(r.period+'-01',{month:'short',year:'2-digit'})}</span>
   <i aria-hidden="true"><b style="width:${100*Math.abs(r.profit)/max}%"></b></i>
   <strong>${activity?peso(r.profit):'—'}</strong>`,'trend-row '+(r.profit<0?'negative':''),
   `aria-label="${monthName(r.period)}, ${activity?peso(r.profit):'no records'}" aria-pressed="${r.period===month}"`);
 }).join('')}<small>Tap a month to review it. A dash means no recorded activity.</small></section>`;
}
function analysis(r){
 const period=s.jobs.filter(j=>!['cancelled','draft'].includes(j.status)&&j.start.startsWith(month));
 const used={};
 for(const j of period.filter(j=>['returned','out'].includes(j.status)))for(const [id,n] of Object.entries(j.stock))used[id]=(used[id]||0)+n;
 return `<section class="compact"><h3>Cash breakdown</h3>
 <div class="bill">${line('Payments received',cash(r.received))}${line('Refunds',peso(-r.refunds))}${line('Expenses',peso(-r.spent))}
 ${line(r.profit<0?'Cash loss':'Cash profit',peso(r.profit),'profit-total')}${line('Margin',marginLabel(r.margin))}</div>
 <small>Cash profit excludes unpaid balances. Margin divides cash profit by net collections and is shown only when net collections are positive.</small></section>
 <section><h3>Spending by category</h3>${r.categories.map(([name,value])=>btn('category:'+name,`<span class="grow">${esc(name)}<i class="cost-track"><b style="width:${100*value/r.spent}%"></b></i></span><strong>${cash(value)}</strong>`+icon('chevron-right'),'jobrow')).join('')||hint('No expenses recorded this month.')}</section>
 ${profitTrend()}
 <section class="compact"><h3>Rentals starting this month</h3>
 ${line('Bookings',period.length)}${line('Booked value',cash(sum(period,j=>j.total)))}
 <h3>Equipment sent out</h3>${Object.entries(used).sort((a,b)=>b[1]-a[1]).map(([id,n])=>line(esc(product(id).name),n+' units')).join('')||hint('No rentals sent out for this period.')}</section>`;
}
function moneyPage(){
 const r=monthly(s,month);
 const due=s.jobs.filter(j=>j.status!=='draft'&&balance(s,j)!==0);
 const totals=report==='due'?`<div class="totals">
  <div><small>Due · all dates</small><h2>${cash(sum(due,j=>Math.max(0,balance(s,j))))}</h2></div>
  <div><small>Refunds pending</small><h2>${cash(sum(due,j=>Math.max(0,-balance(s,j))))}</h2></div></div>`:
  `<input type="month" id="month" value="${month}" min="1000-01" max="9999-12" aria-label="Report month" required>
  <div class="cash-summary soft">
   <div class="between"><div><small>${r.profit<0?'Cash loss':'Cash profit'} · ${date(month+'-01',{month:'short'})}</small><h2 class="${r.profit<0?'negative':''}" id="cashProfit">${peso(r.profit)}</h2></div>
   <div class="right"><small>Margin</small><strong>${marginLabel(r.margin)}</strong></div></div>
   <div class="pair">${btn('report:history',`<small>Net collected</small><strong>${peso(r.net)}</strong>`)}${btn('report:expenses',`<small>Expenses</small><strong>${cash(r.spent)}</strong>`)}</div>
  </div>`;
 let rows;
 if(report==='history')rows=r.payments.slice().reverse().map(p=>`<div class="row transaction">${btn('job:'+p.job,`<div class="grow"><strong>${esc(p.receipt?.name??job(p.job).name)}</strong><small>${when(p.at)} · ${esc(p.method)} · ${esc(p.actor)}</small><small>${esc([p.receipt?.reference,p.note].filter(Boolean).join(' · '))}</small></div><strong>${peso(p.amount)}</strong>`,'jobrow grow')}${ib('receipt:P'+p.id,'printer','Print receipt P'+p.id)}</div>`).join('');
 else if(report==='due')rows=due.map(j=>btn('job:'+j.id,`<div class="grow">${esc(j.name)}<small>#${j.id} · ${date(j.start)}</small></div><strong>${dueLabel(j)}</strong>`,'jobrow')).join('');
 else if(report==='expenses')rows=costList(r);
 else rows=analysis(r);
 return `<div class="heading"><h1>Money</h1>${btn('addCost',icon('plus')+'Add expense','secondary')}</div>
 <div class="panel stack dispatch finances">
 ${totals}
 ${segments([['history','Payments'],['expenses','Expenses'],['due','Balances'],['report','Analysis']],report,'report')}
 ${report==='report'?`<div class="stack">${rows}</div>`:`<div>${rows||empty(report==='due'?'No outstanding balances or refunds.':'No payments this month.')}</div>`}
 ${report==='due'?depositList():''}
 ${['history','due'].includes(report)?btn('bookings','Open bookings to record payments'+icon('arrow-right'),'text'):''}
 ${report==='due'?'':btn('csv',icon('download')+'Export '+({expenses:'expenses',history:'payments',report:'analysis'})[report]+' CSV','secondary')}</div>`;
}
const hint=x=>`<small>${x}</small>`;
function csv(deposits=false){
 const r=monthly(s,month);
 let name,rows;
 if(deposits){
  name='security-deposits';
  rows=[['Date (PH)','Booking','Customer','Type','Amount (PHP)','Method','Reference','Admin','Private notes'],...s.jobs.flatMap(j=>(j.deposits??[]).map(d=>[d.at,j.id,d.receipt?.name??j.name,d.amount<0?'Refund':'Collection',d.amount/100,d.method,d.receipt?.reference??'',d.actor,d.note])).sort((a,b)=>a[0].localeCompare(b[0]))];
 }else if(report==='expenses'){
  name='expenses';
  rows=[['Expense','Date paid (PH)','Category','Amount (PHP)','Method','Booking','Paid to','Notes','Last saved by','Saved at (PH)'],
   ...r.expenses.filter(e=>!expenseFilter||e.category===expenseFilter).map(e=>[e.id,e.date,e.category,e.amount/100,e.method,e.job??'',e.vendor,e.note,e.actor,e.at])];
 }else if(report==='report'){
  name='analysis';
  rows=[['Month (PH)','Payments (PHP)','Refunds (PHP)','Net collected (PHP)','Expenses (PHP)','Cash profit (PHP)','Margin (%)'],
   [month,r.received/100,r.refunds/100,r.net/100,r.spent/100,r.profit/100,r.margin===null?'':Number((r.margin*100).toFixed(2))],[],
   ['Expense category','Amount (PHP)'],...r.categories.map(([k,v])=>[k,v/100])];
 }else{
  name='payments';
  rows=[['Transaction','Date (PH)','Booking','Customer','Amount (PHP)','Method','Reference','Admin','Private notes'],...r.payments.map(p=>[p.id,p.at,p.job,p.receipt?.name??job(p.job).name,p.amount/100,p.method,p.receipt?.reference??'',p.actor,p.note])];
 }
 const body=rows.map(row=>row.map(v=>'"'+(typeof v==='string'&&/^\s*[=+@-]/.test(v)?"'":'')+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+body],{type:'text/csv'}));a.download='Duet-'+name+'-'+(deposits?'all':month)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

let serviceItem;
function maintenance(id){
 const p=items(s).find(x=>x.id===id)??items(s)[0];
 if(!p)return;
 serviceItem=p.id;
 const held=p.held??0;
 const entries=serviceHistory(s,p.id);
 open('Maintenance',`<div class="stack">
  ${choices('serviceItem','Equipment',items(s).map(i=>[i.id,i.name+(i.archived?' (archived)':'')]),p.id)}
  <div class="compact soft">${line('Total units',p.quantity)}${line('In repair',p.repair)}${line('On hold from returns',held)}
  ${held?btn('holds','Review holds in Dispatch'+icon('arrow-right'),'text'):''}</div>
  ${p.quantity?cta('serviceForm','Log maintenance','plus'):''}
  <div><h3>Service history</h3>
  ${entries.map(x=>{
   const cost=x.expenseId?costEntry(x.expenseId):null;
   return `<div class="service-line"><strong>${esc(x.title)} · ${x.quantity}</strong><small>${stamp(x.at)} · ${esc(x.actor)}</small><p class="notes">${esc(x.note)}</p>
    ${x.job?btn('job:'+x.job,'View booking #'+x.job+icon('arrow-right'),'text'):''}
    ${cost?btn('viewCost:'+cost.id,'Expense #'+cost.id+' · '+(cost.voided?'Voided':cash(cost.amount))+icon('arrow-right'),'text'):''}</div>`;
  }).join('')||hint('No maintenance recorded for this item.')}</div></div>`,'maintenance');
}
function serviceForm(){
 const p=product(serviceItem);
 const kinds=[['check','Routine check or service'],['start','Send for repair']];
 if(p.repair)kinds.push(['finish','Finish repair']);
 open('Log maintenance',form('service',`
  <div><h3>${esc(p.name)}</h3><small>${p.quantity} total · ${p.repair} in repair · ${p.held||0} on hold</small></div>
  ${choices('kind','Action',kinds)}
  ${field('quantity','Number of units',1,'number',`min="1" max="${p.quantity}" inputmode="numeric" required`)}
  <label>Work performed or problem found<textarea name="note" required maxlength="300" rows="3"></textarea></label>
  <div class="pair">${money('cost','Cost paid (₱)')}${choices('method','Paid with',optionsFor(payMethods))}</div>
  <small>Enter only new costs paid today. Duet adds them to Money under Repairs. Leave zero if already recorded. Manage damage from a booking in Dispatch.</small>
  `,'Save maintenance')+btn('maintenance:'+p.id,icon('arrow-left')+'Back to history','text'));
}
function settingsPage(){
 const group=isBundle=>`<section class="panel stack"><div class="between"><h2>${isBundle?'Bundles':'Inventory & rates'}</h2>${btn(isBundle?'bundle':'item',icon('plus')+'Add','secondary',isBundle&&!list().length?'disabled':'')}</div><div>
 ${s.products.filter(p=>!!p.parts===isBundle).map(p=>btn('product:'+p.id,icon(itemIcon(p))+`<span class="grow"><strong>${esc(p.name)}</strong><small>${p.archived?'Archived':p.parts?p.parts.map(a=>a.quantity+' × '+esc(product(a.id).name)).join(', '):p.quantity+' total · '+p.repair+' in repair'}${p.held?' · '+p.held+' on hold':''}</small><small>${p.rates.map(r=>cash(r.price)+' / '+rateLabel(r)).join(' · ')}</small></span>`+icon('chevron-right'),'jobrow')).join('')||hint(isBundle?'Create a package from existing items.':'Add items to start taking bookings.')}</div>
 ${!s.products.length&&!isBundle?btn('catalog','Load sample items and rates','secondary'):''}</section>`;
 return `<div class="heading"><h1>Settings</h1>${btn(preview?'setup':'logout',preview?(ready?'Sign in':'Set up accounts'):'Sign out','secondary')}</div>
 <div class="layout"><div class="stack">${items(s).length?btn('maintenance',icon('history')+'Maintenance'+icon('chevron-right'),'secondary service-link'):''}${group(false)}${group(true)}</div><div class="stack">
 <section class="panel stack"><h2>Business</h2>${form('business',field('business','Business name',s.business,'text','maxlength="42" required')+field('town','Default town',s.town,'text','maxlength="60"')+`<div class="pair">${number('before','Setup (min)',s.before)}${number('after','Turnaround (min)',s.after)}</div><small>Philippine peso · Philippine time</small>`,'Save preferences')}</section>
 <section class="panel stack"><h2>Admin activity</h2>${s.history.slice(0,12).map(historyRow).join('')||hint('No changes yet.')}</section></div></div>`;
}
const hm=n=>wall(n).slice(11);
function rateRow(r){
 const overnight=r.type==='overnight';
 return `<div class="rate" data-kind="${r.type}"><div class="between"><h3>${overnight?'Overnight':'Duration'}</h3>${ib('removeRate','trash-2','Remove rate')}</div>
 <div class="pair">${overnight?field('from','From',hm(r.from),'time','required')+field('until','Until',hm(r.until),'time','required'):number('hours','Hours per block',r.minutes/60,'step="any" min="0.01"')}
 ${money('price','Rate (₱)',r.price)}</div></div>`;
}
function edit(p){
 editProduct=p;
 const stock=p.parts?`<h3>Bundle contents</h3><div class="pair">${items(s).filter(a=>!a.archived||p.parts.some(x=>x.id===a.id)).map(a=>number(a.id,esc(a.name),p.parts.find(q=>q.id===a.id)?.quantity||0)).join('')}</div>`:
 `<div class="pair">${number('quantity','Total quantity',p.quantity)}${number('repair','Under repair',p.repair)}</div>${p.held?'<small>'+p.held+' on hold from returns. These are included in the total. Exclude them from manual repairs.</small>'+btn('holds','Review holds in Dispatch','text'):''}${field('extras','Packing extras, separated by commas',p.extras,'text','maxlength="300"')}`;
 open((p.id?'Edit ':'New ')+(p.parts?'bundle':'item'),form('product',field('name','Name',p.name,'text','required maxlength="65"')+stock+
 `<h3>Prices</h3><small>Partial blocks round up. We use the lowest total from one rate, including eligible overnight offers.</small><div id="rates">${p.rates.map(rateRow).join('')}</div><div class="row wrap">${btn('block','+ Duration','secondary')}${btn('overnight','+ Overnight','secondary')}</div>
 ${p.id?`<label class="inline"><input type="checkbox" name="archived" ${p.archived?'checked':''}>Archive for new bookings</label>`:''}`,'Save '+(p.parts?'bundle':'item')));
}
function fromTime(v){return +v.slice(0,2)*60+ +v.slice(3)}
function readProduct(d){
 const rates=[...sheet.querySelectorAll('.rate')].map(el=>{
  const val=k=>el.querySelector('[name="'+k+'"]').value;
  const type=el.dataset.kind,price=cents(val('price'));
  return type==='block'?{type,price,minutes:Math.round(+val('hours')*60)}:{type,price,from:fromTime(val('from')),until:fromTime(val('until'))};
 });
 const p={id:editProduct.id,rates,name:d.name,archived:!!d.archived};
 if(editProduct.parts)p.parts=items(s).filter(a=>+d[a.id]>0).map(a=>({id:a.id,quantity:+d[a.id]}));
 else Object.assign(p,{quantity:+d.quantity,repair:+d.repair,extras:d.extras});
 return p;
}
function confirmAction(title,body,action){
 open(title,`<div class="stack"><p>${body}</p><div class="error" role="alert"></div>${cta(action,title,'check')}</div>`);
}
async function action(el){
 const [a,id]=el.dataset.action.split(':');
 if(a==='menu')return openMenu();
 if(a==='closeMenu')return closeMenu();
 if(a==='resetRecords'){recordFilters[page]=defaultFilters();return render()}
 if(a==='close')return close();
 if(a==='customers'){customerQuery='';return go('customers')}
 if(a==='profile')return showProfile(id);
 if(a==='editProfile')return customerForm(id?profileFor(id):null);
 if(a==='quoteFor'){
  if(draft&&(editing||draft.name||draft.lines.length)&&!confirm('Replace the current unsaved quote?'))return;
  const c=profileFor(id);
  begin();Object.assign(draft,{customer:c.id,name:c.name,phone:c.phone,address:c.address,pin:c.pin});return go('quote');
 }
 if(a==='chooseProfile')return open('Find customer',`<div class="compact">${customerSearch('selectProfile')}</div>`,'chooseProfile');
 if(a==='selectProfile')return selectCustomer(id);
 if(a==='clearProfile'){
  const f=$('#quoteForm').elements;
  for(const key of ['name','customer','pin','phone'])f[key].value='';
  f.address.value=s.town;el.hidden=true;
  $('#customerHint').textContent='Saving creates a new profile.';f.name.focus();return reprice();
 }
 if(a==='relink')return open('Change profile link',`<div class="compact"><p>Move booking #${shownJob} to the correct customer’s history. This keeps the original booking and receipts intact.</p>${customerSearch('linkProfile')}<div class="error" role="alert"></div>${backToJob(job(shownJob))}</div>`,'relink');
 if(a==='linkProfile'){
  const c=profileFor(id),j=job(shownJob);
  if(j.customer===c.id)return detail(j.id);
  if(!confirm('Move booking #'+j.id+' to '+c.name+' (customer #'+c.id+')?'))return;
  await change({type:'linkCustomer',id:j.id,customer:c.id});render();return showProfile(c.id);
 }
 if(a==='agreement')return printPreview();
 if(a==='receipt')return printPreview(id);
 if(a==='printPaper'){
  if(!preview&&!connected)throw Error('Reconnect before printing to check for updates.');
  fillPaper();window.print();return;
 }
 if(a==='go')return go(id);
 if(a==='demo'){preview=true;s=demo();return render()}
 if(a==='setup')return ready?location.reload():local?setup():flash('Create accounts on the host computer first.');
 if(a==='logout'){await api('logout',{});return location.reload()}
 if(a==='period')return period();
 if(a==='month')return monthView(id);
 if(a==='pick'){close();dayPick(id);return render()}
 if(a==='jump')return $('#price').scrollIntoView({block:'start'});
 if(a==='preset'){
  const [l,r]=[[10,14],[14,18],[18,22],[18,32]][+id];
  const f=$('#period').elements;f.start.value=wall(midnight(day)+l*60);f.end.value=wall(midnight(day)+r*60);return;
 }
 if(a==='bookings'||a==='stops'){mode=a==='stops'?'day':'all';query='';filter='all';return go('dispatch')}
 if(a==='date'||a==='week')dayPick(a==='date'?id:offset(day,+id));
 if(a==='mode')mode=id;
 if(a==='report'){report=id;expenseFilter=''}
 if(a==='category'){expenseFilter=id;report='expenses'}
 if(a==='showMonth'){month=id;window.scrollTo(0,0)}
 if(a==='addCost')return costForm(null,id?+id:null);
 if(a==='viewCost')return viewCost(costEntry(id));
 if(a==='editCost'||a==='voidCost'){
  if(stale)throw Error('Reopen the expense to review the latest changes.');
  return a==='editCost'?costForm(costEntry(id)):voidForm(costEntry(id));
 }
 if(a==='focus'){itemId=id;window.scrollTo(0,0)}
 if(a==='new'||a==='reset'){begin(id);return go('quote')}
 if(a==='recheck'){
  if(editing){
   const latest=job(editing.id);
   if(JSON.stringify(latest)!==JSON.stringify(editing)){
    if(!confirm('This booking changed on the other device. Discard unsaved edits and open the latest booking?'))return;
    editing=null;draft=null;go('dispatch');return detail(latest.id);
   }
  }
  quoteRev=s.rev;
 }
 if(a==='less'||a==='more'){
  const input=$('#quoteForm').elements[id];input.value=Math.max(0,+input.value+(a==='more'?1:-1));return reprice();
 }
 if(a==='job')return detail(+id);
 if(a==='location')return locationForm(job(shownJob));
 if(a==='deposit')return depositForm(job(shownJob),id);
 if(a==='maintenance')return maintenance(id||serviceItem);
 if(a==='serviceForm')return serviceForm();
 if(a==='depositCSV')return csv(true);
 if(a==='holds'){mode='follow';return go('dispatch')}
 if(a==='resolve')return resolution(job(shownJob),+id);
 if(a==='send'||a==='return')return inspection(job(shownJob),a==='send');
 if(a==='remind')return reminder(job(shownJob));
 if(a==='copyReminder'){
  if(stale)throw Error('Reopen this booking to review the latest balance.');
  const message=sheet.querySelector('textarea'),status=$('#copyStatus');
  try{await navigator.clipboard.writeText(message.value);status.textContent='Copied. Paste the message into your chat.'}
  catch{message.focus();message.select();status.textContent='Use Copy on the selected message.'}
  return;
 }
 if(a==='edit'){begin(null,job(shownJob));return go('quote')}
 if(a==='pay'||a==='refund')return payment(a==='refund');
 if(a==='cancel')return confirmAction('Cancel booking','Release the equipment and keep payment history. Refunds are recorded separately.','doCancel');
 if(a==='copy'){
  const j=job(shownJob),summary=[s.business+' #'+j.id+' · '+labels[j.status],j.name,j.address,when(j.start)+' to '+when(j.end),packName(j),'Total '+cash(j.total),dueLabel(j)].join('\n');
  try{await navigator.clipboard.writeText(summary);flash('Summary copied')}catch{open('Booking summary',`<textarea rows="9" readonly>${esc(summary)}</textarea>`)}return;
 }
 if(['check','doCancel'].includes(a)){
  const keep=sheet.scrollTop;
  await change({type:a==='doCancel'?'cancel':a,id:shownJob,index:+id});render();detail(shownJob);
  if(a==='check')sheet.scrollTop=keep;
  return;
 }
 if(a==='catalog')await change({type:'catalog'});
 if(a==='item'||a==='bundle')return edit({name:'',quantity:1,repair:0,extras:'',parts:a==='bundle'?[]:undefined,rates:[{type:'block',minutes:1440,price:0}]});
 if(a==='product')return edit(product(id));
 if(a==='block'||a==='overnight'){
  $('#rates').insertAdjacentHTML('beforeend',rateRow({type:a,minutes:60,from:1080,until:480,price:0}));return;
 }
 if(a==='removeRate')return el.closest('.rate').remove();
 render();
}
async function submit(f,submitter){
 const d=Object.fromEntries(new FormData(f));
 if(f.id==='setup'||f.id==='login'){await api(f.id,d);location.reload();return}
 if(f.id==='period'){
  if(minute(d.end)<=minute(d.start))throw Error('End time must be after start.');
  day=d.start.slice(0,10);start=d.start;end=d.end;close();
 }
 if(f.id==='quoteForm'){
  reprice();
  mapPin(d.pin);
  const status=submitter?.value||'confirmed';
  if(quoteRev!==s.rev)throw Error('Please refresh availability first.');
  await change({type:'save',id:editing?.id,data:{...draft,status}},quoteRev);
  const saved=editing?.id??s.jobs.at(-1).id;draft=null;editing=null;mode='all';filter='all';query='';go('dispatch');detail(saved);return;
 }
 if(f.id==='business'){await change({type:'settings',...d,before:+d.before,after:+d.after});flash('Preferences saved')}
 if(f.id==='profileForm'){
  const customer=d.customer?+d.customer:null;
  await change({type:'customer',customer,data:d});
  if(page==='customers')customerQuery='';
  render();return showProfile(customer??s.customers.at(-1).id);
 }
 if(f.id==='location'||f.id==='deposit'){
  const id=shownJob;
  const command=f.id==='location'?{type:'location',id,address:d.address,pin:d.pin}:
   {type:'deposit',id,kind:d.kind,amount:cents(d.amount),method:d.method,note:d.note,reference:d.reference};
  await change(command);render();return detail(id);
 }
 if(f.id==='service'){
  const command={type:'service',item:serviceItem,kind:d.kind,quantity:+d.quantity,note:d.note,cost:cents(d.cost),method:d.method};
  const next=apply(s,command,account||'You');
  const affected=next.jobs.filter(j=>j.status==='confirmed'&&j.to>nowPH()&&j.stock[serviceItem]&&conflicts(next,j).some(x=>x.id===serviceItem));
  if(d.kind==='start'&&affected.length&&!confirm('This leaves insufficient stock for '+affected.map(j=>'#'+j.id).join(', ')+'. Continue and flag these bookings in Dispatch?'))return;
  await change(command);render();return maintenance(serviceItem);
 }
 if(f.id==='costForm'||f.id==='voidCost'){
  const voiding=f.id==='voidCost',expenseId=d.expenseId?+d.expenseId:null;
  const origin=shownJob;
  if(voiding)await change({type:'voidExpense',expenseId,reason:d.reason});
  else{
   if(!/^\d+(\.\d{1,2})?$/.test(d.amount)&&!/^\.\d{1,2}$/.test(d.amount))throw Error('Enter pesos with up to two decimal places.');
   await change({type:'expense',expenseId,data:{date:d.date,amount:cents(d.amount),job:d.job?+d.job:null,category:d.category,method:d.method,note:d.note,vendor:d.vendor}});
  }
  close();
  if(origin){render();return detail(origin)}
  if(!voiding)month=d.date.slice(0,7);
  report='expenses';expenseFilter='';go('money');flash(voiding?'Expense voided':'Expense saved');return;
 }
 if(f.id==='inspection'||f.id==='handoff'){
  const sending=f.id==='handoff',id=shownJob;
  const issues=sending?[]:reportedIssues(job(id),d);
  await change({type:sending?'send':'return',id,note:d.note,issues});
  render();return detail(id);
 }
 if(f.id==='resolution'){
  const id=shownJob;
  if(d.outcome==='retire'&&!d.note.trim())throw Error('Explain why the units are being removed.');
  if(d.outcome==='retire'&&!confirm('Remove '+d.quantity+' unit(s) from the inventory total? This will close their hold.'))return;
  await change({type:'resolve',id,index:+d.index,quantity:+d.quantity,outcome:d.outcome,note:d.note});
  render();return detail(id);
 }
 if(f.id==='payment'){
  await change({type:'payment',id:shownJob,amount:cents(d.amount),method:d.method,note:d.note,reference:d.reference,refund:d.kind==='refund'});render();return detail(shownJob);
 }
 if(f.id==='product'){
  const p=readProduct(d);
  const test=apply(s,{type:'product',product:p},account||'You');
  const affected=test.jobs.filter(j=>['confirmed','out'].includes(j.status)&&j.to>nowPH()&&j.stock[p.id]&&conflicts(test,j).length);
  if(affected.length&&!confirm('Shortage on bookings '+affected.map(j=>'#'+j.id).join(', ')+'. Save and flag these bookings?'))return;
  await change({type:'product',product:p});close();flash('Catalog saved');
 }
 render();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el||busy)return;
 if(el.dataset.action==='csv')return csv();
 action(el).catch(error);
});
document.addEventListener('submit',e=>{e.preventDefault();if(!busy)submit(e.target,e.submitter).catch(error)});
document.addEventListener('input',e=>{
 if(e.target.id==='recordSearch'){
  recordFilters[page].term=e.target.value;
  return updateRecords();
 }
 if(e.target.id==='customerSearch'){
  const choice=e.target.dataset.choose;
  if(choice==='profile')customerQuery=e.target.value;
  e.target.closest('.inside,main').querySelector('#customerRows').innerHTML=customerRows(e.target.value,choice);return;
 }
 if(e.target.name==='address'&&e.target.form?.elements.pin)e.target.form.elements.pin.value='';
 if(e.target.closest('#inspection'))reviewCounts();
 if(e.target.closest('#business'))$('#business').dataset.dirty='1';
 if(e.target.closest('#quoteForm'))reprice();
 if(e.target.id==='find'){query=e.target.value;$('#matches').innerHTML=bookings()}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.closest('.record-filters')&&t.matches('select')){
  recordFilters[page][t.name]=t.value;return updateRecords();
 }
 if(t.name==='serviceItem')return maintenance(t.value);
 if(t.name==='rentalFilter'){historyFilter=t.value;$('#customerHistory').innerHTML=rentalsFor(customerSummary(s,profileId).jobs);return}
 if(t.name==='outcome'){
  const remove=t.value==='retire';
  $('#resolution').elements.note.required=remove;
  $('#outcomeHelp').textContent=remove?'Explain why these units should be removed. This reduces your inventory total.':'Only release units that are ready to rent again.';
  return;
 }
 if(t.id==='copies')return fillPaper();
 if(t.id==='calendar'&&t.value)dayPick(t.value);
 else if(t.id==='month'){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(t.value)||!t.validity.valid){t.value=month;return}month=t.value;expenseFilter=''}
 else if(t.name==='expenseFilter')expenseFilter=t.value;
 else if(t.id==='item')itemId=t.value;
 else if(t.id==='status')filter=t.value;
 else return;
 render();
});
sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
setInterval(()=>{if(s&&!sheet.open&&['stock','dispatch'].includes(page)&&!root.contains(document.activeElement))render()},60000);
boot().catch(e=>{root.innerHTML=empty('Could not connect to Duet. Start the server and reload.');console.error(e)});
