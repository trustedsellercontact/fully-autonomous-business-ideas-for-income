// Usage: node scan.js <url> [report-name]   Only scan pages; never submits forms or places orders.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
(async()=>{const url=process.argv[2],name=(process.argv[3]||'report').replace(/[^\w-]/g,'_');
if(!url)throw Error('Give a URL');const b=await chromium.launch();try{
const p=await (await b.newContext({bypassCSP:true})).newPage();const res=await p.goto(url,{waitUntil:'load',timeout:45000});
if(res&&res.status()>=400)throw Error('Page returned HTTP '+res.status()+'; no report made');
await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
const r=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}));
// Keyboard check: which clickable things can Tab never reach?
const reached=new Set();for(let i=0;i<150;i++){await p.keyboard.press('Tab');const k=await p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;e.dataset.kbReached='1';return e.outerHTML.slice(0,80)});if(!k)break;reached.add(k)}
const mouseOnly=await p.evaluate(()=>[...document.querySelectorAll('[onclick]')].filter(e=>!e.dataset.kbReached&&e.offsetParent).map(e=>e.outerHTML.slice(0,160)));
const v=r.violations,n=v.reduce((a,x)=>a+x.nodes.length,0);
const sum={url,date:new Date().toISOString().slice(0,10),ruleTypes:v.length,places:n,needsHumanCheck:r.incomplete.length,mouseOnly:mouseOnly.length};
const html=`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Store check</title><style>body{font:16px/1.5 system-ui;max-width:760px;margin:40px auto;padding:0 16px}code{display:block;background:#f3f3f3;padding:8px;overflow-wrap:anywhere;margin:4px 0}</style><h1>Store check</h1><p>${esc(url)}, ${sum.date}</p><p><b>${n} problem spots</b> of ${v.length} types. ${mouseOnly.length} mouse-only control(s). ${r.incomplete.length} item(s) need a person to check.</p>${v.map(x=>`<h2>${esc(x.help)}</h2><p>Severity: ${esc(x.impact)}. <a href="${esc(x.helpUrl)}">How to fix: ${esc(x.id)}</a></p>${x.nodes.slice(0,5).map(q=>`<code>${esc(q.html)}</code>`).join('')}`).join('')}${mouseOnly.length?`<h2>Cannot be used with a keyboard</h2>${mouseOnly.map(h=>`<code>${esc(h)}</code>`).join('')}`:''}<hr><p>Automated tests miss many problems. This is not a legal opinion or proof of ADA or WCAG compliance.</p></html>`;
fs.mkdirSync(path.join(__dirname,'reports'),{recursive:true});fs.writeFileSync(path.join(__dirname,'reports',name+'.html'),html);console.log(JSON.stringify(sum),v.map(x=>x.id).join(','));
}finally{await b.close()}})().catch(e=>{console.error(e.message);process.exit(1)});
