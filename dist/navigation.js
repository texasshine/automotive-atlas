// Keep detached reader nodes so search results, form values and handlers survive Back.
const trail=[]
let pendingPane=null,routeFilter=-1,hotRoute=-1,segments=[]
function rememberPane(){
 pendingPane=null
 if(!panel.firstChild||panel.hidden&&!openedByDrag)return
 const camera=fly?[fly.x+fly.dx,fly.y+fly.dy,fly.z+fly.dz]:[lon,lat,zoom]
 const snap={nodes:[...panel.childNodes],css:panel.className,top:panel.scrollTop,
 title:panel.querySelector('h1,h2')?.textContent||'Globe',nav:document.querySelector('nav .on'),
 state:[kind,year,selected,story,active,former,links,labels,tall,originMode,badgeFilter,trip,stage,round,score,question,answered,impactTab,sortMarket,routeFilter,...camera]}
 pendingPane=snap
 setTimeout(()=>{if(pendingPane===snap)pendingPane=null},0)
}
for(const event of ['click','keydown','submit','hashchange'])window.addEventListener(event,rememberPane,true)
function enterPane(mode){
 clearRoute()
 if(mode!=='connections')routeFilter=-1
 if(mode==='intro')trail.length=0
 else if(pendingPane&&(mode!==kind||['carReport','archive','story','factory','maker','nation','lives','genealogy','energy'].includes(mode))){
 trail.push(pendingPane)
 if(trail.length>32)trail.shift()
 }
 pendingPane=null
}
function backLabel(){
 const b=$('paneBack')
 if(b)b.title='Back to '+(trail.at(-1)?.title||'globe')+' · Swipe right'
}
function paneBackStep(){
 pendingPane=null
 const s=trail.pop()
 if(!s)return home()
 stop();quiet();cancelAnimationFrame(motorTick);clearRoute()
 ;[kind,year,selected,story,active,former,links,labels,tall,originMode,badgeFilter,trip,stage,round,score,question,answered,impactTab,sortMarket,routeFilter,lon,lat,zoom]=s.state
 fly=null;hover=-1;prev=kind;openedByDrag=false
 panel.replaceChildren(...s.nodes);panel.className=s.css;panel.hidden=false
 for(const id of ['globe','industry','connections','archive','parts'])$(id).classList.toggle('on',$(id)===s.nav)
 if(kind==='engine')$('angle').oninput({target:$('angle')})
 resizeSheet(tall);setYear(year);backLabel();panel.scrollTop=s.top
 $('paneBack')?.focus({preventScroll:true})
}
window.addEventListener('keydown',e=>{if(e.altKey&&e.key==='ArrowLeft'&&!panel.hidden&&kind!=='intro'&&!document.querySelector('dialog[open]')){e.preventDefault();paneBackStep()}})
let swipeStart
document.addEventListener('touchstart',e=>{
 swipeStart=e.touches.length===1&&kind!=='intro'&&e.target.closest('#panel')&&!e.target.closest('input,select,textarea,#pull,svg,canvas')?e.touches[0]:null
},{passive:true})
document.addEventListener('touchend',e=>{
 const a=swipeStart,b=e.changedTouches[0];swipeStart=null
 if(a&&b.clientX-a.clientX>Math.max(68,Math.abs(b.clientY-a.clientY)*1.8)){if(e.cancelable)e.preventDefault();paneBackStep()}
},{passive:false})
const groups=[
 ['Trade','#ffc45e',[]],['Partnerships','#51f4d2',[9,4]],['Ownership','#ff87ac',[3,3]],
 ['Production','#c6a0ff',[11,3,2,3]],['People & ideas','#70c5ff',[5,3]]]
const category=[0,1,3,2,3,4,1,1,0,3,3,3,1,2,2,4,4,2,1,4,4,3,4,3,1,...dispatchCategories,...lineageRoutes]
function swatch(g){
 const [name,color,dash]=groups[g]
 return '<svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true"><path d="M1 9 Q13 -2 25 9" stroke="'+color+'" fill="none" stroke-width="2.5" stroke-dasharray="'+(dash.join(' ')||'none')+'"/></svg>'+name
}
function routeTag(i){
 const [type,,y,a,b]=stories[i],g=category[i]
 const locationField=sites[a][1]===sites[b][1]?0:1
 return '<div class="routeTag" style="color:'+groups[g][1]+'">'+swatch(g)+' · '+y+'</div><small>'+sites[a][locationField]+' ↔ '+sites[b][locationField]+' · '+type+'</small>'
}
function connectionsList(filter=-1){
 if(!Number.isInteger(filter))filter=-1
 stop();story=selected=-1;links=true;routeFilter=filter;setYear(2026)
 let rows=stories.filter((s,i)=>filter<0||category[i]===filter)
 show('connections','<div class="tag">Across borders</div><h2>Connections</h2><p>Tap a line for its story. Each color links two places through a shared history. Only trade stories describe exports.</p><div class="keys">'+[-1,0,1,2,3,4].map(g=>'<button aria-pressed="'+(filter===g)+'" style="--ink:'+(g<0?'white':groups[g][1])+'" onclick="connectionsList('+g+')">'+(g<0?'All '+stories.length:swatch(g))+'</button>').join('')+'</div><button class="secondary" onclick="trees()">Family trees</button> <button class="secondary" onclick="owners(2021)">Who owns the badges?</button>'+rows.map(storyButton).join(''),true)
 if(filter<0)go(-36,30,1)
 else {let [,,,a,b]=rows[0],v=points[a].map((x,k)=>x+points[b][k]);go(Math.atan2(v[0],v[2])/rad,Math.asin(v[1]/Math.hypot(...v))/rad,1)}
}
function clearRoute(){hotRoute=-1;$('routeTip').hidden=true;map.style.cursor='grab';dirty=true}
function pickRoute(e){
 const x=e.clientX,y=e.clientY-map.getBoundingClientRect().top
 if(hit.some(p=>!p.w&&Math.hypot(x-p.x,y-p.y)<(mobile?9:7)))return []
 const matches=new Map()
 for(const [i,u,v,dx,dy] of segments){
 const t=clamp(((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(x-u-t*dx,y-v-t*dy)
 if(d<(mobile?10:6)&&d<(matches.get(i)??Infinity))matches.set(i,d)
 }
 return [...matches.keys()].sort((a,b)=>matches.get(a)-matches.get(b))
}
function routeHover(e){
 const ids=pickRoute(e),i=ids[0]??-1,tip=$('routeTip')
 if(i!==hotRoute){hotRoute=i;dirty=true}
 tip.hidden=i<0
 if(i<0)return false
 tip.innerHTML=routeTag(i)+'<strong>'+stories[i][1]+'</strong>'+(ids.length>1?'Choose from '+ids.length+' stories':'')
 tip.style.left=clamp(e.clientX+14,5,innerWidth-tip.offsetWidth-6)+'px'
 tip.style.top=Math.max(4,e.clientY-tip.offsetHeight-12)+'px'
 return true
}
function chooseRoute(ids){
 if(ids.length===1)return readStory(ids[0])
 show('crossing','<div class="tag">Overlapping lines</div><h2>Choose a story</h2>'+ids.map(i=>storyButton(stories[i])).join(''))
}
