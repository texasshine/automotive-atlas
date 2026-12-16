let motorTick=0
function engine(){
 stop();selected=story=-1;show('engine',`<div class="tag">The Mechanical Archive</div><h2>One spark, two turns</h2>
 <svg viewBox="0 0 320 240" class="cut" role="img" aria-label="Four-stroke engine with a moving piston, connecting rod, valves and crank">
 <defs><linearGradient id="metal"><stop stop-color="#496577"/><stop offset=".4" stop-color="#dbebe9"/><stop offset="1" stop-color="#426375"/></linearGradient></defs>
 <path d="M103 177V40H50M217 177V40H270" stroke="#536b79" stroke-width="10" fill="none"/>
 <path d="M52 22H142V40H176V22H268" stroke="#536b79" stroke-width="9" fill="none"/>
 <rect id="gas" x="108" y="44" width="104" height="24" fill="#69eed5"/>
 <g stroke="#eef3dc" stroke-width="4"><path id="vinlet" d="M126 7V41m-14 0h28"/><path id="outlet" d="M194 7V41m-14 0h28"/></g>
 <path d="M154 22h12v21h-12z" fill="#f6d693"/><path id="flash" fill="#ffedbf" d="M161 42l-8 13 6-1-1 8 9-13-7 2z"/>
 <circle cx="160" cy="192" r="42" fill="#142e3c" stroke="#557685" stroke-width="2"/>
 <path id="crank" stroke="#f1b573" stroke-linecap="round" stroke-width="18"/><circle cx="160" cy="192" r="5" fill="#14242e"/>
 <g id="piston"><rect x="109" width="102" height="34" rx="3" fill="url(#metal)"/><path d="M110 5H210M110 10H210" stroke="#193b49" stroke-width="3"/></g>
 <path id="rod" stroke="#b9dbd9" stroke-width="11" stroke-linecap="round"/><circle id="pin" cx="160" r="6" fill="#12313e"/><circle id="journal" r="5" fill="#1b343a"/>
 <g font-size="12" fill="#a9d0d4"><text x="4" y="35">Intake</text><text x="271" y="35">Exhaust</text><text x="7" y="198">Crankshaft</text><text id="pistonText" x="230" y="112">Piston</text></g><path d="M79 194h37" stroke="#95b7bb"/><path id="leader" d="M226 109h-9" stroke="#95b7bb"/>
 </svg><div class="row"><button class="secondary" id="spin">Pause</button><strong id="stroke"></strong></div>
 <input aria-label="Crankshaft angle" id="angle" type="range" min="0" max="719" value="0"><small id="degrees"></small><p id="explain"></p>
 <div class="row phases">${['Intake','Compress','Power','Exhaust'].map((n,i)=>'<button class="secondary" data-phase="'+i+'">'+n+'</button>').join('')}</div>
 <p>Try turning the crank slowly. The piston comes to the top twice, but the mixture burns only once. This schematic simplifies valve and spark timing.</p>
 ${ref('https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/internal-combustion-engine-otto-cycle/','NASA · The Otto cycle')}
 <h3>Back to the workshop</h3>${button(66)}`,true)
 let theta=0,last=performance.now(),playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
 function set(id,attr,v){$(id).setAttribute(attr,v)}
 function update(){
 let a=theta*rad,x=160+30*sin(a),y=192-30*cos(a),py=y-sqrt(81**2-(x-160)**2),stage=Math.floor(theta/180),lift=8*abs(sin(a))
 set('piston','transform','translate(0 '+(py-17)+')');set('pin','cy',py);set('pistonText','y',py+3);set('leader','d','M226 '+py+'h-9');set('journal','cx',x);set('journal','cy',y)
 set('rod','d','M160 '+py+'L'+x+' '+y);set('crank','d','M160 192L'+x+' '+y)
 set('gas','height',py-61);set('gas','fill',['#73ede15c','#7fc3f7ab','#ff9747ce','#889eac85'][stage]);set('flash','opacity',abs(theta-360)<19?1:0)
 set('vinlet','transform','translate(0 '+(stage===0?lift:0)+')');set('outlet','transform','translate(0 '+(stage===3?lift:0)+')')
 $('angle').value=theta;$('degrees').textContent=Math.floor(theta)+'° of 720°';$('spin').textContent=playing?'Pause':'Run engine'
 $('stroke').textContent=['Intake','Compression','Power','Exhaust'][stage]
 $('explain').textContent=['The inlet opens. The descending piston draws in air and fuel.','Both valves close. The rising piston squeezes the mixture into a smaller space.','A spark ignites the charge. Expanding gases push the piston down and turn the crank.','The exhaust valve opens. The rising piston pushes the spent gases out.'][stage]
 }
 function tick(t){if(!playing||kind!=='engine'||panel.hidden)return;theta=(theta+min(60,t-last)*.085)%720;last=t;update();motorTick=requestAnimationFrame(tick)}
 function pause(n){playing=false;cancelAnimationFrame(motorTick);theta=n;update()}
 $('spin').onclick=()=>{if(playing)return pause(theta);playing=true;last=performance.now();tick(last)}
 $('angle').oninput=e=>pause(+e.target.value);panel.querySelectorAll('[data-phase]').forEach(b=>b.onclick=()=>pause(+b.dataset.phase*180+90));update();if(playing)tick(last)
}
