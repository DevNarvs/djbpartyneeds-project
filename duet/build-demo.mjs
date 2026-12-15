import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dest='dist'
mkdirSync(dest,{recursive:true})
const read=(name,format='utf8')=>readFileSync('public/'+name,format).replaceAll('\r\n','\n')
const css=read('style.css').replace(/\/(\w+\.woff2)/g,(_,font)=>'data:font/woff2;base64,'+read(font,'base64'))
const tokens=['manrope','archivo','lucide'].map(name=>read(name+'-LICENSE.txt')).join('\n')
const model=['rentals.mjs','model.mjs'].map(name=>read(name).replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const app=read('app.mjs').replace(/^import .*$/gm,'')
 .replace(/async function api\([\s\S]*?function updateStatus/,'function updateStatus')
 .replace(/async function sync\([\s\S]*?const brand=/,"async function change(command){s=apply(s,command,'Demo');dialogRev=s.rev}\nconst brand=")
 .replace(/function login\([\s\S]*?const links=/,'const links=')
 .replace(/ if\(a==='demo'\)[\s\S]*? if\(a==='period'\)/," if(a==='setup'){if(confirm('Reset sample bookings? All test changes will be lost.'))location.reload();return}\n if(a==='period')")
 .replace(/ if\(f\.id==='setup'.*$/gm,'')
 .replaceAll("ready?'Sign in':'Set up accounts'","'Reset demo'")
 .replaceAll("ready?'Sign in':'Set up'","'Reset demo'")
 .replace(/boot\(\).catch.*$/m,"preview=true;s=demo();render();flash('Sample data only. Refresh to reset.');")
 .replaceAll('/icons.svg#','#')
 .replace('/mark.svg','data:image/svg+xml;base64,'+read('mark.svg','base64'))
const js=model+'\n;(()=>{\n'+app+'\n})();'
assert(!/fetch\(|EventSource|\/api\/|name="password"/.test(js))
const html=read('index.html').replace(/<link rel="stylesheet".*\n<script.*<\/script>/,()=>'<meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'; form-action \'none\'"><style>'+css+'</style>')
 .replace('<body>',()=>'<body><div style="height:0;width:0;overflow:hidden;position:absolute">'+read('icons.svg')+'</div>')
 .replace('</body>',()=>'<script type="module">'+js+'</script><!--\n'+tokens.replaceAll('-->','-- >')+'\n--></body>')
const file=dest+'/index.html'
writeFileSync(file,html)
console.log('Sample-only demo written to '+file);
