const vehicleBooks=(()=>{
 const ferrari=["125 S","250 GTO","12Cilindri Spider","Roma Spider","296 Speciale A","849 Testarossa Spider","166 Inter","195 Inter","212 Inter","342 America","375 America","410 Superamerica","400 Superamerica","500 Superfast","250","250 Europa","250 Europa GT","250 GT Coupé Boano","250 GT Coupé Ellena","250 GT Coupé Pinin Farina","250 GT Berlinetta (\"Tour de France\" and SWB)","250 GT Cabriolet","250 GT California Spyder","250 GT Berlinetta Lusso","275","275 GTB","275 GTS","275 GTB/4","330","330 GTC","330 GTS","365","365 California","365 GTC","365 GTS","365 GTB/4 (Daytona)","365 GTS/4","Berlinetta Boxer","365 GT4 BB","512 BB","512 BBi","Testarossa","512 TR","F512 M","550 Maranello","550 Barchetta Pininfarina","575M Maranello","Superamerica","599","599 GTB Fiorano","599 GTO","SA Aperta","F12berlinetta","F12tdf","812 Superfast","812 GTS","812 Competizione","812 Competizione A","12Cilindri","250 GT/E","330 America","330 GT 2+2","365 GT 2+2","365 GTC/4","365 GT4 2+2","400","400i","412","456","456M","612 Scaglietti","FF","GTC4Lusso","GTC4Lusso T","Purosangue","GT4","Dino 308 GT4","308 GT4","Dino 208 GT4","208 GT4","Mondial","Mondial 8","Mondial Quattrovalvole","Mondial Quattrovalvole Cabriolet","3.2 Mondial & 3.2 Mondial Cabriolet","Mondial T & Mondial T Cabriolet","California","California T","Portofino","Portofino M","Roma","Amalfi","Amalfi Spider","Dino","Dino 206 GT","Dino 246 GT","Dino 246 GTS","208/308","308 GTB (vetroresina)","308 GTB & GTS","208 GTB & GTS","308 GTBi & GTSi","208 GTB Turbo","208 GTS Turbo","308 GTB & GTS Quattrovalvole","328","328 GTB & GTS","GTB & GTS Turbo","348","348 TB & TS","348 GTB, GTS & Spider","F355","F355 Berlinetta","F355 Spider & GTS","355 F1","360","360 Modena & Spider","360 Challenge Stradale","F430","F430 & F430 Spider","430 Scuderia","430 Scuderia Spider 16M","458","458 Italia","458 Spider","458 Speciale","458 Speciale A","488","488 GTB & 488 Spider","488 Pista & 488 Pista Spider","F8","F8 Tributo & F8 Spider","296","296 GTB & 296 GTS","296 Speciale","SF90 Stradale","SF90 Stradale, SF90 Spider & SF90 XX","849 Testarossa","Luce","Monza SP1 and SP2","Daytona SP3","288 GTO","F40","F50","F50 GT","Enzo","LaFerrari","LaFerrari Aperta","F80","225 Inter","375 MM \"Ingrid Bergman\"","250 GT Pinin Farina Coupé Speciale","365 GT 2+2 NART Spyder \"Grintosa\"","3Z Spider","365 GTB/4 Michelotti NART Spider","365 GTB/4 Shooting Brake","Testarossa Spider","PPG Pace Car","F90","FX","456 GT Venice","F50 Bolide","360 Barchetta","P4/5","Zagato 575 GTZ","SP1 (not to be confused with the Monza SP1)","P540 Superfast Aperta","Superamerica 45","SP12 EC","SP30 Arya","SP FFX","F12 TRS","SP America","F60 America","Touring Berlinetta Lusso","Sergio","F12berlinetta SG50 Edition","458 MM Speciale","SP275 RW Competizione","J50","SP38 Deborah","SP3JC","P80/C","Omologata","BR20","SP48 Unica","SP51","KC23","SP-8","SC40"]
 const code=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'')
 const key=x=>x.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()
 const digest=async names=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([...new Set(names.map(key))].sort())))),x=>x.toString(16).padStart(2,'0')).join('')
 async function verify(expected,actual,baseline){
 const [a,b]=await Promise.all([digest(expected),digest(actual)])
 if(a!==b)return 'Model mismatch · review needed.'
 const current=new Set(expected.map(key))
 const missing=baseline.filter(x=>!current.has(key(x)))
 return missing.length?'Review · '+missing.length+' previously listed names absent.':'Registry names matched · '+a.slice(0,12)
 }
 function entry(q){
 const term=code(q)
 if(!term)return ''
 let i=makes.findIndex(m=>code(m)===term)
 if(i<0&&term.length>=3&&ferrari.some(x=>code(x)===term||code('Ferrari '+x)===term))i=makes.indexOf('Ferrari')
 return i<0?'':menuItem(makes[i]+' · Vehicle directory','Browse models across years →','vehicleBooks.open('+i+')')
 }
 async function open(i){
 const name=makes[i];if(!name)return
 stop()
 show('models','<div class="tag">Vehicle directory · All eras</div><h2>'+escapeHTML(name)+'</h2><input type="search" id="modelFind" aria-label="Filter models" placeholder="Filter models"><p id="modelInfo"></p><div id="modelRows"></div><div class="refs">'+ref('https://vpic.nhtsa.dot.gov/api/','NHTSA model registry')+(name==='Ferrari'?ref('https://en.wikipedia.org/wiki/List_of_Ferrari_road_cars','Historic Ferrari index')+ref('https://www.ferrari.com/en-EN/auto/past-models','Ferrari archive'):'')+'</div>',true)
 const input=$('modelFind'),rows=$('modelRows'),info=$('modelInfo')
 const all=new Map(),add=x=>{if(x&&code(x)&&!all.has(key(x)))all.set(key(x),x)}
 if(name==='Ferrari')ferrari.forEach(add)
 const reports=CarAtlas.models(name)
 reports.forEach(c=>add(c.model))
 let status='Checking US registry…'
 function render(){
 const list=[...all.values()].filter(x=>code(x).includes(code(input.value))).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
 info.textContent=list.length+' of '+all.size+' entries · '+status+' Includes variants. Historical and non-US coverage varies.'
 rows.innerHTML=list.map(x=>{const links=reports.filter(c=>code(c.model)===code(x))
 return '<div style="padding:12px 0;border-bottom:1px solid var(--line)">'+escapeHTML(x)+links.map(c=>'<button class="cpEntry" style="margin-left:12px" onclick="CarAtlas.open(\''+c.id+'\')">20'+c.y+' passport →</button>').join('')+'</div>'}).join('')||'<p>No matching models in the available records.</p>'
 }
 input.oninput=render;render()
 try{
 const local=[...all.values()]
 const r=await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/'+encodeURIComponent(name)+'?format=json',{signal:AbortSignal.timeout(10000)})
 if(!r.ok)throw Error()
 const body=await r.json()
 if(!Array.isArray(body.Results)||Number(body.Count)!==body.Results.length)throw Error()
 const hits=body.Results.filter(x=>key(x.Make_Name)===key(name)).map(x=>x.Model_Name)
 if(!hits.length||hits.some(x=>typeof x!=='string'||!x.trim()))throw Error()
 hits.forEach(add)
 const slot='atlas.modelAudit.'+key(name)
 let prior=[]
 try{prior=JSON.parse(localStorage.getItem(slot)||'[]')}catch{}
 if(!Array.isArray(prior))prior=[]
 status=await verify([...local,...hits],[...all.values()],prior)
 if(status.startsWith('Registry names matched'))try{localStorage.setItem(slot,JSON.stringify(hits))}catch{}
 }catch{status='Unchecked · no usable registry response.'}
 render()
 }
 return {entry,open}
})()
