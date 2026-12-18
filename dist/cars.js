// US-market AALA records. Year, make, carline, combined content %, assembly, engine, transmission.
// Commas separate alternatives. An absent field is never treated as local production.
const CarAtlas=(()=>{
const refs={"18":"https://www.nhtsa.gov/sites/nhtsa.gov/files/documents/2018_aala_alpha_09102018_0.pdf","24":"https://www.nhtsa.gov/sites/nhtsa.gov/files/2023-12/MY2024-AALA-Alphabetical-12-5-23.pdf#page=1","old":"https://pressroom.toyota.com/2018-toyota-tundra-full-size-pickup-does-everything-big-way/","seat":"https://www.adient.com/about-us/locations/avanzar-san-antonio/","met":"https://pressroom.toyota.com/toyota-tundra-adds-enhancements-for-2024-model-year/","gr":"https://magna-na.magna.com/docs/default-source/magna-steyr/environmental/magna_performance_report_2021_en.pdf?sfvrsn=d9d6d642_12#page=5","vette":"https://media.gm.com/dld/content/dam/Media/images/US/Racing/Chevrolet/Corvette/Corvette-Press-Kits/PressKit-2015-1/2015%20Corvette%20C7R%20Introduction#page=2","law":"https://www.nhtsa.gov/part-583-american-automobile-labeling-act-reports"}
const places={
 US:['United States',-98,39],J:['Japan',138,36],M:['Mexico',-102,23],K:['South Korea',128,36],G:['Germany',10,51],A:['Austria',14,47],CN:['Canada',-105,55],TH:['Thailand',101,15],SP:['Spain',-4,40],CH:['China',105,35]
}
const data=`24 Toyota Tundra 55 US US US
18 Toyota Tundra 65 US US J,US
24 Toyota Tundra_Hybrid 50 US US US
24 Toyota GR_Supra 0 A A G
24 BMW Z4 0 A A G
24 Toyota GR86 0 J J J
24 Subaru BRZ 0 J J J
18 Subaru BRZ 0 J J J
18 Chevrolet Corvette 67 US US US,M
24 Chevrolet Corvette 40 US US US
24 Ford F-150 32 US US,M US
18 Ford F-150 65 US US,M US
24 Ford Bronco 18 US M,US US
24 Ford Bronco_Sport 20 M SP,M US
24 Ford Mustang 60 US US,M US,CH,M
24 Ford Maverick 20 M M,US US
24 Ford Ranger 8 US US US
24 Ford Expedition 25 US M US
24 Ford Escape 32 US M,US US
24 Lincoln Navigator 23 US M US
24 Cadillac Escalade 37 US US US
24 Chevrolet Colorado 51 US US US
24 Chevrolet Silverado 37 US,M US,M US
24 Chevrolet Suburban 37 US US,M US
24 Chevrolet Tahoe 37 US US,M US
24 GMC Sierra 37 US,M,CN US,M US
24 Honda Odyssey 70 US US US
18 Honda Odyssey 75 US US US
24 Honda Ridgeline_AWD 70 US US US
18 Honda Ridgeline_AWD 75 US US US
24 Acura RDX_AWD 65 US US US
18 Acura RDX_AWD 65 US US US
24 Acura MDX_FWD 65 US US US
24 Acura MDX_AWD 65 US US M
18 Acura MDX_AWD 70 US US US
24 Acura MDX_AWD_Type_S 55 US J US
24 Hyundai Santa_Cruz 55 US US US,K
24 Hyundai Palisade 2 K K K
24 Kia Telluride 60 US K US
24 Kia Soul 1 K K K
24 Kia Sorento_Hybrid 1 K K K
24 Kia Sportage_Hybrid 0 K K K
24 Mazda CX-50 50 US M,J J
24 Mazda CX-5 5 J J J
24 Mazda MX-5_Miata 0 J J J
24 Nissan GT-R 0 J J J
18 Nissan GT-R 0 J J J
24 Nissan Frontier 40 US US J
24 Nissan Pathfinder 50 US US US
18 Nissan Pathfinder 55 US US M
24 Nissan Altima_4-cyl 50 US US M
18 Nissan Altima_4-cyl 55 US US M
24 Nissan Rogue 25 US,J J M,J
24 Subaru Impreza 5 J J J
18 Subaru Impreza 40 US J J
24 Subaru Outback 50 US J J
18 Subaru Outback 45 US J J
24 Subaru Legacy 50 US J J
18 Subaru Legacy 45 US J J
24 Subaru Forester 0 J J J
18 Subaru Forester 0 J J J
24 Toyota 4Runner 0 J J J
18 Toyota 4Runner 0 J J J
24 Toyota Camry 70 US J,US J,US
18 Toyota Camry 55 US,J US,J US,J
24 Toyota Camry_Hybrid 50 US US J
18 Toyota Camry_Hybrid 45 US US J
24 Toyota Corolla 55 US J,US J
18 Toyota Corolla 60 US,CN US J
24 Toyota Corolla_Hybrid 0 J J J
24 Toyota GR_Corolla 0 J J J
24 Toyota Highlander 65 US US,J J,US
18 Toyota Highlander 60 US US,J J
24 Toyota Highlander_Hybrid 55 US US J
18 Toyota Highlander_Hybrid 40 US J J
24 Toyota Land_Cruiser 0 J J J
24 Toyota Prius 0 J J J
24 Toyota Sequoia_Hybrid 50 US US US
18 Toyota Sequoia 60 US US US
24 Toyota Sienna 60 US US J
18 Toyota Sienna 60 US US J
18 Toyota Tacoma 60 US,M US,J US,TH,J
24 Lexus RC_F 0 J J J
18 Lexus RC_F 0 J J J
24 Lexus TX_500h 50 US J J
24 Lexus NX_450h+ 0 J J J`
const cars=data.split('\n').map(row=>{
 const [y,make,m,p,...origins]=row.split(' '),model=m.replaceAll('_',' '),name='20'+y+' '+make+' '+model
 return {y,make,model,name,p:+p,id:name.toLowerCase().replaceAll(' ','-').replace('+','-plus'),parts:origins.map(x=>x.split(','))}
})
const find=id=>cars.find(c=>c.id===id)
const tone=['#72ebc3','#86c8ff','#ffc276']
function owner(c){
 return ({Toyota:'Toyota Motor Corporation',Lexus:'Toyota Motor Corporation',BMW:'BMW AG',Ford:'Ford Motor Company',Lincoln:'Ford Motor Company',Chevrolet:'General Motors',GMC:'General Motors',Cadillac:'General Motors',Acura:'Honda Motor Co.',Honda:'Honda Motor Co.',Mazda:'Mazda Motor Corporation',Nissan:'Nissan Motor Co.',Subaru:'Subaru Corporation',Kia:'Hyundai Motor Group',Hyundai:'Hyundai Motor Group'})[c.make]
}
function reach(c){const n=new Set(c.parts.flat()).size;return n+' '+(n===1?'country':'countries')+(c.parts.some(a=>a.length>1)?' possible':'')}
function pair(c){
 const twins={'GR Supra':'Z4',Z4:'GR Supra',GR86:'BRZ',BRZ:'GR86','MDX AWD':'MDX AWD Type S','MDX AWD Type S':'MDX AWD',Bronco:'Bronco Sport','Bronco Sport':'Bronco'}
 return cars.find(d=>d.model===twins[c.model]&&d.y===c.y)||cars.find(d=>c!==d&&c.model===d.model&&c.make===d.make)||cars[(cars.indexOf(c)+1)%cars.length]
}
const titles=['Final assembly','Engine','Transmission']
const list=arr=>arr.map(k=>places[k][0]).join(' or ')
const options=(values,v)=>[...new Set(values)].sort().map(x=>'<option '+(v===x?'selected':'')+'>'+x+'</option>').join('')
function choose(step){
 const subset=cars.filter(c=>'20'+c.y===$('cy').value)
 if(step===1)$('cm').innerHTML=options(subset.map(c=>c.make),$('cm').value)
 const group=subset.filter(c=>c.make===$('cm').value)
 $('cv').innerHTML=options(group.map(c=>c.model),$('cv').value)
}
function start(id){
 stop()
 const c=find(id)||cars[0]
 show('carStart',`<div class="tag">Automotive Passport · US editions</div><h2>Where was your car made?</h2>
 <p>Choose a year, make and model.</p>
 <div class="cp"><div class="cpgrid">
 <label>Year<select id="cy" onchange="CarAtlas.choose(1)">${options(['2018','2024'],'20'+c.y)}</select></label>
 <label>Make<select id="cm" onchange="CarAtlas.choose(2)"><option>${c.make}</option></select></label></div>
 <label>Model<select id="cv"><option>${c.model}</option></select></label>
 <button class="cta" onclick="CarAtlas.submit()">Open passport →</button>
 <small>${cars.length} selected US-market reports · 2018 and 2024</small>
 <h3>Try a pair</h3>${menuItem('Supra or Z4?','Two badges, one Austrian factory', "CarAtlas.open('2024-toyota-gr-supra')")}
 ${menuItem('Six years in San Antonio','Compare the Tundra in 2018 and 2024',"CarAtlas.open('2018-toyota-tundra')")}
 ${menuItem('Corvette and C7.R','Compare transmission origins',"CarAtlas.open('2018-chevrolet-corvette')")}</div>`,true)
 choose(1)
}
function submit(){const c=cars.find(c=>'20'+c.y===$('cy').value&&c.make===$('cm').value&&c.model===$('cv').value);if(c)open(c.id)}
const label=(name,value,level,action='')=>`<button class="cpRow" style="--tone:${tone[level]}" ${action?'onclick="'+action+'"':'disabled'}><span>${name}<small>${['Confirmed','Model record','Possible'][level]}</small></span><b>${value}${action?' ↗':''}</b></button>`
function report(c){
 const d=pair(c),tex=c.model.startsWith('Tundra')
 const first=tex?'San Antonio, TX':null
 const rows=[1,2,0].map(i=>{const a=c.parts[i];return label(titles[i],i===0&&first?first:list(a),i===0&&first?0:a.length>1?2:1,"CarAtlas.focus("+i+")")}).join('')
 return `<section class="cp" data-car="${c.id}" data-focus="0">
 <div class="tag">Automotive Passport · US market</div><h2>${c.name}</h2>
 ${rows}
 <div class="cpMeter"><span>Parent company</span><b>${owner(c)}</b></div>
 <div class="cpMeter"><span>Global reach</span><b>${reach(c)}</b></div>
 <div class="row"><button class="cta" onclick="CarAtlas.share()">Share passport</button><button class="secondary" onclick="CarAtlas.start('${c.id}')">Try another</button></div>
 <button class="cpEntry" onclick="CarAtlas.save()">Save passport image ↓</button><div id="cpStatus" role="status"></div>
 ${menuItem((d.model===c.model?'Compare · ':'Next · ')+d.name,'Open passport →',"CarAtlas.open('"+d.id+"')")}
 <details><summary>Sources &amp; evidence</summary>
 <p>Green confirms the factory for this model year. Blue identifies a reported country or documented model program. Amber means an option or possible supplier. Check the original window label for a specific build.</p>
 <p>Tap a system to turn the globe. Country markers are approximate. Tap again to cycle through alternatives. Global reach counts distinct countries listed across these three systems, including alternatives. Parent refers to the brand group. A single vehicle may use fewer countries.</p>
 <div class="refs">${ref(c.id==="2024-toyota-sequoia-hybrid"?"https://www.nhtsa.gov/sites/nhtsa.gov/files/2025-02/MY2024-AALA-Alphabetical-2.4.25.pdf#page=5":refs[c.y],'NHTSA · 20'+c.y)} ${d.y!==c.y?ref(refs[d.y],'NHTSA · 20'+d.y):''} ${ref(refs.law,'How to read the label')}
 ${tex?ref(refs[c.y==='18'?'old':'met'],'Toyota Texas'):''}</div></details></section>`
}
function open(id){
 const c=find(id);if(!c)return start()
 stop();selected=story=trip=-1;badgeFilter=-1;originMode=false
 setYear(2000+Number(c.y))
 show('carReport',report(c),true)
 focus(0,true)
}
function current(){return panel.querySelector('[data-car]')}
function focus(i,initial=false){
 const el=current(),c=find(el.dataset.car),a=c.parts[i]
 const j=(!initial&&+el.dataset.focus===i)?(+el.dataset.alt+1)%a.length:0
 el.dataset.focus=i;el.dataset.alt=j
 const k=a[j],tex=i===0&&c.model.startsWith('Tundra')
 const pt=tex?[-98.54,29.25]:places[k].slice(1)
 el.dataset.point=pt.join(',');el.dataset.place=tex?'San Antonio':places[k][0]
 el.querySelectorAll('.cpRow').forEach((b,n)=>{if(n<3)b.setAttribute('aria-pressed',String(i===[1,2,0][n]))})
 if(!initial&&mobile&&tall)resizeSheet(false)
 go(...pt,1.05);dirty=true
}
function draw(){
 const el=current();if(!el?.dataset.point)return
 const [a,b]=el.dataset.point.split(',').map(v=>v*rad)
 const [x,y,z]=project([sin(a)*cos(b),sin(b),cos(a)*cos(b)])
 if(z<0)return
 const color=el.querySelector('[aria-pressed=true].cpRow')?.style.getPropertyValue('--tone')||tone[1]
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.fillStyle=color
 ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill()
 ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.stroke()
 ctx.font='bold 13px M,sans-serif';ctx.textAlign='center'
 const text=titles[+el.dataset.focus]+' · '+el.dataset.place
 const w=ctx.measureText(text).width+22,u=clamp(x,w/2+4,W-w/2-4)
 ctx.fillStyle='#06131cf2';ctx.fillRect(u-w/2,y-49,w,26);ctx.fillStyle=color;ctx.fillText(text,u,y-31);ctx.restore()
}
function save(){
 const c=find(current().dataset.car),card=document.createElement('canvas')
 card.width=1200;card.height=1200
 const g=card.getContext('2d'),bg=g.createLinearGradient(0,0,1200,1200)
 bg.addColorStop(0,'#102e38');bg.addColorStop(1,'#030c14');g.fillStyle=bg;g.fillRect(0,0,1200,1200)
 g.save();g.translate(1030,104);g.rotate(-.35);g.strokeStyle='#71ebc454';g.lineWidth=3
 for(const w of [45,112,165,202]){g.beginPath();g.ellipse(0,0,w,202,0,0,7);g.stroke()}
 for(const y of [-145,-80,0,80,145]){let w=Math.sqrt(202**2-y*y);g.beginPath();g.moveTo(-w,y);g.lineTo(w,y);g.stroke()}g.restore()
 function print(s,x,y,px,color='#f4fcfa',space=1040){
 g.font='bold '+px+'px M, sans-serif';g.fillStyle=color;g.fillText(s,x,y,space)
 }
 print('AUTOMOTIVE ATLAS    /    PASSPORT',75,100,32,tone[0])
 print(c.name,75,249,76)
 c.parts.forEach((a,i)=>{
 const y=355+165*i,tx=i===0&&c.model.startsWith('Tundra'),col=tone[tx?0:a.length>1?2:1]
 g.fillStyle=col;g.fillRect(75,y-25,6,109)
 print(titles[i].toUpperCase()+(a.length>1?'  ·  POSSIBLE SOURCES':''),110,y,26,col)
 print(tx?'San Antonio, Texas':list(a),110,y+72,52)
 })
 print('Parent company    /    '+owner(c),75,893,40,tone[1])
 print('Global reach    /    '+reach(c),75,971,40,tone[1])
 print('NHTSA · US market · Listed origins include build alternatives',75,1030,26,'#b6cdd2')
 print('Where was yours made?',75,1130,38,tone[0],455)
 print('texasshine.github.io/automotive-atlas',585,1130,28,'#e7f1fa',540)
 const preview=document.createElement('dialog'),image=new Image(),link=document.createElement('a')
 preview.setAttribute('aria-label','Passport image')
 image.alt=c.name+' passport';image.src=card.toDataURL('image/png')
 image.style.cssText='max-width:min(84vw,62dvh,600px);width:100%;height:auto'
 link.href=image.src;link.download=c.id+'.png';link.textContent='Download PNG ↓'
 link.style.cssText='color:#7bf3d9;display:inline-block;padding:14px 0'
 const done=document.createElement('button')
 done.textContent='Close';done.style.cssText='float:right;padding:14px'
 done.onclick=()=>preview.close()
 const help=document.createElement('p');help.textContent='On a phone, touch and hold the image to save it.'
 help.style.cssText='max-width:76vw;font-size:14px;margin:12px 0 0;color:#b9d1d5'
 preview.append(image,help,link,done);document.body.appendChild(preview)
 preview.onclose=()=>preview.remove();preview.showModal()
}

async function share(){
 const c=find(current().dataset.car),s=$('cpStatus')
 const url=location.origin+location.pathname+'?v=16.3.1#car='+c.id
 const title=c.name+' · Automotive Passport',text=c.name+' · '+owner(c)+' · '+reach(c)
 if(navigator.share)try{await navigator.share({title,text,url});return}catch(err){if(err.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);s.textContent='Passport link copied'}catch{const field=document.createElement('input');field.readOnly=true;field.value=url;field.setAttribute('aria-label','Passport link');s.replaceChildren(field);field.select()}
}
return {models:name=>cars.filter(c=>c.make===name),start,choose,submit,open,share,save,draw,focus}
})()

