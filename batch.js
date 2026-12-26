const {chromium}=require('playwright'),fs=require('fs');
fs.mkdirSync('shots',{recursive:true});const hosts=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const out=[];
for(const h of hosts){const rec={host:h,pages:[]};out.push(rec);
 const c=await b.newContext({bypassCSP:true,viewport:{width:1280,height:900}});const p=await c.newPage();p.on('dialog',d=>d.dismiss());
 async function check(url,tag){let failedCss=0;const f=r=>{if(r.resourceType()==='stylesheet')failedCss++};p.on('requestfailed',f);
  try{const res=await p.goto(url,{waitUntil:'domcontentloaded',timeout:40000});await p.waitForTimeout(4000);
  const st=res.status();const meta=await p.evaluate(()=>({title:document.title,url:location.href,shopify:!!window.Shopify||/cdn\/shop|cdn\.shopify/.test(document.documentElement.innerHTML),theme:window.Shopify?.theme?.schema_name||window.Shopify?.theme?.name,overlay:(document.documentElement.innerHTML.match(/accessibe|acsbapp|userway|audioeye|equalweb|accessibly/i)||[])[0]||null,emails:[...new Set((document.body.innerHTML.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi)||[]))].filter(e=>!/sentry|shopify|example|\.png|\.jpg/.test(e)).slice(0,4),product:document.querySelector('main a[href*="/products/"],a[href*="/products/"]')?.href}));
  if(st>=400){rec.pages.push({tag,url,status:st,title:meta.title});return meta}
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const r=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa'],resultTypes:['violations']}));
  await p.screenshot({path:`shots/${h}-${tag}.png`});
  rec.pages.push({tag,...meta,status:st,failedCss,v:r.violations.map(x=>({id:x.id,impact:x.impact,n:x.nodes.length,ex:x.nodes.slice(0,4).map(q=>({t:q.target.join(' '),h:q.html.slice(0,260),s:(q.any[0]||q.all[0]||q.none[0]||{}).message}))}))});return meta;
  }catch(e){rec.pages.push({tag,url,error:e.message.split('\n')[0]})}finally{p.off('requestfailed',f)}}
 const m=await check('https://'+h+'/','home');if(m&&m.product)await check(m.product,'product');await c.close();
 fs.writeFileSync('results.json',JSON.stringify(out,null,1));
 for(const q of rec.pages)console.log(h,q.tag,q.error||q.status,q.theme||'',q.overlay||'','css!'+q.failedCss,(q.emails||[]).join(','),(q.v||[]).map(x=>x.id+':'+x.n).join(' '));
}await b.close()})();
