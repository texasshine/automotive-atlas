const familyTotal=familyBooks.reduce((n,b)=>n+b.events.length,0)
const treeColors={
 'Ownership':'#ff94af','Merger':'#ff94af','Purchase':'#ff94af','Sale':'#ff94af','Asset sale':'#ff94af',
 'Final run':'#ffbf79','Closure':'#ffbf79','Bankruptcy':'#ffbf79','Split':'#e4adff',
 'Engineering':'#7cc7ff','Licence':'#e4adff','Supply':'#ffd27b','Name change':'#e4adff'
}
const eventTint=e=>treeColors[e.type]||'#7bf3d9'
const familyButton=(i,date,label)=>`<button class="treeLink" onclick="openTree(${i},${date})"><span>${escapeHTML(label||familyBooks[i].title)}</span><b aria-hidden="true">↗</b></button>`
function treeLinks(id,mode='site'){
 return familyBooks.map((book,i)=>{
  const event=book.events.find(e=>mode==='site'?e.site===id:mode==='route'?e.route===id:false)
  if(mode==='make'&&book.names.some(name=>foldName(name)===foldName(id)))return familyButton(i,book.start,'Family tree · '+book.title)
  if(event)return familyButton(i,event.year,'Family tree · '+book.title)
  return ''
 }).join('')
}
function trees(){
 stop();story=selected=-1
 show('trees',`<div class="tag">Ownership &amp; engineering</div>
 <h2>Family trees</h2><p>Follow a badge through a merger, a closed factory or a second life with a rival. Each tree follows selected turning points.</p>
 <input type="search" id="treeQuery" aria-label="Search family trees" placeholder="Try Jeep, Daimler or Kenosha" oninput="filterTrees()">
 <div id="treeList">${familyBooks.map((b,i)=>`<button class="bookRow" onclick="openTree(${i})">
 <span class="branchIcon" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 8v6q0 4 5 4h10q5 0 5-4V8M18 18v10"/><circle cx="8" cy="6" r="3"/><circle cx="28" cy="6" r="3"/><circle cx="18" cy="30" r="3" fill="currentColor"/></svg></span>
 <span><small>${b.events[0].year}–${b.events.at(-1).year} · ${b.events.length} dates</small><strong>${escapeHTML(b.title)}</strong>${escapeHTML(b.hook)}</span>
 </button>`).join('')}</div><p id="noTree" role="status" hidden>No matching tree yet. The manufacturer index covers more names.</p>
 <button class="secondary" onclick="makers()">All manufacturers</button>
 <button class="secondary" onclick="owners(2021)">The Stellantis merger</button>
 <button class="secondary" onclick="payroll()">After the last shift</button>`,true)
}
function filterTrees(){
 const q=foldName($('treeQuery').value).split(/\s+/)
 let count=0
 for(const [i,btn] of [...$('treeList').children].entries()){
  const b=familyBooks[i],hay=foldName([b.title,...b.names,...b.events.flatMap(e=>[e.headline,e.body,e.year,...sites[e.site].slice(0,3),...e.from,...e.to])].join(' '))
  btn.hidden=!q.every(t=>hay.includes(t));if(!btn.hidden)count++
 }
 $('noTree').hidden=count>0
}
// SVG branches meet the centers of equal-width columns. Text stays selectable.
function fork(n,invert){
 return `<svg aria-hidden="true" viewBox="0 0 300 15" preserveAspectRatio="none"><g ${invert?'transform="translate(0 15) scale(1 -1)"':''}>
 ${Array.from({length:n},(_,k)=>{const x=300*(k+.5)/n;return `<path d="M${x} 0 V3 Q${x} 7 ${x<150?x+4:x>150?x-4:x} 7 H150 V15"/>`}).join('')}</g></svg>`
}
function branch(e){
 const boxes=names=>`<div class="treeNodes">${names.map(label=>`<span>${escapeHTML(label)}</span>`).join('')}</div>`
 return `<div class="treeBranch" style="--branch:${eventTint(e)}">${boxes(e.from)}${fork(e.from.length,false)}<span>${escapeHTML(e.type)}</span>${fork(e.to.length,true)}${boxes(e.to)}</div>`
}
function treeMenu(i,k){
 const steps=familyBooks[i].events
 return `<details class="treeHistory"><summary>All ${steps.length} turning points</summary>
 ${steps.map((e,j)=>`<button onclick="openTree(${i},${e.year})" class="treeStop" style="--branch:${eventTint(e)}" aria-current="${j===k?'step':'false'}"><span>${e.year}</span><span>${escapeHTML(e.headline)}<small>${escapeHTML(e.type)} · ${escapeHTML(sites[e.site][1])}</small></span></button>`).join('')}</details>`
}
function centerChapter(e){
 if(!e)return go(-36,30,1)
 if(e.route==null){const a=sites[e.site];go(a[4],a[3],2.35);return}
 const [,,,a,b]=stories[e.route],v=points[a].map((x,k)=>x+points[b][k]),m=Math.hypot(...v)
 go(Math.atan2(v[0],v[2])/rad,Math.asin(v[1]/m)/rad,min(26,.68/sqrt(max(.00001,1-m*m/4))))
}
function openTree(i,date=familyBooks[i].start,sliding=false){
 const b=familyBooks[i],k=b.events.findLastIndex(e=>e.year<=date)
 const e=b.events[k],prev=b.events[k-1],next=b.events[k+1]
 const current=kind==='genealogy'&&!panel.hidden&&$('treeView')?.dataset.book===String(i)
 if(!sliding)stop()
 if(current&&sliding&&+$('treeView').dataset.step===k){
  $('treeClock').textContent=date
  $('treeCopy').textContent='Copy link'
  return
 }
 quiet();active=former=labels=true;originMode=false;routeFilter=badgeFilter=-1
 selected=e&&e.route==null?e.site:-1;story=e?.route??-1
 links=true
 setYear(date)
 const nav=`<div class="treeNav">
 <button ${prev?`onclick="openTree(${i},${prev.year})"`:'disabled'} aria-label="Previous turning point">‹ ${prev?.year||'Start'}</button>
 <label><select id="treeStep" aria-label="Choose turning point" onchange="openTree(${i},+this.value)">${!e?'<option selected disabled>Choose date</option>':''}${b.events.map((s,n)=>`<option value="${s.year}" ${n===k?'selected':''}>${s.year} · ${s.type}</option>`).join('')}</select></label>
 <button ${next?`onclick="openTree(${i},${next.year})"`:'onclick="trees()"'} aria-label="${next?'Next turning point':'All family trees'}">${next?.year||'Trees'} ›</button></div>`
 const chart=e&&e.route!=null?`<button class="treeMap" onclick="readStory(${e.route})">${routeTag(e.route)}<strong>${escapeHTML(stories[e.route][1])} ↗</strong></button>`:''
 const hasWork=e&&[121,79,213].includes(e.site)
 const html=`<section id="treeView" data-book="${i}" data-step="${k}">
 <div class="treeTop"><button onclick="trees()">All family trees ↗</button><span>Globe · <b id="treeClock">${date}</b></span></div>
 <h2>${escapeHTML(b.title)}</h2>${nav}
 ${e?`<div class="treeDetail"><small>${e.year} · ${k+1} of ${b.events.length}</small>
 <h3>${escapeHTML(e.headline)}</h3>${branch(e)}
 <p class="narrate">${escapeHTML(e.body)}</p></div>`:
 `<p>The first entry in this history is ${next.year}. Select a date or move the year slider forward.</p>`}
 ${treeMenu(i,k)}
 ${chart}
 ${e?`<h3>Visit the factory</h3>${siteResult(e.site)}${hasWork?'<button class="secondary" onclick="payroll('+[121,79,213].indexOf(e.site)+')">After the last shift ↗</button>':''}
 ${asset(e.site)}
 <h3>Sources for ${e.year}</h3><div class="refs">${references(e.keys).map(([name,url])=>ref(url,escapeHTML(name))).join('')}</div>`:''}
 <div class="row">${listenButton()}<button id="treeCopy" class="secondary" onclick="copyAtlasLink('tree=${b.slug}-'+year,this)">Copy link</button></div>
 <p class="treeGuide">The reader shows the latest recorded event up to the globe year. Branches show the change at that date. A partnership can leave both companies independent.</p>
 <button class="secondary" onclick="trees()">All family trees</button> ${familyButton((i+1)%familyBooks.length,familyBooks[(i+1)%familyBooks.length].start,'Next tree · '+familyBooks[(i+1)%familyBooks.length].title)}
 </section>`
 if(current){
  const focus=document.activeElement?.id
  panel.querySelector('.pad').innerHTML=html
  if(focus==='treeStep')$('treeStep').focus({preventScroll:true})
 }else show('genealogy',html,true)
 panel.scrollTop=0
 centerChapter(e)
}
function treeBookmark(s=''){
 const [,slug,date]=/^([a-z]+)(?:-(\d{4}))?$/.exec(s)||[]
 const i=familyBooks.findIndex(b=>b.slug===slug)
 if(i<0)return trees()
 openTree(i,date&&+date>=1880&&+date<=2026?+date:undefined)
}
const workRecords=[
  [121,1987,'Kenosha','Who stayed on the payroll?',
  'The same industrial complex employed up to 15,000 people at its 1960s peak. Engine work continued after the car assembly jobs disappeared.',
  [['1960s peak',100,'Up to 15,000'],['1987 takeover',8000/150,'8,000'],['Late 2007',930/150,'930']],
  'Each bar measures jobs at the Kenosha complex against the reported peak. WardsAuto reports 5,300 layoffs as assembly ended. The longer decline spans several decades and owners.',
  'engine20',0],
  [79,2005,'Longbridge','Where did workers go?',
  'Almost 6,000 direct jobs disappeared when MG Rover collapsed in April 2005. A UK audit checked how many people who registered as unemployed had work again by early January 2006.',
  [['Back in work',58,'58%']],
  'The denominator is the people who registered as unemployed. The audit does not establish whether their new jobs paid the same or were in manufacturing.',
  'mg3 mg0',2],
  [213,2018,'Gunsan','What does a quiet line look like?',
  'The factory could build 260,000 vehicles a year. After Chevrolet withdrew from much of Europe, reported capacity use fell to about one fifth from 2016.',
  [['Capacity used',20,'20%']],
  'The bar shows the share of capacity in use, a different measure from jobs. GM and the union offered different explanations for the shutdown in May 2018.',
  'gunsan0 gunsan2',6]
 ]
function payroll(k=0){
 const views=workRecords
 const [id,date,city,title,intro,rows,detail,keys,idx]=views[k]
 stop();quiet();selected=id;story=-1;active=former=true;setYear(date)
 const html=`<div class="tag">Industry · Work &amp; production</div><h2>After the last shift</h2>
 <div class="workTabs">${views.map((v,n)=>`<button aria-pressed="${n===k}" onclick="payroll(${n})">${v[2]}</button>`).join('')}</div>
 <h3>${title}</h3><p class="narrate">${intro}</p>
 <div class="workSeries">${rows.map(([label,value,caption],n)=>outputBar(label,value,caption,n===0&&rows.length>1?'var(--gold)':'var(--mint)')).join('')}</div>
 <p class="narrate">${detail}</p><div class="refs">${references(keys).map(([label,url])=>ref(url,label)).join('')}</div>
 ${familyButton(idx,date,'Family tree · '+familyBooks[idx].title)}${button(id)}
 <div class="row">${listenButton()}<button class="secondary" onclick="copyAtlasLink('work=${k}',this)">Copy link</button></div>`
 refreshPane('work',html);panel.scrollTop=0;go(sites[id][4],sites[id][3],2.55)
}
