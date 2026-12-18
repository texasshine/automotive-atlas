let tall=false,openedByDrag=false,originMode=false,lastBook='',sortMarket='',impactTab='people',readerId=0
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function resizeSheet(full){
 tall=!!full;panel.classList.toggle('full',tall);panel.style.height='';dirty=true
 if($('expand')){$('expand').textContent=tall?'Half view':'Full view';$('expand').setAttribute('aria-expanded',tall)}
}
function dragBar(){
 let initial,prior,startX
 const bar=$('pull')
 if(!bar)return
 bar.onpointerdown=e=>{if(e.target.closest('button'))return;startX=e.clientX;initial=e.clientY;prior=panel.offsetHeight;bar.setPointerCapture(e.pointerId);panel.classList.add('moving')}
 bar.onpointermove=e=>{if(initial==null)return;panel.style.height=clamp(prior+initial-e.clientY,58,innerHeight)+'px'}
 bar.onpointercancel=()=>{initial=null;panel.classList.remove('moving');resizeSheet(tall)}
 bar.onpointerup=e=>{if(initial==null)return;let d=e.clientY-initial;initial=null;panel.classList.remove('moving');panel.style.height=''
 if(e.clientX-startX>max(66,abs(d)*1.8))return paneBackStep()
 if(d>50&&(!tall||d>innerHeight*.63)){hide();return}resizeSheet(abs(d)<10?!tall:d<0)}
}
function barHTML(){return '<div id="pull"><button id="paneBack" onclick="paneBackStep()"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 4l-6 6 6 6"/></svg>Back</button><button id="expand" onclick="resizeSheet(!tall)">Full view</button><span aria-label="Drag reader up or down"></span><button aria-label="Close reader" onclick="hide()">'+icon('close')+'</button></div>'+(['energy','genealogy','lives','industry','automakers','parts','owners','birth'].includes(kind)?'<div id="readerTime"><b id="sheetY">'+year+'</b><input type="range" aria-label="Reader year" min="1880" max="2026" value="'+year+'" oninput="selectAtlasYear(+this.value)"></div>':'')}
function slipAway(){
 if(panel.hidden)return
 openedByDrag=true;prev=kind;panel.hidden=true;quiet();dirty=true
}
function resume(){
 if(!openedByDrag)return false
 openedByDrag=false;panel.hidden=false;resizeSheet(false)
 if(kind==='engine')engine()
 return true
}
function refreshPane(mode,html){
 const pos=panel.scrollTop,focus=panel.contains(document.activeElement)?document.activeElement.id:''
 if(kind===mode&&!panel.hidden&&panel.querySelector('.pad')){
 panel.querySelector('.pad').innerHTML=html;panel.scrollTop=pos
 if(focus&&$(focus))$(focus).focus({preventScroll:true})
 }else show(mode,html,true)
}
function selectAtlasYear(y){stop();slide(y)}
function frameNav(i,n,full){
 const count=photoSets.get(i).length
 const next=k=>full?`openPhoto(${i},${k})`:`this.closest('figure').outerHTML=asset(${i},${k})`
 return count<2?'':`<div class="frameNav"><button aria-label="Previous image" ${n?`onclick="${next(n-1)}"`:'disabled'}>‹</button><span>${n+1} / ${count}</span><button aria-label="Next image" ${n<count-1?`onclick="${next(n+1)}"`:'disabled'}>›</button></div>`
}
function asset(i,n=0){
 const item=photoSets.get(i)?.[n];if(!item)return ''
 const [title,src,by,lic,url,caption,path]=item
 return `<figure><button aria-label="View image · ${escapeHTML(caption)}" onclick="openPhoto(${i},${n})"><img src="${path||'images/'+i+'.jpg'}" alt="${escapeHTML(caption)}" loading="lazy" decoding="async"></button>
 ${frameNav(i,n,false)}
 <figcaption>${escapeHTML(caption)}<details><summary>Credit &amp; source</summary>${ref(src,escapeHTML(title))} · ${escapeHTML(by)} · ${url?ref(url,escapeHTML(lic)):escapeHTML(lic)}${path?'':' · Resized for the Atlas.'}</details></figcaption></figure>`
}
function openPhoto(i,n=0){
 const [title,src,by,lic,url,caption,path]=photoSets.get(i)[n],d=$('photoViewer')
 d.innerHTML=`<button class="close" aria-label="Close image" onclick="$('photoViewer').close()">×</button><img alt="${escapeHTML(caption)}" src="${path||'images/'+i+'.jpg'}">${frameNav(i,n,true)}<p>${escapeHTML(caption)}<br>${escapeHTML(by)} · ${url?ref(url,escapeHTML(lic)):escapeHTML(lic)} · ${ref(src,'Original file')}</p>`
 if(!d.open)d.showModal()
}
function gallery(){
 stop();selected=story=-1
 const ids=new Set([205,79,116,117,121,84,210,113,1,...photoSets.keys()])
 show('gallery',`<div class="tag">Photographic archive</div><h2>From the factory floor</h2><p>${photoCount} images across ${photoSets.size} sites. Use the arrows to compare views, or tap a picture to open the full frame.</p>`+[...ids].map(i=>'<section>'+asset(i)+button(i)+'</section>').join(''),true)
}

function eventsHTML(i){
 let entry=historyNotes[i]
 if(!entry)return ''
 return '<h3>Through the years</h3><div class="chronicle">'+entry.events.map(([y,s])=>'<section><b>'+y+'</b><p class="narrate">'+escapeHTML(s)+'</p></section>').join('')+'</div><div class="refs">'+entry.links.map(([n,u])=>ref(u,escapeHTML(n))).join('')+'</div>'
}
function originHTML(i){
 let p=partsBySite.get(i)
 if(!p)return ''
 return `${i===fieldStart||i===fieldStart+1?caseCard():''}${contribute(sites[i][0])}<div class="proof"><small>Production evidence</small><p>${escapeHTML(p.evidence)}</p>${ref(p.site[10],'Manufacturing source')} ${p.secondURL?' · '+ref(p.secondURL,'Additional reference'):''}<p>A brand may source from several plants. For a specific box, compare the stamped country of origin and lot code with the manufacturer’s records.</p><button class="secondary" onclick="partsPanel()">All parts factories</button></div>`
}
const lifeAt=y=>catalog.filter(a=>a[2].some(([start,end])=>start<=y&&(!end||end>=y)))
function spans(a){return a[2].map(([s,e])=>s+'–'+(e||'present')).join(' · ')}
function brandLine(a){
 const i=makes.findIndex(m=>m.toLowerCase()===a[0].toLowerCase())
 const name=escapeHTML(a[0])
 const title=i>=0?`<button onclick="footprint(${i})">${name}</button>`:`<b>${name}</b>`
 const related=familyBooks.map((b,n)=>b.names.some(v=>foldName(v)===foldName(a[0]))?`<button class="atYear" onclick="openTree(${n},${year})">${escapeHTML(b.title)} · Tree ↗</button>`:'').join('')
 return `<div class="directoryRow"><div>${title}<small>${escapeHTML(a[1])} · ${spans(a)}</small>${makerNotes14.has(a)?'<small>Evidence · '+escapeHTML(makerNotes14.get(a))+'</small>':''}${related}</div>${ref(a[3],'Source')}</div>`
}
function autoList(reset=false){
 if(reset){stop();selected=story=-1}
 let roster=lifeAt(year),start=roster.filter(a=>a[2].some(r=>r[0]===year)),end=roster.filter(a=>a[2].some(r=>r[1]===year)),choices=shares.filter(t=>t.year===year),item=choices.find(t=>t.market===sortMarket)||choices[0]
 let available=[...new Set(shares.map(t=>t.year))].sort((a,b)=>b-a)
 let older=available.find(y=>y<year),later=available.filter(y=>y>year).at(-1)
 let panelText=`<div class="tag">Automakers · ${year}</div><h2>${roster.length} recorded names</h2>
 <button class="secondary" onclick="trees()">Family trees</button> <button class="secondary" onclick="countriesPanel()">Countries &amp; models</button><p>Slide the year to watch marques enter and leave the directory. Counts mix companies and badges. Years may reflect formation, production or brand use. This is a curated directory.</p>
 <div class="row"><button class="secondary" onclick="selectAtlasYear(${year-1})" ${year===1880?'disabled':''}>Previous year</button><button class="secondary" onclick="selectAtlasYear(${year+1})" ${year===2026?'disabled':''}>Next year</button></div>
 <button class="secondary" onclick="yearCard()">Share this year</button>
 <div class="entries">${start.length?'<p><b>First recorded</b> '+start.map(a=>escapeHTML(a[0])).join(', ')+'</p>':''}${end.length?'<p><b>Last recorded</b> '+end.map(a=>escapeHTML(a[0])).join(', ')+'</p>':''}</div>
 <h3>Market leaders</h3>
 ${choices.length>1?'<select aria-label="Market" onchange="sortMarket=this.value;autoList()">'+choices.map(c=>'<option '+(c===item?'selected':'')+'>'+escapeHTML(c.market)+'</option>').join('')+'</select>':''}
 ${item?shareChart(item):'<p>No verified ranking for '+year+'. Select a measured year below. Missing shares are unknown.</p>'}
 ${!item&&(older||later)?'<button style="margin-bottom:12px" class="cta" onclick="selectAtlasYear('+(older||later)+')">See rankings for '+(older||later)+'</button>':''}
 <select aria-label="Jump to a measured year" onchange="if(this.value)selectAtlasYear(+this.value)"><option value="">All measured years</option>${available.map(y=>'<option value="'+y+'">'+y+' · '+shares.filter(a=>a.year===y).map(a=>escapeHTML(a.market)).join(' / ')+'</option>').join('')}</select>
 <h3>Marques in ${year}</h3><p>Alphabetical within the documented sample. Dates may track a company, badge or product. Wikipedia contributors · CC BY-SA 4.0. Dates represent recorded spans and may include production interruptions. Names without share data remain unranked.</p>
 <input type="search" id="names" aria-label="Filter automakers" placeholder="Filter by name or country" oninput="filterNames()"><div id="roster">${roster.map(brandLine).join('')||'<p>No entries recorded yet.</p>'}</div>`
 let query=$('names')?.value
 refreshPane('automakers',panelText);if(query){$('names').value=query;filterNames()}
}
function filterNames(){for(let child of $('roster').children)child.hidden=!foldName(child.textContent).includes(foldName($('names').value))}
function shareChart(t){
 let rows=t.rows.slice().sort((a,b)=>b[1]-a[1])
 return `<p>${escapeHTML(t.market)} · ${escapeHTML(t.metric)}</p><div class="ranking">${rows.map(([m,v])=>'<div><span>'+escapeHTML(m)+'</span><b>'+v+'%</b><div><i style="width:'+100*v/rows[0][1]+'%"></i></div></div>').join('')}</div><p>${ref(t.url,escapeHTML(t.source))}</p>`
}
async function yearCard(){
 const y=year,life=lifeAt(y),t=shares.find(s=>s.year===y&&s.market===sortMarket)||shares.find(s=>s.year===y),canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1350;let c=canvas.getContext('2d')
 c.fillStyle='#071823';c.fillRect(0,0,1080,1350)
 let photo=new Image();photo.src='coupe.svg';await photo.decode();c.drawImage(photo,0,0,1080,529)
 const write=(s,y,size,col='#eef7f6')=>{c.font='740 '+size+'px M, sans-serif';c.fillStyle=col;c.fillText(s,65,y,950)}
 write('THE AUTOMOTIVE ATLAS     /     THE MECHANICAL ARCHIVE',598,27,'#76edd1');write('The world in '+y,712,88)
 write(life.length+' automaker names in the archive that year',785,36)
 if(t){write(t.market+' · '+t.metric,872,29,'#ffbf79');t.rows.slice().sort((a,b)=>b[1]-a[1]).slice(0,4).forEach(([m,v],i)=>write((i+1)+'    '+m+'    '+v+'%',956+i*78,47));write('Source · '+t.source,1290,24)}
 else{write('From the directory',880,34,'#ffbf79');life.slice(0,5).forEach(([name,country],i)=>write(name+' · '+country,948+i*73,41))}
 let file=new File([await new Promise(r=>canvas.toBlob(r))],'Automotive-Atlas-'+y+'.png',{type:'image/png'})
 try{if(navigator.canShare?.({files:[file]}))await navigator.share({title:'The world in '+y,files:[file]});else{let link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)}}catch(e){if(e.name!=='AbortError')window.open(canvas.toDataURL())}
}
function padOrigins(){
 stop();originMode=true;active=true;selected=story=-1;setYear(2026)
 show('partsStory',`<div class="tag">Follow the part · EBC</div><h2>One brake pad, two factories</h2><p>Look at a brake pad from the side. The metal plate and the friction material have separate production histories.</p><svg style="width:100%;height:auto" viewBox="0 0 330 185" role="img" aria-label="Separated steel backing plate and friction material"><g stroke="#869eaa" stroke-dasharray="3 4"><path d="M54 50V120M265 50V120"/></g><path fill="#9faeba" d="M30 36H50L74 19H250L280 36H300V59H270L256 69H67L54 59H30Z"/><path fill="#42586a" d="M30 54H55L67 64H257L270 54H300V60H271L257 71H66L53 60H30Z"/><g fill="#0a1821"><circle cx="40" cy="45" r="5"/><circle cx="290" cy="45" r="5"/></g><path fill="#a17356" d="M57 112L76 93H252L272 112V151H57Z"/><path fill="#dea67a" d="M57 112L76 93H252L272 112V143H57Z"/><path stroke="#442b22" stroke-width="6" d="M165 93V151"/><g font-size="14" fill="#ecf4f8" text-anchor="middle"><text x="165" y="12">Steel backing plate</text><text x="165" y="175">Friction material</text></g></svg>
 ${[8,9].map(k=>'<h3>'+parts[k].site[1]+'</h3><p>'+parts[k].site[9]+'</p>'+ref(parts[k].site[10],'EBC production notes')+button(sites.indexOf(parts[k].site))).join('')}
 <p>These sources identify manufacturing steps. They cannot trace an individual pad without a matching lot or part record.</p><button class="secondary" onclick="partsPanel(true)">All suppliers</button>`,true)
 go(-1.7,51.9,23)
}
function openBookmark(){
 let h=location.hash.slice(1),[type,s]=h.split('='),n=Number(s)
 if(h==='ferrari')vehicleBooks.open(makes.indexOf('Ferrari'));else if(type==='car')CarAtlas.open(s);else if(type==='year'&&Number.isInteger(n)&&n>=1880&&n<=2026){setYear(n);autoList(true)}
 else if(type==='site'&&Number.isInteger(n)&&sites[n])visit(n)
 else if(type==='country'&&s){try{const index=atlasCountries.findIndex(c=>foldName(c)===foldName(decodeURIComponent(s)));if(index>=0)countryPane(index)}catch{}}
 else if(h==='batteries')energy()
 else if(type==='battery'&&Number.isInteger(n)&&powerSites[n])energy(n)
 else if(h==='trees')trees()
 else if(type==='tree')treeBookmark(s)
 else if(h==='work'||(type==='work'&&Number.isInteger(n)&&n>=0&&n<=2))payroll(n||0)
 else if(h==='coverage'||h==='dashboard')coverage()
 else if(type==='story'&&Number.isInteger(n)&&stories[n])readStory(n)
 else if(type==='lives'||h==='lives'){
  const [slug,date]=(s||'twins').split('-'),idx=editions.findIndex(e=>e[0]===slug)
  if(idx>=0)factoryLives(idx,Number.isInteger(+date)&&+date>=1880&&+date<=2026?+date:undefined)
 }
 else if(h==='usa')stateDesk();else if(h==='countries')countriesPanel()
 else if(h==='connections')connectionsList()
 else if(h==='photos')gallery()
 else if(type==='part'&&['68083202ac','68083202ab','v500'].includes(s.toLowerCase()))traceValve()
 else if(type==='part'&&s&&/^[a-zA-Z0-9-]{4,32}$/.test(s)){partsPanel(true);$('component').value=s;filterParts();runLookup()}
 else if(h==='parts')partsPanel(true)
 else if(h==='brakes')padOrigins()
 else if(h==='impact')industry()
}

// Country pages group the vehicles built here separately from marques based here.
const atlasCountries=[...new Set(sites.map(a=>a[2]))].sort((a,b)=>a.localeCompare(b,'en'))
const foldName=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const countryIds=c=>sites.map((a,i)=>i).filter(i=>sites[i][2]===c).sort((a,b)=>sites[a][5]-sites[b][5])
function siteResult(i){
 const a=sites[i],span=a[6]?a[5]+'–'+a[6]:'From '+a[5]
 return '<button class="item" onclick="visit('+i+')"><b>'+span+'</b>'+escapeHTML(a[0])+'<small>'+escapeHTML(a[1]+' · '+a[2])+'</small><small style="color:var(--mint)">'+escapeHTML(a[7])+'</small><small>'+escapeHTML(a[8])+'</small></button>'
}
function countriesPanel(){
 stop();selected=story=-1
 show('countries',`<div class="tag">Factory directory · All eras</div><h2>Countries &amp; models</h2>
 <p>${sites.length-parts.length} vehicle sites and ${parts.length} parts plants across ${atlasCountries.length} countries.</p>
 <button class="cta" onclick="countryPane(${atlasCountries.indexOf('New Zealand')})">Visit New Zealand</button> <button class="secondary" onclick="coverage()">New locations</button>
 <input type="search" id="countrySearch" oninput="matchPlaces()" aria-label="Search countries, makers and models" placeholder="Try Korea, Škoda or Corolla">
 <h3 id="placeCount">All countries</h3><div id="placeList"></div>`,true)
 matchPlaces()
}
function matchPlaces(){
 const q=foldName($('countrySearch').value),terms=q.split(/\s+/)
 const hits=atlasCountries.map((name,i)=>{
  let ids=countryIds(name),direct=foldName(name).includes(q)
  let found=direct?ids:ids.filter(j=>{const text=foldName([0,1,2,7,8].map(k=>sites[j][k]).join(' '));return terms.every(t=>text.includes(t))})
  if(!found.length)return ''
  let info=direct?ids.length+(ids.length===1?' site':' sites')+' · '+sites[ids[0]][5]+' onward':found.length+' matching '+(found.length===1?'site':'sites')
  return menuItem(escapeHTML(name)+' ↗',info,'countryPane('+i+')')+(direct?'':found.map(siteResult).join(''))
 }).filter(Boolean)
 $('placeCount').textContent=hits.length+(hits.length===1?' country':' countries')
 $('placeList').innerHTML=hits.join('')||'<p>No matches in the mapped collection. Try a model family or a city.</p>'
}
function countryPane(id){
 const name=atlasCountries[id];if(!name)return
 stop();selected=story=badgeFilter=-1;originMode=false;active=former=labels=true
 const ids=countryIds(name),vehicles=ids.filter(i=>!isPartsSite(i)),suppliers=ids.filter(isPartsSite)
 originMode=!vehicles.length
 const local=catalog.filter(a=>a[1]===name)
 const years=year<sites[ids[0]][5]?sites[ids[0]][5]:year
 setYear(years)
 const brandNames=[...new Set(vehicles.flatMap(i=>badges[i]))].sort()
 show('nation',`<div class="tag">Factory directory · All eras</div><h2>${escapeHTML(name)}</h2>
 <small>${vehicles.length} vehicle ${vehicles.length===1?'site':'sites'} · ${suppliers.length} parts ${suppliers.length===1?'plant':'plants'}${brandNames.length?' · '+brandNames.length+' names':''}</small>
 ${name==='New Zealand'?'<p>Follow a Czech family car into an Auckland farm vehicle, then discover what happened at Thames when local assembly ended.</p><button class="cta" onclick="tour('+(nzTour)+',0)">Tour all eight sites</button>':''}
 <div class="row"><button class="secondary" onclick="countriesPanel()">All countries</button><button class="secondary" onclick="shareCountry(${id},this)">Copy country link</button></div>
 <p>Map year · ${year}. The list covers all eras. Dates follow the documented production chapter and may include pauses. An open date means no end was recorded.</p>
 ${local.length?'<details><summary>Homegrown names · '+local.length+'</summary><p>Companies and marques recorded here, including those awaiting a factory location.</p>'+local.map(brandLine).join('')+'</details>':''}
 ${vehicles.length?'<h3>Factories &amp; models</h3>'+vehicles.map(siteResult).join(''):''}
 ${suppliers.length?'<h3>Parts plants</h3>'+suppliers.map(siteResult).join(''):''}`,true)
 const sum=ids.reduce((v,i)=>v.map((x,k)=>x+points[i][k]),[0,0,0]),mid=sum.map(x=>x/Math.hypot(...sum))
 const extent=Math.max(...ids.map(i=>Math.acos(clamp(points[i].reduce((v,x,k)=>v+x*mid[k],0),-1,1))))
 go(Math.atan2(mid[0],mid[2])/rad,Math.asin(mid[1])/rad,clamp(.72/Math.sin(Math.min(extent,PI/2)),1,14))
}
async function shareCountry(i,b){
 const link=location.origin+location.pathname+'#country='+encodeURIComponent(atlasCountries[i])
 try{await navigator.clipboard.writeText(link);b.textContent='Copied ✓'}catch{window.prompt('Copy country link',link)}
}

const makerReview14=[["Acura",1986,1986,"1986 US introduction on March 27","https://hondanews.com/en-US/releases/release-487e523ff3f37ed5d3da7a004c34caa9-1986-acura-introduction?downloadUrl=%2Fen-US%2Freleases%2Frelease-487e523ff3f37ed5d3da7a004c34caa9%2Fdownload&la=1"],["BMW",1929,1929,"1929 BMW car debut","https://newsroom.bmwgroup.com/global/80-years-of-bmw-car-production-the-origins-of-efficientdynamics"],["Buick",1903,1904,"1904 Model B offered for sale in Flint","https://www.gm.com/heritage/collection/buick/1905-buick-model-c"],["Cadillac",1902,1902,"1902 Cadillac Automobile Company formed","https://www.gm.com/content/dam/company/no_search/heritage-archive-docs/vehicle-information-kits/cadillac/1934_Cadillac_V16_VVI.pdf#page=125"],["Chevrolet",1911,1911,"1911 incorporation on November 3","https://media.gm.com/content/dam/Media/images/Shared/Banner/Chevrolet/2011/110930_CH_CENT_Newspaper_Schweiz_RZ_low.pdf#page=3"],["Chrysler",1925,1924,"1924 Chrysler Six debut","https://www.stellantis.com/content/dam/stellantis-corporate/news/press-releases/2025/june/06-06-25/en/EN-20250606-Chrysler-Birthday.pdf#page=3"],["Dodge",1914,1914,"1914 first Dodge automobile","https://www.media.stellantis.com/br-pt/ram/press/ram-celebra-nome-que-se-tornou-sinonimo-de-picape"],["Edsel",1958,1957,"1957 public introduction on September 4. Ford announced withdrawal on November 19, 1959. The last model year was 1960","https://findingaids.thehenryford.org/xtf/data/pdf/19_AdvertisementCollection.pdf#page=42"],["Ferrari",1947,1947,"1947 first Ferrari 125 S","https://cdn.ferrari.com/cms/network/media/pdf/cos_ferrari_inizio_celebrazioni_70_anni_eng.pdf#page=1"],["Ford",1903,1903,"1903 first Model A sale","https://www.thehenryford.org/collections/explore/popular-research-topics/ford-motor-co-chronology-1903-2003"],["Genesis",2015,2015,"2015 independent brand launch","https://newsroom.genesis.com/closing-the-loop-with-circular-interior-materials/"],["Honda",1963,1963,"1963 T360 mini truck entered production","https://global.honda/en/RandD/about/history/"],["Hyundai",1967,1968,"1968 Cortina assembly at Ulsan under agreement with Ford. Hyundai dates its founding to 1967","https://www.hyundai.com/worldwide/en/footer/corporate/vehicle-history/1960/cortina"],["Infiniti",1989,1989,"1989 Q45 debut","https://www.infinitiusa.com/infiniti-news/30th-anniversary/infiniti-history-timeline.html"],["Kia",1962,1962,"1962 K-360 three-wheel truck","https://org-worldwide.kia.com/en/brand/our-brand/heritage/vehicles/k-360"],["Lamborghini",1963,1964,"1964 public presentation of the first production model, the 350 GT","https://www.lamborghini.com/en-en/history/milestones"],["Lexus",1989,1989,"1989 LS 400 introduction","https://pressroom.lexus.com/new-lexus-ls-flagship-sedan-to-debut-2017-naias/"],["Lincoln",1917,1920,"1920 debut of Lincoln automobiles","https://www.thehenryford.org/collections/explore/sets/detail/landmark-lincolns"],["Lucid",2021,2021,"2021 first customer deliveries in October","https://ir.lucidmotors.com/static-files/29c93457-2abb-4113-a90d-26d09f4fcaf5#page=11"],["Mazda",1931,1931,"1931 Mazda-GO commercial three-wheeler","https://www.mazda.com/en/about/history/mark/"],["Porsche",1948,1948,"1948 road approval for the first Porsche 356","https://newsroom.porsche.com/christophorus/en/2023/406/dossier-75-years-porsche.html"],["Rivian",2021,2021,"2021 first deliveries","https://www.sec.gov/ixviewer/ix.html?doc=%2FArchives%2Fedgar%2Fdata%2F1874178%2F000187417823000009%2Frivn-20221231.htm"],["Scion",2003,2003,"2003 brand establishment. Toyota announced the transition in 2016","https://pressroom.toyota.com/scion-transition-toyota/"],["Subaru",1958,1958,"1958 launch of the Subaru 360","https://www.subaru.co.jp/press/file/uploads/news-en/en_2016_0808_1.pdf#page=1"],["Suzuki",1955,1955,"1955 Suzulight launch","https://www.globalsuzuki.com/ir/library/annualreport/pdf/2012/2012-1.pdf#page=3"],["Tesla",2008,2008,"2008 Roadster introduction","https://www.sec.gov/Archives/edgar/data/1318605/000119312512407570/d411968d424b5.htm"],["Volvo",1927,1927,"1927 first series-built Volvo on April 14","https://www.volvocars.com/us/media/models/ov4/1927/"]]
const makerNotes14=new Map()
const edselMuseum='https://www.thehenryford.org/collections/explore/artifact/441027'
for(const [name,old,first,note,url] of makerReview14){
 const a=catalog.find(r=>r[0]===name)
 if(!a||a[2][0][0]!==old)continue
 a[2][0][0]=first
 if(name==='Edsel')a[2][0][1]=1959
 a[3]=url
 makerNotes14.set(a,note)
}
function makerAudit14(){
 const rows=makerReview14.map(([name,old,first,note,url])=>`<section><b>${escapeHTML(name)}</b><p>${escapeHTML(note)}.</p>${first!==old?`<small>Previous start ${old}${name==='Edsel'?' · Previous end 1960':''}</small>`:''}${ref(url,'Record · '+name)} ${name==='Edsel'?ref(edselMuseum,'Model year'):''}</section>`).join('')
 const seen=new Set(),overlaps=[],duplicates=[]
 for(const [name,country,spans] of catalog){
 const key=name+'|'+country
 if(seen.has(key))duplicates.push(name)
 seen.add(key)
 const periods=spans.slice().sort((a,b)=>a[0]-b[0])
 if(periods.some(([y],i)=>i&&y<=(periods[i-1][1]??Infinity)))overlaps.push(name)
 }
 return `<details><summary>Automaker review · ${makerNotes14.size} of ${catalog.length}</summary><p>Six start dates changed. Edsel’s final year now follows the withdrawal announcement. Dates describe the event named in each entry. A reviewed start does not establish continuous production.</p><small>Directory checks · ${duplicates.length} repeated name and country pairs · ${overlaps.length} entries with overlapping periods</small><div class="chronicle">${rows}</div></details>`
}
