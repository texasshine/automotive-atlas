const fieldStart=sites.length,fieldUrls=["https://store.mopar.com/oem-parts/mopar-mopar-pcv-valve-68083202ac","https://www.smpcorp.com/media/5atd4kn2/air-management-emissions-systems-illustrated-parts-guide-2022.pdf#page=298","https://www.standardbrand.com/newsroom/product/smp-s-emission-control-program-expands/","https://www.smpcorp.com/our-company/our-facilities/","https://www.bosch.in/our-company/bosch-in-india/naganathapura/","https://www.bosch.in/media/our_company/shareholder_information/2025/bosch_ar_2024-25_cover_to_cover_interactive_0807_revised_v2.pdf#page=56","https://www.denso.com/th/en/about-us/company-information/sdm/","https://cdn.skfmediahub.skf.com/api/public/094d68bfdd2c09ef/pdf_preview_medium/094d68bfdd2c09ef_pdf_preview_medium.pdf#page=2"]
for(const [name,city,country,lat,lon,date,make,product,note,key,extra] of [
 [
  "SMP · Pelham Road",
  "Greenville",
  "United States",
  34.857,
  -82.235,
  2024,
  "Standard Motor Products, SMP",
  "Emissions components, injectors",
  "SMP lists engineering, testing and manufacturing at 5160 Pelham Road. The emissions program identifies this plant, but supplies no production code for this PCV valve.",
  2,
  3
 ],
 [
  "SMP · Independence",
  "Independence",
  "United States",
  37.22,
  -95.71,
  2024,
  "Standard Motor Products, SMP",
  "Sensors, switches, emissions components",
  "SMP describes both aftermarket and original equipment work at its Kansas operation. Its emissions program names this site alongside Greenville and Reynosa.",
  2,
  3
 ],
 [
  "SMP · Reynosa",
  "Reynosa",
  "Mexico",
  26.07,
  -98.3,
  2024,
  "Standard Motor Products, SMP",
  "Emissions components",
  "Standard lists Reynosa in its North American emissions network. A United States origin label points away from Mexican final manufacture for the featured sample.",
  2,
  3
 ],
 [
  "Bosch · Naganathapura",
  "Bengaluru",
  "India",
  12.875,
  77.664,
  1989,
  "Bosch",
  "Spark plugs, automotive filters, starter motors, alternators",
  "The plant dates to 1989. Bosch describes ignition and starting equipment in its site profile and documents filter production in its 2024–25 annual report.",
  4,
  5
 ],
 [
  "Siam Denso Manufacturing",
  "Chonburi",
  "Thailand",
  13.43,
  101,
  2026,
  "Denso, Siam Denso",
  "Diesel common rail systems",
  "Siam Denso identifies this Chonburi location as its Thai common rail production base. The date marks this review of its company profile.",
  6
 ],
 [
  "SKF · Airasca",
  "Airasca",
  "Italy",
  44.92,
  7.48,
  2021,
  "SKF",
  "Wheel hub bearings",
  "The 2021 Lloyd’s Register schedule lists Airasca as SKF facility 429. It records the plant’s scope during that certification period, which ended in 2023. Current output and individual part numbers need separate confirmation.",
  7
 ],
 [
  "SKF · Cajamar",
  "Cajamar",
  "Brazil",
  -23.38,
  -46.85,
  2021,
  "SKF",
  "Wheel hub bearings, tapered and cylindrical roller bearings",
  "The 2021 Lloyd’s Register schedule lists Cajamar as SKF facility 454. It records the plant’s scope during that certification period, which ended in 2023. Current output and individual part numbers need separate confirmation.",
  7
 ],
 [
  "SKF · Puebla",
  "Puebla",
  "Mexico",
  19.09,
  -98.21,
  2021,
  "SKF",
  "Wheel hub bearings, tapered roller bearings",
  "The 2021 Lloyd’s Register schedule lists Puebla as SKF facility 434. It records the plant’s scope during that certification period, which ended in 2023. Current output and individual part numbers need separate confirmation.",
  7
 ],
 [
  "SKF · Busan",
  "Busan",
  "South Korea",
  35.15,
  128.87,
  2021,
  "SKF",
  "Wheel hub bearings, suspension bearings",
  "The 2021 Lloyd’s Register schedule lists Busan as SKF facility 432. It records the plant’s scope during that certification period, which ended in 2023. Current output and individual part numbers need separate confirmation.",
  7
 ],
 [
  "SKF · Tudela",
  "Tudela",
  "Spain",
  42.06,
  -1.62,
  2021,
  "SKF",
  "Wheel hub bearings",
  "The 2021 Lloyd’s Register schedule lists Tudela as SKF facility 433. It records the plant’s scope during that certification period, which ended in 2023. Current output and individual part numbers need separate confirmation.",
  7
 ],
 [
  "SKF · Pune",
  "Pune",
  "India",
  18.64,
  73.79,
  2021,
  "SKF",
  "Wheel hub bearings, suspension bearings, belt tensioner units",
  "The 2021 Lloyd’s Register schedule lists Pune as SKF facility 295. It records the plant’s scope during that certification period, which ended in 2023. Current output and individual part numbers need separate confirmation.",
  7
 ]
]){
 const site=[name,city,country,lat,lon,date,null,make,product,note,fieldUrls[key]]
 const row={site,evidence:key===7?'Historical certificate 10338731 · 2021–2023':key===2?'SMP emissions program · February 2024':key===4?'Bosch site profile and annual report':'Denso company profile · reviewed 2026',secondURL:fieldUrls[extra]}
 partsBySite.set(sites.length,row);sites.push(site);parts.push(row)
}

const fieldFrames=[['smp','SMP mark'],['part','Molded number'],['box','Origin label'],['code','Side markings']]
function fieldPhoto(i){
 const [key,title]=fieldFrames[i],d=$('photoViewer')
 d.innerHTML=`<button class="close" aria-label="Close image" onclick="$('photoViewer').close()">×</button><img src="pcv-${key}.jpg" alt="${title}"><div class="frameNav"><button aria-label="Previous photo" onclick="fieldPhoto(${(i+3)%4})">‹</button>${i+1} / 4 · ${title}<button aria-label="Next photo" onclick="fieldPhoto(${(i+1)%4})">›</button></div>`
 if(!d.open)d.showModal()
}
const issueBase='https://github.com/texasshine/automotive-atlas/issues/new'
function contribute(label=''){
 return `<details class="report"><summary>Add a note or photo</summary><p>Open a public GitHub draft, describe what you saw and attach photos with the paperclip. Sign-in required. Nothing posts until you submit.</p>
 <p>Use your own photos. Remove location metadata and cover customer names, plates, VINs and work orders. Reports need review before they appear on the globe.</p>
 <label>Part number or site<input type="text" maxlength="90" value="${escapeHTML(label)}" placeholder="Brand and part number" oninput="prepReport(this)"></label>
 <a class="secondary" target="_blank" rel="noopener noreferrer" href="${escapeHTML(reportURL(label))}">Open GitHub draft ↗</a></details>`
}
function reportURL(label){
 return issueBase+'?'+new URLSearchParams({title:'Parts report · '+(label||'New observation'),body:`Part or site: ${label}\nObservation date and country of purchase:\nBrand and revision:\nCountry marked on box:\nMarks on part and lot code:\nWhat remains uncertain:\nObservation or correction:\nSource or photo (attach here):\n\nPlease exclude private information. Only attach photos you have permission to make public.`})
}
function prepReport(input){input.closest('details').querySelector('a').href=reportURL(input.value.trim())}
const partMatch=q=>{const t=foldName(q).replace(/[^a-z0-9]/g,'');return !!t&&['68083202ac','68083202ab','v500','mop68083202ac','mopar68083202ac','68083202ac001','smp','pcv','standardmotorproducts','mopar','pentastar','pcvvalve','standardv500','smpv500'].some(k=>k.includes(t))}
const caseCard=()=>`<button class="item traceCard" onclick="traceValve()"><small>Field record 001 · 4 photos</small>Mopar 68083202AC ↗<small>PCV valve · SMP mark · USA label</small></button>`
function traceValve(){
 stop();active=former=labels=originMode=true;story=selected=badgeFilter=-1
 setYear(2026)
 show('trace',`<div class="tag">Who made it? · 001</div><h2>Mopar 68083202AC</h2>
 <strong>PCV valve · 3.6 L V6</strong>
 <div class="fieldFrames">${fieldFrames.map(([key,title],i)=>`<button onclick="fieldPhoto(${i})"><img alt="${title}" src="pcv-${key}.jpg"><span>${title}</span></button>`).join('')}</div>
 <small>Photographed · One sample</small><p>The valve carries the Pentastar, 68083202AC and SMP. The box says Made in United States. February 13, 2026 is the packaging date.</p>
 <small>Supplier lead · Standard Motor Products</small><p>Standard lists V500 against 68083202AC and 68083202AB. That supports a replacement match. The supplier contract and internal specifications remain unverified.</p>
 <h3>Which plant?</h3><p>Both US pins are candidates. SMP names them in its emissions program. No published code ties this valve to either one. Reynosa also makes emissions parts, but the US label points away from Mexican final manufacture.</p>
 ${[0,1].map(k=>menuItem(sites[fieldStart+k][1],k?'Kansas · Candidate':'South Carolina · Candidate','visit('+(fieldStart+k)+')')).join('')}
 ${contribute('Mopar 68083202AC')}
 <button class="secondary" onclick="copyAtlasLink('part=68083202AC',this)">Copy record link</button>
 <div class="refs">${['Mopar catalog','Standard guide · V500, p. 298','Emissions network','Plant directory'].map((t,i)=>ref(fieldUrls[i],t)).join('')}</div>
 <button class="secondary" onclick="partsPanel(true)">All parts</button>`,true)
 setYear(2026);go(-89,36,4)
}
function partsPanel(reset=false){
 const prior=!reset&&$('component')?$('component').value:''
 if(reset){stop();active=former=true;setYear(2026);go(-36,30,1)}
 selected=story=-1;originMode=true;setYear(year)
 const shown=[...partsBySite.keys()].filter(i=>sites[i][5]<=year)
 refreshPane('parts',`<div class="tag">Parts · ${year}</div><h2>Who made it?</h2><button class="cpEntry" onclick="CarAtlas.start()">Where was my car made? →</button><br>
 <button class="secondary" onclick="bench13()">Browse mechanical parts</button> <button class="secondary" onclick="log13()">Field reports</button>
 <input onkeydown="if(event.key==='Enter'){event.preventDefault();runLookup()}" id="component"  type="search" aria-label="Find a part or plant" placeholder="Part #, brand, component or country" oninput="filterParts()" value="${escapeHTML(prior)}">
 <button class="cta" onclick="runLookup()">Experimental online lookup ↗</button>
 <small>12 Standard PCV valves + live module lists. Try 57114-TTA-J030.</small><div id="online" aria-live="polite"></div>
 <div id="caseResult">${caseCard()}</div>
 ${contribute(prior)}
 <div id="partTrails"><button class="secondary" onclick="energy()">Batteries &amp; mines →</button><button class="secondary" onclick="padOrigins()">Trace a brake pad →</button></div>
 <small id="partCount" aria-live="polite"></small>
 <div id="suppliers">${shown.map(i=>`<button class="item" data-site="${i}" onclick="visit(${i})">${escapeHTML(sites[i][0])}<small>${sites[i][1]} · ${sites[i][2]}</small><small>${escapeHTML(sites[i][8])}</small></button>`).join('')}</div>
 <p>Pins show documented product families. Years can refer to an opening or a source date. A plant listing alone cannot identify a batch.</p>
 <button class="secondary" onclick="home()">Return to vehicle plants</button>`,true)
 filterParts()
}
function filterParts(){
 $('online').dataset.token='';$('online').textContent=''
 const raw=$('component').value.trim(),q=foldName(raw).split(/\s+/),match=partMatch(raw)
 $('caseResult').hidden=!!raw&&!match
 $('partTrails').hidden=!!raw
 let n=0
 for(const b of $('suppliers').children){
 const s=sites[b.dataset.site],hay=foldName(s.slice(0,10).join(' '))
 b.hidden=!q.every(t=>hay.includes(t))
 if(!b.hidden)n++
 }
 $('partCount').textContent=n?n+' matching '+(n===1?'plant':'plants')+' · '+year:match?'Open the record above for plant leads.':'No plant match for '+year+'. Try a brand or add a report.'
 const input=panel.querySelector('.report input')
 input.value=raw;prepReport(input)
}

