const cellRefs=["https://assets-ir.tesla.com/tesla-contents/IR/TSLA-Q4-2025-Update.pdf#page=9","https://www.tesla.com/careers/search/job/272151","https://ir.tesla.com/_flysystem/s3/sec/000156459022002476/tsla-8k_20220126-gen.pdf#page=11"]
sites[6][10]=cellRefs[2]
sites[6][8]+=', 4680 cells'
historyNotes[6].events.push([2023,'The Austin plant reached 20 million 4680 cells in October.'])
historyNotes[6].links.push(['Texas cell milestone','https://insideevs.com/news/691019/tesla-produced-20millionth-4680-cell-texas/'],['Tesla · dry electrodes',cellRefs[0]])
powerSites.push(...[[4,30.221,-97.619,2023,"Austin, Texas","United States","Tesla · Gigafactory Texas","4680 cylindrical cells","By October 2023 the factory had made 20 million 4680 cells. Tesla’s Q4 2025 update reports dry electrode production for both anodes and cathodes in Austin. The pin marks the shared campus.","https://insideevs.com/news/691019/tesla-produced-20millionth-4680-cell-texas/"],[1,27.79,-97.72,2026,"Robstown, Texas","United States","Tesla","Lithium refining","Tesla reported ramping Texas lithium refining in 2026. Its hiring materials identify Robstown. This is chemical processing. Shipment destinations remain unconfirmed.","https://assets-ir.tesla.com/tesla-contents/IR/TSLA-Q3-2026-Update.pdf#page=7"],[4,41.15,-80.88,2022,"Warren, Ohio","United States","Ultium Cells","EV cells","Initial production began in August 2022. November brought the first shipments. The plant reached 100 million cells in December 2024.","https://www.ultiumcell.com/our-locations/warren-ohio"],[4,35.74,-86.94,2024,"Spring Hill, Tennessee","United States","Ultium Cells","EV cells","Ultium’s second US plant began cell production in February 2024, following Warren in Ohio.","https://www.ultiumcell.com/our-locations/spring-hill-tennessee"],[4,42.27,-84.99,2026,"Marshall, Michigan","United States","Ford · BlueOval Battery Park","Prismatic LFP cells","Ford reported shipping cells to Louisville for Fathom truck prototypes. Prototype shipments establish cell output but leave retail volume open.","https://www.fromtheroad.ford.com/us/en/articles/2026/ford-is-in-the-battery-business-now"],[4,39.54,-119.45,2023,"Storey County, Nevada","United States","Tesla · Gigafactory Nevada","Cylindrical cells","Tesla reported cumulative production of 7.3 billion cells in January 2023. Its 4680 expansion announcement described future capacity.","https://www.tesla.com/blog/continuing-our-investment-nevada"],[4,29.56,106.55,2020,"Chongqing","China","BYD","Blade batteries","BYD presented its Blade factory in May 2020. The pin represents the municipality and the date marks the factory feature.","https://sg.byd.com/newsroom/"]])
recordLabels.push('20 million cells','Ramp reported','Production began','Production began','Prototype shipments','Output report','Factory feature')
const offlineParts=[["V488",["1220420020"],"Toyota"],["V489",["8941554050"],"Isuzu"],["V491",["12589440"],"Buick; Chevrolet; Pontiac; Saturn"],["V494",["12573108","12562580","12561847","12590632"],"Chevrolet; Pontiac"],["V497",["11810AA100"],"Subaru"],["V498",["AA5Z6A666A"],"Ford 2010; Lincoln 2010"],["V500",["68083202AC","68083202AB"],"Chrysler; Dodge; Jeep; Ram; Volkswagen"],["V501",["5038532AA"],"Chrysler; Dodge; Jeep"],["V502",["118105H71A"],"Nissan"],["V503",["11810EY00A"],"INFINITI; Nissan"],["V504",["1220431110"],"Toyota"],["V505",["1220431120"],"Lexus; Toyota"]]

const cleanPart=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'')
function firmwareMatches(body,q,brand){
 let model='',unit='',hits=new Map
 for(const [n,line] of body.split('\n').entries()){
 const car=line.match(/^\s*CAR\.(\w+):/)
 if(car){model=car[1].replaceAll('_',' ');unit=''}
 const ecu=line.match(/^\s*\(Ecu\.(\w+)/)
 if(ecu)unit=ecu[1]
 if(!model||!unit||!line.trim().startsWith("b'"))continue
 const codes=line.split("'")[1].replace(/\\x[0-9a-f]{2}/gi,' ').split(/[^a-z0-9-]+/i)
 if(codes.some(c=>cleanPart(c)===q))hits.set(model+' · '+unit,`https://github.com/commaai/opendbc/blob/master/opendbc/car/${brand}/fingerprints.py#L${n+1}`)
 }
 return [...hits]
}
async function runLookup(){
 const box=$('online'),q=cleanPart($('component').value).replace(/^(MOPAR|MOP)?68083202AC(001)?$/,'68083202AC').replace(/^(STANDARD|SMP)V500$/,'V500')
 if(q.length<4||q.length>32||!/\d/.test(q)){box.textContent='Enter a part number such as V500 or 57114-TTA-J030.';return}
 const token=box.dataset.token=String(performance.now())
 box.textContent='Checking catalog and module records…'
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9500)
 const brands=['honda','ford','hyundai','chrysler','volkswagen','toyota','subaru','nissan']
 const jobs=['parts-index.json',...brands.map(b=>`https://raw.githubusercontent.com/commaai/opendbc/master/opendbc/car/${b}/fingerprints.py`)]
 const [cat,...feeds]=await Promise.all(jobs.map(async(url,i)=>{
 try{
 const r=await fetch(url,{cache:'no-store',signal:controller.signal,referrerPolicy:'no-referrer'})
 if(!r.ok)return null
 if(!i){const data=await r.json();return Array.isArray(data)?data:null}
 const body=await r.text()
 return body.includes('FW_VERSIONS')?firmwareMatches(body,q,brands[i-1]):null
 }catch{return null}
 }))
 clearTimeout(timer)
 if(!box.isConnected||box.dataset.token!==token)return
 const valves=(cat||offlineParts).filter(([v,ids])=>[v,...ids].includes(q)),mods=feeds.filter(Boolean).flat()
 const found=valves.length+mods.length
 box.innerHTML=`<h3>${q} · ${found?'Matches':'No exact match'}</h3>
 ${valves.map(([v,ids,m])=>`<strong>Standard ${escapeHTML(v)} · PCV valve</strong><p>${escapeHTML(ids.join(' / '))}<br>${escapeHTML(m)}</p>${ref(fieldUrls[1],'Standard illustrated guide')}`).join('')}
 ${mods.length?'<p>Module firmware references from comma.ai opendbc. These identifiers may differ from service part numbers.</p>'+mods.map(([name,url])=>ref(url,escapeHTML(name))).join('<br>'):''}
 ${found?'<p>Confirm fitment separately. Factory and batch origin remain open.</p>':'<p>Coverage is limited. Check the number or add evidence below.</p>'}
 <small>${cat?'Atlas catalog refreshed':'Offline catalog copy'} · ${feeds.filter(Boolean).length}/${brands.length} module lists reached · ${new Date().toLocaleTimeString()}</small>
 ${ref('https://www.google.com/search?q='+encodeURIComponent('"'+q+'" automotive part manufacturer'),'Search wider web')}
 <button class="secondary" onclick="copyAtlasLink('part=${q}',this)">Copy lookup link</button>`
}
function auditAtlas(){
 const valid=(lat,lon,y)=>Number.isFinite(lat)&&Math.abs(lat)<=90&&Number.isFinite(lon)&&Math.abs(lon)<=180&&Number.isInteger(y)&&y>0&&y<=2026
 const checks=[
 ['Vehicle and parts locations',sites,s=>valid(s[3],s[4],s[5])&&(s[6]==null||s[6]>=s[5]),10],
 ['Energy records',powerSites,s=>valid(s[1],s[2],s[3]),9],
 ['Stories',stories,s=>sites[s[3]]&&sites[s[4]],7],
 ['Maker entries',catalog,s=>s[2].length&&s[2].every(([a,b])=>Number.isInteger(a)&&(b==null||b>=a)),3]]
 return checks.map(([label,list,test,k])=>[label,list.length,list.filter(s=>{try{return test(s)&&/^https?:$/.test(new URL(s[k]).protocol)}catch{return false}}).length,list.filter(s=>s[k]?.includes('wikipedia.org')).length])
}
function dashboard12(){
 const repo='https://github.com/texasshine/automotive-atlas'
 return `<p>December 2026 · Seven energy records added</p>${menuItem('Texas 4680 cells','See the production evidence in Austin','energy(20)')}
 ${menuItem('Look up a part','Catalog numbers and live module references','partsPanel(true)')}
 <h3>Record checks</h3><small>Passed / total · Wikipedia as main link</small>
 ${auditAtlas().map(([name,total,ok,w])=>`<p>${name}<br><strong>${ok} / ${total}</strong> · ${w} Wikipedia</p>`).join('')}
 <p>Checks cover URL format, location coordinates and dates, maker periods or story endpoints. They cannot confirm link availability or historical accuracy.</p>
 <h3>Next research priorities</h3><p>1. Replace general lists with plant records.<br>2. Check closure dates and battery output against operator reports.<br>3. Match technician photos to documented lot codes.</p>
 <div class="refs">${ref(repo+'/blob/main/dist/Atlas-v12-research.md','Read the evidence log')} ${ref(repo+'/issues','Track requests')} ${ref(repo+'/issues/new?title=Atlas%20suggestion&body=Location%20or%20part%3A%0AChange%3A%0ASource%20URL%3A','Suggest a correction or feature')} ${ref(repo+'/commits/main/','Latest releases')}</div>`
}

