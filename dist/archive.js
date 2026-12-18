const readList=k=>{try{return JSON.parse(localStorage.getItem('atlas.'+k))||[]}catch{return []}}
let seen=new Set(readList('seen')),saved=new Set(readList('saved')),persistent=true
let trip=-1,stage=0,speaking=null,round=[],score=0,question=0,answered=false
const stamp=i=>{let a=sites[i];return '<span class="stamp"><b>'+a[1]+'</b><em>'+a[5]+'</em>'+a[2]+'</span>'}
function persist(){try{localStorage.setItem('atlas.seen',JSON.stringify([...seen]));localStorage.setItem('atlas.saved',JSON.stringify([...saved]))}catch{persistent=false}}
function mark(i){seen.add(i);persist()}
function fav(i,btn){if(saved.has(i))saved.delete(i);else saved.add(i);persist();btn.textContent=saved.has(i)?'Saved ✓':'Save site';btn.setAttribute('aria-pressed',saved.has(i))}
function quiet(){if(speaking){speaking=null;speechSynthesis.cancel();let l=panel.querySelector('[onclick="listen(this)"]');if(l)l.textContent='Listen'}}
function listen(btn){
 if(speaking){quiet();btn.textContent='Listen';return}
 let voice=new SpeechSynthesisUtterance([...panel.querySelectorAll('h2,p.narrate')].map(el=>el.textContent).join('. '));voice.lang='en-US';voice.rate=.94;btn.textContent='Stop audio';speaking=voice
 voice.onend=()=>{if(speaking===voice){btn.textContent='Listen';speaking=null}}
 voice.onerror=()=>{if(speaking===voice){btn.textContent='Voice unavailable';speaking=null}}
 speechSynthesis.speak(voice)
}
const listenButton=()=>('speechSynthesis'in window?'<button class="secondary" onclick="listen(this)">Listen</button>':'')
function openArchive(){
 stop();story=selected=trip=-1;show('archive',`<div class="tag">The Mechanical Archive</div><h2>Choose a rabbit hole</h2><button class="cpEntry" onclick="CarAtlas.start()">Where was my car made? →</button><div class="refs"><a href="library.html">Field guide ↗</a></div><button class="secondary" onclick="stateDesk()">US census · 50 states</button>
 ${menuItem('Family trees',familyBooks.length+' histories · '+familyTotal+' turning points','trees()')}
 ${menuItem('After the last shift','What happened to the jobs?','payroll()')}
 <button class="feature" onclick="vanished()"><img src="coupe.svg" alt=""><span>Last off the line<small>18 marque stories</small></span></button>
 <div class="row"><button class="secondary" onclick="passport()">Visited sites · ${seen.size}</button><button class="secondary" onclick="randomSite()">Surprise me</button></div>
 ${menuItem('Factory lives','Compare two factories through time.','factoryLives()')}
 ${menuItem('Atlas dashboard','New locations, records and research gaps.','coverage()')}
 ${menuItem('Countries & models',atlasCountries.length+' countries · Visit New Zealand and beyond','countriesPanel()')}
 ${menuItem('Factory photographs',photoCount+' images · View the collection.','gallery()')}
 ${menuItem('Automakers by year','Active names and published market shares.','autoList(true)')}
 ${menuItem('Aftermarket origins','Trace components to their production site.','partsPanel(true)')}
 ${menuItem('Manufacturer index','Trace a badge across factories and continents.','makers()')}
 ${menuItem('Badge detective','Five clues. How well do you know your cars?','startQuiz()')}
 ${menuItem('Under the hood','Run a four-stroke engine, one stroke at a time.','engine()')}
 ${menuItem('The year you were born','See the factories that were building cars then.','birth()')}
 ${menuItem('Who owns the badges?','Follow six names into one corporate family.','owners(2021)')}
 <h3>Guided journeys</h3>${trails.map(([t,desc],i)=>menuItem(t,desc,'tour('+i+',0)')).join('')}
 <button class="secondary" onclick="about()">Sources and map guide</button>`,true)
}
function menuItem(t,n,action){return '<button class="item" onclick="'+action+'">'+t+'<small>'+n+'</small></button>'}
function vanished(){
 stop();story=selected=trip=-1;setYear(2026);active=former=true
 show('archive',`<div class="tag">Marque stories</div><h2>Last off the line</h2><p>A name can disappear years before a factory closes. Sometimes the last car leaves a rival’s factory in another country.</p>
 <button class="cta" onclick="visit(1)">Start with Packard</button>
 ${Object.keys(lost).sort((a,b)=>lost[a].marque.localeCompare(lost[b].marque)).map(i=>menuItem(lost[i].marque+(seen.has(+i)?' ✓':''),lost[i].headline,'visit('+i+')')).join('')}
 <button class="secondary" onclick="openArchive()">Archive</button>`,true)
 go(-34,42,1)
}
function passport(){
 stop();story=selected=trip=-1
 let countries=new Set([...seen].map(i=>sites[i][2])),memo=[...saved].reverse()
 show('archive',`<div class="tag">My passport</div><h2>${seen.size} of ${sites.length} sites</h2><small>${countries.size} ${countries.size===1?'country':'countries'} · ${saved.size} saved</small>
 <progress max="${sites.length}" value="${seen.size}"></progress>
 <p>${persistent?'Visits and bookmarks stay in this browser.':'Storage is unavailable. Visits last until you reload.'}</p>
 <button class="cta" onclick="randomSite()">Find a new factory</button>
 ${memo.length?'<h3>Saved sites</h3>'+memo.map(button).join(''):''}
 <h3>Travel stamps</h3>${seen.size?'<div class="stamps">'+[...seen].reverse().map(i=>'<button onclick="visit('+i+')" aria-label="'+sites[i][0]+'">'+stamp(i)+'</button>').join('')+'</div>':'<p>Visit a factory to collect your first stamp. Each stamp carries the site’s opening year.</p>'}
 <button class="secondary" onclick="openArchive()">Archive</button>`,true)
}
function randomSite(){
 let pool=sites.map((a,i)=>i).filter(i=>!seen.has(i));setYear(2026);visit(pool.length?pool[Math.floor(Math.random()*pool.length)]:Math.floor(Math.random()*sites.length))
}
function tour(t,k){if(k>=trails[t][2].length){openArchive();return}trip=t;stage=k;setYear(2026);visit(trails[t][2][k],true)}
function tripBar(){
 if(trip<0)return ''
 let [title,,arr]=trails[trip]
 return `<div class="trip"><small>${title} · ${stage+1}/${arr.length}</small><div class="row"><button onclick="tour(${trip},${stage-1})" ${stage===0?'disabled':''}>Previous</button><button onclick="tour(${trip},${stage+1})">${stage+1===arr.length?'Finish journey':'Next stop'}</button><button onclick="openArchive()">Exit</button></div></div>`
}
function birth(y=1986){
 stop();y=clamp(Math.round(+y)||1986,1880,2026);setYear(y);story=selected=-1;active=true;former=false;links=false
 let built=sites.map((a,i)=>i).filter(i=>exists(sites[i])),opened=built.filter(i=>sites[i][5]===y),last=built.filter(i=>sites[i][6]===y)
 show('birth',`<div class="tag">Time machine</div><h2>The world in ${y}</h2><form class="row" onsubmit="event.preventDefault();birth($('born').value)"><input id="born" type="number" min="1880" max="2026" required aria-label="Birth year" value="${y}"><button class="cta">See this year</button></form><p>${built.length} sites in this collection span ${y}. Former sites and arcs are hidden for this view.</p>
 <button class="secondary" onclick="home()">Restore present day</button>
 ${opened.length?'<h3>First recorded this year</h3>'+opened.map(button).join(''):''}
 ${last.length?'<h3>Final recorded year</h3>'+last.map(button).join(''):''}
 <h3>Operating in ${y}</h3>${built.sort((a,b)=>sites[b][5]-sites[a][5]).map(button).join('')||'<p>Try 1882, the first workshop in the collection.</p>'}`,true)
 let a=sites[opened[0]??built[0]??106];go(a[4],a[3],1)
}
function startQuiz(){
 stop();score=question=0;round=questions.map((q,i)=>[i,Math.random()]).sort((a,b)=>a[1]-b[1]).slice(0,5).map(r=>r[0]);quiz()
}
function quiz(){
 selected=story=-1;answered=false
 if(question===5){show('archive',`<div class="tag">Badge detective</div><h2>${score} out of 5</h2><p>${score===5?'A clean sweep.':'Revisit the cars behind your clues.'}</p><button class="cta" onclick="startQuiz()">Play again</button>${round.map(r=>button(questions[r][1])).join('')}<button class="secondary" onclick="openArchive()">Exit quiz</button>`);return}
 let [q,,opts]=questions[round[question]]
 show('archive',`<div class="tag">Badge detective · ${question+1}/5</div><h2>${q}</h2><div id="answers">${opts.map((o,k)=>'<button class="secondary" onclick="checkAnswer('+k+')">'+o+'</button>').join('')}</div><div id="verdict" aria-live="polite"></div><div class="foot">Score · <span id="pointsWon">${score}</span><button onclick="openArchive()">Exit quiz</button></div>`)
}
function checkAnswer(k){
 if(answered)return;answered=true
 let n=round[question],right=n%3,[,i,opts]=questions[n],a=sites[i],b=lost[i]
 if(k===right)score++;$('pointsWon').textContent=score
 selected=i;setYear(2026);go(a[4],a[3],1.55)
 Array.from($('answers').children).forEach((el,j)=>{el.disabled=true;el.style.color=j===right?'var(--mint)':j===k?'var(--gold)':'var(--mut)'})
 $('verdict').innerHTML='<h3>'+(right===k?'Correct!':'Answer · '+opts[right])+'</h3><p>'+([2,8].includes(n)?b.ending:n===9?a[9]:b.detail)+'</p><button class="cta" onclick="question++;quiz()">'+(question===4?'See results':'Next clue')+'</button>'
 $('verdict').scrollIntoView({block:'nearest'})
}
function relatives(i){
 let brands=a=>a[7].split(/,|\/|·|;/).map(s=>s.trim().toLowerCase()).filter(Boolean)
 let keys=brands(sites[i]),family=sites.map((a,j)=>j).filter(j=>i!==j&&brands(sites[j]).some(k=>keys.includes(k))).sort((a,b)=>sites[a][5]-sites[b][5])
 return family.length?'<details><summary>Shared brands · '+family.length+'</summary>'+family.map(button).join('')+'</details>':''
}
function profile(i,rel,other){
 let a=sites[i],b=lost[i],near=other.map(([j])=>button(j)).join(''),same=Object.keys(lost).sort((a,b)=>lost[a].marque.localeCompare(lost[b].marque)),next=same[(same.indexOf(String(i))+1)%same.length]
 let info=b?[b.person,b.detail,b.ending]:[a[9]]
 let q=encodeURIComponent(a[0]+' '+a[1])
 return `${tripBar()}<div class="tag">${isPartsSite(i)?'Parts · Documented from '+a[5]:b?'Last off the line · '+b.marque:closed(a)?'Former chapter · '+year:i>=expansionStart?'Recorded from '+a[5]:'In production · '+year}</div>
 <h2>${b?b.headline:a[0]}</h2><small>${a[1]} · ${a[2]}</small>
 <button class="secondary" onclick="countryPane(${atlasCountries.indexOf(a[2])})">Explore ${a[2]} ↗</button>
 ${i===6?menuItem('4680 cell production','Battery layer · Austin, Texas','energy(20)'):''}${treeLinks(i)}
 ${asset(i)}<div class="row">${listenButton()}<button class="secondary" onclick="fav(${i},this)" aria-pressed="${saved.has(i)}">${saved.has(i)?'Saved ✓':'Save site'}</button><button class="secondary" onclick="shareCard()">Share</button><button class="secondary" onclick="copyAtlasLink('site=${i}',this)">Copy link</button></div>
 ${info.map(p=>'<p class="narrate">'+p+'</p>').join('')}
 ${editions.map(([slug,title,r],j)=>stories[r].slice(3,5).includes(i)?menuItem(title,'Factory lives · Compare through time','factoryLives('+j+')'):'').join('')}
 ${originHTML(i)}${propertyHTML16(i)}
 ${b?'<button class="cta" onclick="visit('+next+')">Next marque · '+lost[next].marque+'</button><button class="secondary" onclick="vanished()">All marque stories</button><h3>'+a[0]+'</h3><p class="narrate">'+a[9]+'</p>':''}
 <div class="facts"><small>${isPartsSite(i)?"Documented from":"Recorded chapter"}</small><p>${a[5]}${isPartsSite(i)?"":a[6]?"–"+a[6]:i>=expansionStart?" · no end recorded":"–present"}</p><small>Brands through time</small><div class="pills">${badges[i].map(m=>'<button onclick="footprint('+makes.indexOf(m)+')">'+m+'</button>').join('')}</div><small>Selected production</small><p>${a[8]}</p></div>
 ${rel.length?'<h3>Connections</h3>'+rel.map(storyButton).join(''):''}
 ${i===66||i===106||i===110||i===113?'<button class="secondary" onclick="engine()">Explore the four-stroke cycle</button>':''}
 ${relatives(i)}${near?'<details><summary>Nearby sites</summary>'+near+'</details>':''}
 ${i>=228?`<div class="refs"><a href="site-${i}.html">Factory page ↗</a></div>`:""}<h3>Research desk</h3><p>${ref(a[10],'Site history')} ${b?' · '+ref(b.source,'Marque history'):''} ${i===1?' · '+ref('https://www.detroithistorical.org/learn/online-research/encyclopedia-of-detroit/packard-motor-car-company','Detroit Historical Society'):''}</p>
 <p>${ref('https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search='+q,'Search archival images')} · ${ref('https://www.openstreetmap.org/?mlat='+a[3]+'&mlon='+a[4]+'#map=14/'+a[3]+'/'+a[4],'Approximate location')}</p>
 <button class="secondary" onclick="passport()">Visited sites · ${seen.size} ${seen.size===1?'visit':'visits'}</button>
 <div class="row"><button class="secondary" onclick="randomSite()">Surprise me</button><button class="secondary" onclick="browse()">All sites</button></div>`
}
const cleanBrand=b=>({'Ford Canada':'Ford','Volvo Cars':'Volvo','Tucker Corporation':'Tucker','DeLorean Motor Company':'DeLorean','Panhard & Levassor':'Panhard'}[b]||b)
const badges=sites.map(a=>[...new Set(a[7].split(', ').map(cleanBrand))])
const makes=[...new Set(badges.flat())].sort((a,b)=>a.localeCompare(b,'en'))
let badgeFilter=-1
function makers(){
 stop();selected=story=-1;setYear(2026)
 show('archive',`<div class="tag">Across all eras</div><h2>Manufacturer index</h2><button class="secondary" onclick="trees()">Browse family trees</button><p>${makes.length} names, including parent companies and individual badges. Pick one to isolate its sites on the globe.</p><input type="search" id="brandQuery" aria-label="Find a manufacturer" placeholder="Find a manufacturer"><div id="matches"></div>`,true)
 function list(){
 let fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 $('matches').innerHTML=makes.map((m,i)=>{let n=badges.filter(b=>b.includes(m)).length
 return fold(m).includes(fold($('brandQuery').value.trim()))?'<button class="item maker" onclick="footprint('+i+')">'+m+'<small>'+n+(n===1?' site':' sites')+'</small></button>':''}).join('')||'<p>No match in this collection.</p>'}
 $('brandQuery').oninput=list;list()
}
function footprint(idx){
 stop();selected=story=-1;badgeFilter=idx;active=former=true;setYear(2026)
 let name=makes[idx],ids=badges.map((b,i)=>i).filter(i=>badges[i].includes(name)).sort((a,b)=>sites[a][5]-sites[b][5]),partners=[...new Set(ids.flatMap(i=>badges[i]))].filter(b=>b!==name),n=new Set(ids.map(i=>sites[i][2])).size
 let a=sites[ids[0]]
 show('maker',`<div class="tag">Across all eras</div><h2>${name}</h2><small>${ids.length} ${ids.length===1?'site':'sites'} · ${n} ${n===1?'country':'countries'}</small>
 ${vehicleBooks.entry(name)}${treeLinks(name,'make')}<p>Only sites associated with ${name} appear on the globe. Dates describe each site’s full history, including other owners.</p>
 <div class="row"><button class="secondary" onclick="makers()">All manufacturers</button><button class="secondary" onclick="home()">Clear map filter</button></div>
 ${partners.length?'<h3>Other names at these sites</h3><div class="pills">'+partners.map(p=>'<button onclick="footprint('+makes.indexOf(p)+')">'+p+'</button>').join('')+'</div>':''}
 <h3>Factories</h3>${ids.map(button).join('')}`,true)
 go(a[4],a[3],ids.length===1?1.7:1)
}
