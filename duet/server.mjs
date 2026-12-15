import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {networkInterfaces} from 'node:os';
import {fileURLToPath} from 'node:url';
import {join,resolve,extname} from 'node:path';
import {mkdirSync,existsSync,readFileSync,readdirSync} from 'node:fs';
import {apply,blank,wall,nowPH,withCustomers} from './public/model.mjs';

const base=fileURLToPath(new URL('.',import.meta.url));
const hash=promisify(scrypt);
const random=()=>randomBytes(32).toString('hex');
const addresses=()=>Object.values(networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)).map(n=>n.address);
export function createApp(dir=join(base,'data'),lan=false){
 mkdirSync(dir,{recursive:true});
 const db=new DatabaseSync(join(dir,'duet.sqlite'));
 db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS accounts(name TEXT PRIMARY KEY,salt TEXT,secret BLOB); CREATE TABLE IF NOT EXISTS business(id INTEGER PRIMARY KEY,json TEXT);');
 db.prepare('INSERT OR IGNORE INTO business VALUES(1,?)').run(JSON.stringify(blank()));
 const read=()=>withCustomers(JSON.parse(db.prepare('SELECT json FROM business WHERE id=1').get().json));
 const ready=()=>!!db.prepare('SELECT 1 FROM accounts').get();
 const sessions=new Map(), streams=new Map(), attempts=new Map();
 const assets=join(base,'public'), files=new Set(readdirSync(assets));
 const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.svg':'image/svg+xml','.txt':'text/plain'};
 const local=['localhost','127.0.0.1'], hosts=local.concat(lan?addresses():[]);
 const valid=token=>sessions.get(token)?.expires>Date.now();
 // The optional Wi-Fi listener can run alongside the desktop listener.
 const version=db.prepare('PRAGMA data_version');
 let last=version.get().data_version;
 const watch=setInterval(()=>{
  if(!streams.size)return;
  const v=version.get().data_version;
  if(v===last)return;
  last=v;
  const rev=read().rev;
  for(const [res,key] of streams)if(valid(key))res.write('data: '+rev+'\n\n');
 },1200);
 const timer=setInterval(()=>{
  for(const [key,v] of sessions)if(v.expires<=Date.now())sessions.delete(key);
  for(const [k,v] of attempts)if(v.until<Date.now())attempts.delete(k);
  for(const [res,key] of streams)if(!valid(key)){res.end();streams.delete(res)}else res.write(': ping\n\n');
 },15000);
 const backup=()=>{
  if(!ready())return;
  const path=join(dir,'backup-'+wall(nowPH()).slice(0,10)+'.sqlite');
  if(!existsSync(path))db.prepare('VACUUM INTO ?').run(path);
 };
 backup();
 const daily=setInterval(()=>{try{backup()}catch(e){console.error('Backup failed',e.message)}},3600000);
 const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; style-src 'self' 'unsafe-inline'; form-action 'self'");
  const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))};
  const fail=(code,error)=>send(code,{error});
  const path=req.url.split('?')[0],host=req.headers.host||'';
  const fromPC=local.includes(req.socket.remoteAddress)&&local.includes(host.split(':')[0]);
  if(!local.includes(req.socket.remoteAddress)&&(!lan||!/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(req.socket.remoteAddress)))return fail(403,'Private network only.');
  if(!hosts.includes(host.split(':')[0]))return fail(403,'Use a local address.');
  const token=(req.headers.cookie||'').match(/(?:^|; *)duet=([a-f0-9]{64})\b/)?.[1];
  const account=valid(token)?sessions.get(token).name:null;
  try{
   if(req.method==='GET'){
    if(path==='/api/state')return send(200,{ready:ready(),fromPC,account,state:account?read():null});
    if(path==='/api/live'&&account){
     res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive'});
     res.write('retry: 1800\ndata: '+read().rev+'\n\n');
     streams.set(res,token);res.on('close',()=>streams.delete(res));return;
    }
    const file=path==='/'?'index.html':path.slice(1);
    if(!files.has(file)||!mime[extname(file)])return fail(404,'Not found');
    res.writeHead(200,{'Content-Type':mime[extname(file)]});return res.end(readFileSync(join(assets,file)));
   }
   if(req.method!=='POST'||req.headers['content-type']!=='application/json'||req.headers.origin!=='http://'+host)return fail(403,'Invalid request.');
   let body='';
   req.setEncoding('utf8');
   for await(const part of req){body+=part;if(body.length>200000)return fail(413,'Request too large.')}
   const c=JSON.parse(body);
   if(path==='/api/logout'){sessions.delete(token);res.setHeader('Set-Cookie','duet=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return send(200,{})}
   if(path==='/api/setup'||path==='/api/login'){
    const ip=req.socket.remoteAddress;
    const rate=attempts.get(ip)??{count:0,until:Date.now()+60000};
    if(++rate.count>10)return fail(429,'Too many attempts. Try again in one minute.');
    attempts.set(ip,rate);
    let name;
    if(path==='/api/setup'){
     if(ready()||!fromPC)return fail(403,'Set up the accounts on the host computer.');
     if(![c.owner,c.dad].every(p=>typeof p==='string'&&p.length>=10&&p.length<=128)||c.owner===c.dad)return fail(400,'Use two different passwords of at least 10 characters.');
     const users=await Promise.all(['Owner','Dad'].map(async(name,i)=>{const salt=random();return [name,salt,await hash(i?c.dad:c.owner,salt,64)]}));
     if(ready())return fail(409,'Accounts already configured.');
     db.exec('BEGIN IMMEDIATE');
     try{
      for(const u of users)db.prepare('INSERT INTO accounts VALUES(?,?,?)').run(...u);
      if(c.samples)db.prepare('UPDATE business SET json=? WHERE id=1').run(JSON.stringify(apply(blank(),{type:'catalog'},'Owner')));
      db.exec('COMMIT');
     }catch(e){db.exec('ROLLBACK');throw e}
     name='Owner';
    }else{
     const user=db.prepare('SELECT * FROM accounts WHERE name=?').get(c.name);
     if(!user||typeof c.password!=='string'||c.password.length>128||!timingSafeEqual(user.secret,await hash(c.password,user.salt,64)))return fail(401,'Check the account and password.');
     name=user.name;
    }
    attempts.delete(ip);
    const sid=random();sessions.set(sid,{name,expires:Date.now()+43200000});
    res.setHeader('Set-Cookie','duet='+sid+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200');return send(200,{name});
   }
   if(!account)return fail(401,'Sign in again.');
   if(path==='/api/change'){
    db.exec('BEGIN IMMEDIATE');
    let state;
    try{
     const previous=read();
     if(c.rev!==previous.rev){db.exec('ROLLBACK');return fail(409,'Another update was saved. Review the latest details before trying again.')}
     state=apply(previous,c.command,account);
     db.prepare('UPDATE business SET json=? WHERE id=1').run(JSON.stringify(state));
     db.exec('COMMIT');
    }catch(e){db.exec('ROLLBACK');throw e}
    send(200,{state});
    for(const [stream,key] of streams)if(valid(key))stream.write('data: '+state.rev+'\n\n');
    return;
   }
   fail(404,'Not found');
  }catch(e){if(!res.headersSent)fail(400,e.code?'Unable to save this request. Check the server.':e.message)}
 });
 server.on('close',()=>{clearInterval(watch);clearInterval(timer);clearInterval(daily);db.close()});
 return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const lan=process.argv.includes('--lan'),port=Number(process.env.PORT||(lan?4174:4173));
 const server=createApp(process.env.DUET_DATA||join(base,'data'),lan);
 server.on('error',e=>{
  console.error(e.code==='EADDRINUSE'?'Port '+port+' is already in use. Check whether Duet is already running.':e.message);
  process.exit(1);
 });
 server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
  console.log('Duet is running at http://127.0.0.1:'+port);
  if(lan)for(const ip of addresses())console.log('Phone on trusted Wi-Fi only (HTTP): http://'+ip+':'+port);
  console.log('Keep this window open. Press Ctrl+C to stop.');
 });
}
