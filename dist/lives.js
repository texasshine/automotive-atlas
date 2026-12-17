// The focus year selects the last milestone reached. Evidence is tied to each stop.
const editions=[
 ['twins','From Studebaker to Beetle',25,[
 [1949,'Two American beginnings','Workers in Forest, just outside Brussels, complete their first Studebaker. At Uitenhage, now Kariega, South Africans are already assembling Studebakers and Austins. Both plants will soon take a chance on the same small German car.','Studebaker','Studebaker & Austin',['be2','zaf1']],
 [1954,'The same bet, three years apart','A Beetle leaves the South African line on August 31, 1951. In 1954 Forest adds the same model. Independent assemblers can switch brands without moving a single building.','First Beetles','Beetles since 1951',['be2','za0']],
 [1970,'The customer buys the factory','Volkswagen takes over Forest in the year the plant builds its millionth Beetle. In South Africa it had already taken control of SAMAD in 1956. Contract customers have become owners.','Millionth Beetle','Under VW control',['be2','za0']],
 [1979,'The bronze Beetle','On January 18, a bronze Beetle heads straight to the museum. It is number 288,353 from Uitenhage. The model’s South African run is over, but the plant will go on to build millions more cars.','Volkswagen works','Last local Beetle',['be2','za1']],
 [2024,'A car for the world','Brussels builds the electric Q8 e-tron. At Kariega, almost four out of five cars are headed overseas. That demand stretches well beyond the number of people buying new cars in South Africa.','Q8 e-tron','Polo & Polo Vivo',['be2','study0']],
 [2025,'The last shift and a milestone','Assembly in Forest ends on February 28. A social plan covers about 3,000 employees. In November, Kariega celebrates its two millionth Polo. The same early product choices led to very different working lives.','Assembly ends','Two million Polos',['audi0','study2']]
 ]],
 ['andes','GM’s Andean closures',33,[
 [1975,'Two ways into assembly','Austin had licensed assembly in Bogotá in 1962. In Quito, OBB begins operations on October 1, 1975. The factories that GM eventually closes started on different paths.','Colmotores','OBB opens',['ec0']],
 [2024,'How empty was the line?','In April GM announces the end of manufacturing in both countries. Its figures show how much installed capacity was in use. In Quito the last scheduled truck is a D-Max. Parts support and sales can continue after the assembly jobs disappear.','9% in use','13% in use',['gm0','ec0','dmax3']]
 ]],
 ['baltic','The Finnish Porsche',30,[
 [1997,'A different kind of export','Porsche has built cars in Stuttgart since 1950. In Finland, a team that mastered Saab convertibles now takes on the Boxster. The Finns sell a service to another automaker, the ability to build its cars.','Porsche base','Boxster starts',['fin0']],
 [2005,'Two seats, two roofs','The fixed-roof Cayman joins the Boxster in Finland. On the map the arc represents a contract. It tells us who entrusted the work to whom, without tracing an individual car’s parts.','Porsche base','Cayman joins',['fin0']],
 [2013,'The next customer','Mercedes-Benz A-Class production starts in Uusikaupunki. A plant associated with Swedish convertibles and German sports cars has won another kind of work, building compact hatchbacks.','Porsche base','A-Class starts',['fi3']]
 ]]
]
const sourceNames={be2:'The Brussels Times',zaf1:'Volkswagen Africa',za0:'VW chronology',za1:'IOL Motoring',study0:'VW output report',study2:'VW Polo milestone',audi0:'Audi worker agreement',ec0:'GM Ecuador',gm0:'Reuters',dmax3:'El Universo',fin0:'Valmet timeline',fi3:'Valmet production history'}
function editionMenu(){
 return editions.map(([,name,r,steps],i)=>menuItem(name,stories[r].slice(3,5).map(k=>sites[k][1]).join(' ↔ ')+' · '+steps.length+' dates','factoryLives('+i+')')).join('')
}
function outputBar(label,value,caption,tint='var(--mint)'){
 return '<div class="measure"><div><strong>'+label+'</strong><span>'+caption+'</span></div><div class="rail"><div style="background:'+tint+';width:'+value+'%"></div></div></div>'
}
function outputChart(i,y){
 if(i===0&&y===2024)return '<h3>Kariega · 167,084 vehicles</h3>'+outputBar('Export · 131,485',131485/167084*100,'78.7%')+outputBar('Domestic · 35,599',35599/167084*100,'21.3%','var(--gold)')+'<p>Share of 2024 production by destination. Only the domestic count includes the Polo Vivo.</p>'
 if(i===0&&y===2025)return '<h3>Two million Polos · cumulative</h3>'+outputBar('Export · 1,407,160',70.358,'70.4%')+outputBar('Domestic · 592,840',29.642,'29.6%','var(--gold)')+'<p>Destination of the first two million Polos from Kariega, across all years up to this milestone.</p>'
 if(i===1&&y===2024)return '<h3>Capacity in use · April 2024</h3>'+outputBar('Colombia',9,'9%')+outputBar('Ecuador',13,'13%','var(--gold)')+'<p>Each track represents 100% of that operation’s capacity. The empty stretches show unused capacity. Plant sizes differ.</p>'
 return ''
}
function factoryLives(i=0,y,move=true){
 const [slug,name,r,steps]=editions[i],a=stories[r][3],b=stories[r][4]
 if(move){stop();quiet();active=former=links=labels=true}
 selected=-1;story=r;routeFilter=-1
 setYear(y??steps[0][0])
 const k=steps.findLastIndex(s=>s[0]<=year)
 const [date,heading,copy,l,rgt,refs]=steps[k]||[null,'Before this story begins','Select a date above or move the timeline forward.','','',[]]
 if(k<0)story=-1
 const keys=steps.map(([d],j)=>'<button aria-pressed="'+(j===k)+'" onclick="factoryLives('+i+','+d+')">'+d+'</button>').join('')
 const html=`<input type="hidden" id="editionId" value="${i}"><div class="tag">Factory lives · ${i+1} / ${editions.length}</div><h2>${name}</h2>
 <div class="steps">${keys}</div>
 <div class="duo">${[a,b].map((id,j)=>'<button onclick="visit('+id+')">'+sites[id][1]+' ↗<span>'+[l,rgt][j]+'</span></button>').join('')}</div>
 <h3>${date?date+' · ':''}${heading}</h3><p class="narrate">${copy}</p>
 ${outputChart(i,date)}
 <div class="row"><button class="cta" onclick="${k<steps.length-1?'factoryLives('+i+','+steps[k+1][0]+')':'factoryLives('+((i+1)%editions.length)+')'}">${k<steps.length-1?'Next · '+steps[k+1][0]:'Next story'} →</button>${listenButton()}</div>
 <h3>Evidence</h3><div class="refs">${refs.map(key=>ref(dispatchSources[key],sourceNames[key])).join(' ')} ${i===1?ref(sites[21][10],'Colmotores'):i===2?ref(sites[70][10],'Porsche'):''}</div>
 <p>The line connects the two places in this story. Dates mark selected events. Tap either city to visit its factory.</p>
 <button class="secondary" onclick="copyAtlasLink('lives=${slug}-${year}',this)">Copy this moment</button>
 <h3>Factory lives</h3>${editionMenu()}`
 if(kind==='lives'&&$('editionId')&&+$('editionId').value!==i)show('lives',html,true)
 else refreshPane('lives',html)
 if(move){
  panel.scrollTop=0
  let v=points[a].map((x,k)=>x+points[b][k]),m=Math.hypot(...v)
  go(Math.atan2(v[0],v[2])/rad,Math.asin(v[1]/m)/rad,min(7,.69/sqrt(1-m*m/4)))
 }
}
async function copyAtlasLink(hash,b){
 const url=/^story=/.test(hash)||(/^site=/.test(hash)&&Number(hash.slice(5))>=228)?new URL(hash.replace('=','-')+'.html',location.href).href:location.origin+location.pathname+'?v=16.1#'+hash
 try{await navigator.clipboard.writeText(url);b.textContent='Copied ✓'}catch{window.prompt('Copy Atlas link',url)}
}
function coverage(){
 stop();selected=story=-1
 const all=sites.map((_,i)=>i),linked=new Set(stories.flatMap(s=>s.slice(3,5)))
 const groups=[['Dated histories',i=>historyNotes[i]?.events?.length],['Archival images',i=>photos[i]],['Connection stories',i=>linked.has(i)],['Parts evidence',isPartsSite]]
 const rows=groups.map(([label,test],n)=>{
  const ids=all.filter(test)
  return '<details><summary>'+label+' · '+ids.length+' / '+all.length+'</summary>'+outputBar('Sites covered',100*ids.length/all.length,(100*ids.length/all.length).toFixed(1)+'%', ['var(--mint)','var(--gold)','#93c8ff','#d8a5ff'][n])+ids.map(siteResult).join('')+'</details>'
 }).join('')
 show('coverage',`<div class="tag">The Mechanical Archive · v16.1</div><h2>Atlas dashboard</h2>${menuItem('US manufacturing','Browse by state · All years','stateDesk()')}<div class="refs"><a href="library.html">Field guide · Read and share ↗</a></div>${makerAudit14()}${checks13()}${dashboard12()}
 <p>${all.length} locations in ${atlasCountries.length} countries. These counts measure the collection. A missing pin can mean a gap in our research.</p>
 <button class="cta" onclick="countriesPanel()">Explore by country</button>
 <h3>Explore the collection</h3>${menuItem('Who made it?','Parts search · Technician photos and reports','partsPanel(true)')}<h3>Other layers</h3>${menuItem('Batteries & mines',powerSites.length+' records · '+new Set(powerSites.map(a=>a[5])).size+' countries · separate map layer','energy()')}<h3>Family histories</h3>${menuItem('Family trees',familyBooks.length+' histories · '+familyTotal+' events','trees()')}
 ${menuItem('After the last shift','Jobs, recovery and plant utilisation','payroll()')}
 ${menuItem('Photographic archive',photoCount+' images, including '+newFrames.length+' additions','gallery()')}
 <details><summary>${228-fieldStart} locations from v11</summary>${all.slice(fieldStart,228).map(siteResult).join('')}</details>
 <h3>What’s documented?</h3><p>Open a category to see the sites. A location can appear in several categories.</p>${rows}
 ${menuItem('Automaker directory',catalog.length.toLocaleString('en-US')+' names across all years','autoList(true)')}
 ${menuItem('Mapped connections',stories.length+' stories','connectionsList()')}
 <div class="refs">${ref('https://github.com/texasshine/automotive-atlas/blob/main/dist/Atlas-v11-research.md','Parts research notes')} ${ref('https://github.com/texasshine/automotive-atlas/blob/main/dist/Atlas-v9-research.md','Read the v9 research notes')}</div>
 <h3>Research gaps</h3>
 ${groups.slice(0,3).map(([label,test])=>{const ids=all.filter(i=>!test(i));return '<details><summary>'+label+' missing · '+ids.length+'</summary>'+ids.map(button).join('')+'</details>'}).join('')}
 <button class="secondary" onclick="about()">Method and sources</button>`,true)
}

