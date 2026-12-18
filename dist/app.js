const paths={earth:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',network:'M4 15a3 3 0 1 0 .01 0M12 2a3 3 0 1 0 .01 0M20 15a3 3 0 1 0 .01 0M6 15l4-7m4 0 4 7M7 18h10',bars:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',reset:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M12 11v2',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.6',close:'M6 6l12 12M6 18 18 6',book:'M12 6Q6 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',play:'M6 4l13 8-13 8z',pause:'M6 4h4v16H6zM14 4h4v16h-4z'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(b=>b.innerHTML=icon(b.dataset.i)+b.innerHTML)
const panel=$('panel'),act=(id,fn)=>$(id).onclick=fn,ref=sourceLink
let timer,prev='intro'
function show(mode,html,wide=false){enterPane(mode);hover=-1;openedByDrag=false;quiet();
 if(kind==='trace'&&mode!=='trace')setTimeout(()=>setYear(year),0)
 if(mode!=='trace'&&mode!=='pins'&&mode!=='nation'&&mode!=='partsStory'&&mode!=='parts'&&!(mode==='factory'&&isPartsSite(selected))&&originMode){originMode=false;setYear(year)}
 if(mode==='intro')tall=false;
 cancelAnimationFrame(motorTick)
 if(kind==='maker'&&mode!=='maker'){badgeFilter=-1;setYear(year)}
 if(kind==='birth'&&mode!=='birth'){former=true;links=true;setYear(year)}

 if(kind==='energy'&&mode!=='energy')setYear(year)
 kind=mode;panel.hidden=false;panel.className=wide?'wide':mode
 panel.innerHTML=(mode==='intro'?'<button class="close" aria-label="Close panel" onclick="hide()">'+icon('close')+'</button>'+'':barHTML())+'<div class="pad">'+html+'</div>'
 backLabel();dragBar();resizeSheet(tall);panel.scrollTop=0;dirty=true
 for(let id of ['globe','industry','connections','archive','parts'])$(id).classList.toggle('on',id===(originMode||mode==='energy'||mode==='carReport'||mode==='carStart'?'parts':['archive','states','coverage','lives','countries','nation','engine','birth','maker','gallery','automakers'].includes(mode)?'archive':['work','industry'].includes(mode)?'industry':['trees','genealogy','connections','story','owners','crossing'].includes(mode)?'connections':'globe'))
}
function hide(){openedByDrag=false;resizeSheet(false);quiet();if(kind==='birth'){former=links=true;setYear(year)}if(kind==='maker'){badgeFilter=-1;setYear(year)}if(panel.hidden)return;prev=kind;panel.hidden=true;dirty=true}
const summary=(sites.length-parts.length)+' sites · '+parts.length+' parts plants'
function intro(){
 selected=story=-1
 show('intro',`<div class="tag">Japan → California · 1984</div><h1>Why did GM turn to Toyota?</h1><p>Follow workers from a shuttered California factory to a Toyota plant in Japan.</p><div class="row primary"><button class="cta" onclick="readStory(1)">Follow GM →</button><button class="secondary" onclick="hide()">Explore freely</button></div><button class="cpEntry" onclick="CarAtlas.start()">Where was my car made? →</button>`)

}
function home(){stop();active=former=links=labels=true;setYear(2026);intro();go(-36,30,1)}
function button(i){let a=sites[i];return '<button class="item" onclick="visit('+i+')">'+a[0]+'<small>'+a[1]+', '+a[2]+' · '+a[5]+(a[6]?'–'+a[6]:' · no end recorded')+'</small></button>'}
function storyButton(s){let i=stories.indexOf(s);return '<button class="item routeItem" onclick="readStory('+i+')">'+routeTag(i)+'<strong>'+s[1]+'</strong></button>'}
function visit(i,inTour=false){
 i=Number(i);if(!inTour)trip=-1;active=former=true;mark(i);originMode=isPartsSite(i);setYear(year);
 stop();let a=sites[i];selected=i;story=-1;if(year<a[5])setYear(a[5])
 let rel=stories.filter(s=>s.slice(3,5).includes(i)),other=sites.map((b,j)=>[j,Math.hypot(b[3]-a[3],(b[4]-a[4])*cos(a[3]*rad))]).filter(([j,d])=>i!==j&&d<.9).sort((a,b)=>a[1]-b[1]).slice(0,4)
 show('factory',profile(i,rel,other),true)
 go(a[4],a[3],2.15)
}
function readStory(i){
 stop();story=i;selected=-1;links=true
 let [type,title,y,a,b,body,source,url]=stories[i];setYear(y)
 let v=points[a].map((x,k)=>x+points[b][k]),m=Math.hypot(...v)
 show('story',routeTag(i)+'<div class="refs"><a href="story-'+i+'.html">Read &amp; share ↗</a></div><h2>'+title+'</h2><p class="narrate">'+body+'</p>'+ref(url,source)+treeLinks(i,'route')+(editions.some(e=>e[2]===i)?'<button class="cta" onclick="factoryLives('+editions.findIndex(e=>e[2]===i)+')">Compare through time</button>':'')+'<button class="secondary" onclick="copyAtlasLink(\'story='+i+'\',this)">Copy link</button><div class="row">'+listenButton()+'<button class="secondary" onclick="connectionsList()">All connections</button><button class="secondary" onclick="shareCard()">Share story</button></div><br><button class="cta" onclick="'+(i+1<stories.length?'readStory('+(i+1)+')':'home()')+'">'+(i+1<stories.length?'Next · '+stories[i+1][1]:'Back to globe')+'</button><h3>Visit both sites</h3>'+button(a)+button(b))
 go(Math.atan2(v[0],v[2])/rad,Math.asin(v[1]/m)/rad,min(20,.79/sqrt(1-m*m/4)))
}
async function shareCard(){
 if(story<0&&selected<0)return
 let a=selected>=0?sites[selected]:stories[story],title=selected>=0?(lost[selected]?.headline||a[0]):a[1],text=title+' · '+(selected>=0?(lost[selected]?.ending||a[9]):a[5])+'\nThe Automotive Atlas · '+(selected>=0?a[10]:a[7])
 let paper=document.createElement('canvas');paper.width=1080;paper.height=1350
 let c=paper.getContext('2d');c.fillStyle='#07151e';c.fillRect(0,0,1080,1350)
 let art=new Image();art.src=lost[selected]?'coupe.svg':'port.svg';await art.decode();c.drawImage(art,0,0,1080,528)
 let yy=610
 function wrap(str,size,color,weight){
 c.font=weight+' '+size+'px M,sans-serif';c.fillStyle=color
 let ln=''
 for(let w of str.split(' ')){if(c.measureText(ln+' '+w).width>940){c.fillText(ln,64,yy);yy+=size*1.3;ln=''}ln+=(ln?' ':'')+w}
 c.fillText(ln,64,yy);yy+=size*1.32
 }
 wrap(selected>=0?a[1]+' · '+a[2]+' · '+a[5]:a[0]+' · '+a[2],32,'#7bf3d9',700);yy+=45
 wrap(title,60,'white',800);yy+=9;wrap(selected>=0?(lost[selected]?.ending||a[9]):a[5],33,'#cfdee1',500)
 yy=1280;wrap('Automotive Atlas   /   The Mechanical Archive',30,'#ffbf79',700)
 let file=new File([await new Promise(r=>paper.toBlob(r))],'Automotive-Atlas.png',{type:'image/png'})
 try{if(navigator.canShare?.({files:[file]}))await navigator.share({title,text,files:[file]});else{let link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)}}catch(e){if(e.name!=='AbortError')window.prompt('Copy story',text)}
}
function owners(y,move=true){
 if(move)stop();story=selected=-1;setYear(y)
 let steps=[
 [2013,'Before full ownership','Fiat controlled Chrysler, but a retiree trust still held a minority stake. GM owned Opel and Vauxhall.',[['PSA','Peugeot · Citroën'],['GM','Opel · Vauxhall'],['Fiat group','Fiat · Chrysler (majority)']]],
 [2014,'Fiat buys the remaining stake','Fiat acquired the rest of Chrysler in January. Fiat Chrysler Automobiles formed later that year.',[['PSA','Peugeot · Citroën'],['GM','Opel · Vauxhall'],['FCA','Fiat · Chrysler']]],
 [2017,'GM sells its European brands','Opel and Vauxhall joined PSA. Four familiar badges now shared one parent.',[['PSA','Peugeot · Citroën · Opel · Vauxhall'],['FCA','Fiat · Chrysler']]],
 [2021,'Six badges, one parent','FCA and PSA merged into Stellantis. The six badges below are part of a larger family of fourteen automotive brands.',[['Stellantis','Peugeot · Citroën · Opel · Vauxhall · Fiat · Chrysler']]]]
 let step=steps.filter(a=>a[0]<=y).pop()
 show('owners','<div class="tag">Ownership · '+y+'</div><h2>Who owns the badges?</h2><button class="secondary" onclick="trees()">More family trees</button><div class="row">'+steps.map(a=>'<button class="'+(a===step?'cta':'secondary')+'" style="margin:0" onclick="owners('+a[0]+')">'+a[0]+'</button>').join('')+'</div>'+(step?'<h3>'+step[1]+'</h3><p>'+step[2]+'</p>'+step[3].map(a=>'<div style="border-left:2px solid var(--mint);padding-left:12px"><small>'+a[0]+'</small><p>'+a[1]+'</p></div>').join(''):'<p>This comparison starts in 2013. Choose a year above.</p>')+'<button class="secondary" onclick="readStory(4)">What happened to Luton?</button><h3>America’s earlier shakeout</h3><p>In one study of US carmakers, the number of firms dropped from 272 in 1909 to nine in 1941. By the 1930s, Ford, GM and Chrysler made over 80% of US output. Some rivals merged. Others simply went out of business.</p>'+ref('https://conference.nber.org/confer/2003/ecw03/klepper.pdf#page=8','US research')+' · '+ref('https://www.stellantis.com/content/dam/stellantis-corporate/archives/fca/financial-reports/2014/FCA_2014_Annual_Report.pdf','FCA')+' · '+ref('https://www.stellantis.com/content/dam/stellantis-corporate/archives/psa/regulated-information/2017/Registration_Document_2017_Groupe_PSA_English_version.pdf','PSA')+' · '+ref('https://www.stellantis.com/en/company/overview','Stellantis')+'<button class="secondary" onclick="connectionsList()">All connections</button>',true)
 if(move)go(6,49,3.5)
}
function industry(){story=selected=-1;refreshPane('industry',`<div class="tag">Industry · ${year}</div><div class="row tabs"><button class="${impactTab==='people'?'cta':'secondary'}" onclick="impactTab='people';industry()">Human impact</button><button class="${impactTab==='money'?'cta':'secondary'}" onclick="impactTab='money';industry()">Output &amp; sales</button></div><button class="secondary" onclick="payroll()">After the last shift · Jobs</button><button class="secondary" onclick="factoryLives(1,2024)">GM closures · Capacity in use</button><button class="secondary" onclick="factoryLives(0,2024)">Polo exports · South Africa</button><button class="secondary" onclick="autoList(true)">Market share by year</button>${impactTab==='people'?impactHTML(year):marketHTML(year)}<button class="secondary" onclick="owners(2021)">Who owns the badges?</button>`)}
function browse(){
 stop();show('browse','<div class="tag">Factory directory</div><h2>Explore all eras</h2><button class="secondary" onclick="trees()">Family trees</button> <button class="secondary" onclick="countriesPanel()">Browse countries</button> <button class="secondary" onclick="makers()">Browse manufacturers</button><input type="search" id="query" placeholder="Part #, brand, model, city or factory" aria-label="Search directory"><div class="row"><select id="country" aria-label="Country"><option value="">All countries</option>'+[...new Set(sites.map(a=>a[2]))].sort().map(c=>'<option>'+c+'</option>').join('')+'</select><select id="status" aria-label="Status"><option>All sites</option><option>Active in '+year+'</option><option>Former by '+year+'</option></select></div><br><div id="bookLink"></div><small id="total"></small><div id="countryJump"></div><div id="fieldResult"></div><div id="results"></div>',true)
 function filter(){let norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),q=norm($('query').value).trim().split(/\s+/),k=$('status').selectedIndex,c=$('country').value
 let rows=sites.map((a,i)=>i).filter(i=>{let a=sites[i];return (!c||c===a[2])&&(!k||(a[5]<=year&&closed(a)===(k===2)))&&q.every(t=>norm(a.slice(0,10).join(' ')+' '+Object.values(lost[i]||{}).join(' ')).includes(t))}).sort((a,b)=>sites[a][5]-sites[b][5])
 $('bookLink').innerHTML=vehicleBooks.entry($('query').value);$('total').textContent=rows.length+(rows.length===1?' mapped':' mapped')+' · earliest first';$('countryJump').innerHTML=c?'<button class="secondary" onclick="countryPane('+atlasCountries.indexOf(c)+')">Explore '+escapeHTML(c)+' on the globe</button>':''
 const match=!c&&!k&&partMatch($('query').value)
 $('fieldResult').innerHTML=match?caseCard():''
 if(match)$('total').textContent='1 part record · '+rows.length+' sites'
 $('results').innerHTML=rows.map(siteResult).join('')||'<p>Try another city, brand or model.</p>'}
 $('query').oninput=$('country').onchange=$('status').onchange=filter;filter();$('query').focus()
}
function layerMenu(){selected=story=-1;show('layer','<div class="tag">Globe</div><h2>Map layers</h2><button class="secondary" onclick="energy()">Batteries &amp; mines</button>'+['Active sites','Former sites','Connections','City labels','Geographic grid · 15°'].map((t,i)=>'<label><input type="checkbox" '+([active,former,links,labels,gridVisible][i]?'checked':'')+' onchange="toggle('+i+',this.checked)">'+t+'</label>').join('')+'<p>The bright line marks the equator at 0° latitude. Each grid step is 15° of latitude or longitude.</p><button class="secondary" onclick="gridVisible=true;hide();go(0,0,1)">Center on 0° latitude, 0° longitude</button><p>Former sites remain visible after their last recorded production year. Arcs accumulate from each story’s date.</p>')}
function toggle(i,b){if(i===0)active=b;if(i===1)former=b;if(i===2)links=b;if(i===3)labels=b;if(i===4)gridVisible=b;setYear(year)}
function about(){show('about','<div class="tag">The Mechanical Archive</div><h2>About the atlas</h2><p>Drag to turn the globe. Pinch or scroll to zoom. Tap a dot to visit, or search for a model. Use play to watch sites appear from 1880 onward.</p><h3>Reading the map</h3><p>This curated collection covers '+summary+'. Positions are approximate. Each span covers a manufacturing chapter, sometimes including shutdowns, changes of ownership or component work. Active is inferred from that span, not live plant monitoring. Profiles cover all eras.</p><p>The first recorded site appears in 1882. Modern borders remain fixed. Connections represent selected historical relationships, not a complete trade network. A fall in independent ownership cannot be measured by counting these markers.</p><h3>Sources</h3><p>The year directory combines company, marque and production spans. Final years are inclusive. Open-ended dates only indicate that no end was recorded. The directory draws on '+ref('https://en.wikipedia.org/wiki/List_of_car_brands','Wikipedia contributors')+' and manufacturer histories. Its adapted Wikipedia compilation is available under '+ref('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'. Each record links to its source. Industry figures link to published reports. Terrain uses NASA Blue Marble, shaded relief and NOAA ETOPO1 via Basemap, with Natural Earth boundaries via world-atlas. The archive includes a public-domain drawing of Willys-Overland in Toledo, circa 1915. See the photographic archive for individual credits. Listen uses the voice installed on your device. Share prepares an illustrated card. The passport stores site numbers in this browser.</p>')}
function setYear(y){
 year=Number(y);document.body.classList.toggle('aftermarket',originMode);if($('sheetY')){$('sheetY').textContent=year;$('readerTime').lastElementChild.value=year}$('directory').innerHTML='<b>'+lifeAt(year).length+'</b> automakers';$('year').value=y;$('date').firstElementChild.textContent=y;$('count').textContent=sites.filter(exists).length+(sites.filter(exists).length===1?' mapped':' mapped');$('scale').style.setProperty('--v',100*(year-1880)/146+'%');dirty=true
}
function slide(y){if(kind==='trace'){setYear(y);partsPanel();return}setYear(y);if(kind==='energy'){const p=$('power').dataset;energy(+p.pin,+p.filter,true);return}if(kind==='genealogy'&&!panel.hidden){openTree(+$('treeView').dataset.book,year,true);return}if(kind==='lives'&&!panel.hidden){factoryLives(+$('editionId').value,year,false);return}if(kind==='parts'&&!panel.hidden){partsPanel();return}if(kind==='automakers'&&!panel.hidden){autoList();return}if(panel.hidden&&openedByDrag){openedByDrag=false;prev='intro';originMode=false;selected=story=badgeFilter=-1;setYear(y)}if(!panel.hidden&&kind==='birth'&&timer){former=links=true;hide();prev='intro';return}if(!panel.hidden&&kind==='birth'){birth(year)}else if(!panel.hidden&&kind==='owners'){owners(year,false)}else if(!panel.hidden&&kind==='industry'){let s=panel.scrollTop;industry();panel.scrollTop=s}else if(kind!=='layer'){hide();story=selected=-1;prev='intro'}}
function stop(){clearInterval(timer);timer=null;$('play').innerHTML=icon('play');$('play').setAttribute('aria-label','Play timeline')}
act('play',()=>{if(timer)return stop();if(year===2026){slide(1880);go(8,45,1)}
 $('play').innerHTML=icon('pause');$('play').setAttribute('aria-label','Pause timeline');timer=setInterval(()=>{slide(year+1);if(year>=2026)stop()},360)})
$('year').oninput=e=>{stop();slide(e.target.value)}
for(let y=1880;y<=2026;y+=2){let left=100*(y-1880)/146+'%';$('ticks').innerHTML+='<span style="left:'+left+';height:'+(y%10?7:15)+'px"></span>';if((y%20===0&&y!==2020)||y===2026)$('years').innerHTML+='<span style="left:'+left+'">'+y+'</span>'}
act('parts',()=>partsPanel(true));act('archive',openArchive);act('plus',()=>magnify(1.45));act('minus',()=>magnify(1/1.45));act('reset',()=>go(-36,30,1));act('layers',layerMenu);act('info',coverage);act('search',browse);act('connections',connectionsList);act('industry',()=>{stop();industry()});act('globe',()=>{stop();intro();go(-36,30,1)});act('home',home);act('reopen',()=>{if(resume())return;if(prev==='intro'||prev==='maker')intro();else if(prev==='birth')birth(year);else if(prev==='engine')engine();else{panel.hidden=false;dirty=true}})
window.onkeydown=e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='Escape')hide();if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();browse()}}
stop();setYear(2026);intro()

window.addEventListener('hashchange',openBookmark);openBookmark()
requestAnimationFrame(frame)
