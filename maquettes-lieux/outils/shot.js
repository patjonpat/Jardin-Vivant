const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});
const errs=[];p.on('console',m=>{if(m.type()!=='log')errs.push(m.type()+': '+m.text())});p.on('pageerror',e=>errs.push('ERR '+e.message));
const lieux=(process.argv[2]||'prairie').split(',');const modes=(process.argv[3]||'0').split(',');
for(const k of lieux){await p.goto('http://localhost:8765/index.html#'+k);await p.reload();await p.waitForFunction(()=>window.S&&S.ready||document.getElementById('load').style.display==='none',null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(1500);
 for(const m of modes){await p.evaluate(v=>{document.querySelector(`#moments button[data-v="${v}"]`).click()},m);await p.waitForTimeout(m==='0'?300:2500);
  await p.screenshot({path:`/tmp/v/mq-${k}-${m}.jpg`,quality:80});}}
console.log(errs.slice(0,20).join('\n'));await b.close()})();
