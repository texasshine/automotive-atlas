const $=id=>document.getElementById(id),map=$('map'),ctx=map.getContext('2d'),surface=$('earth'),rad=Math.PI/180,{cos,sin,sqrt,abs,min,max,PI}=Math,clamp=(x,a,b)=>max(a,min(b,x))
let W,H,X,Y,R,dpr,lon=-36,lat=30,zoom=1,hit=[],mobile,short,loaded=false,dirty=true,selected=-1,story=-1,year=2026,active=true,former=true,links=true,labels=true,hover=-1,fly=null,kind='intro'
const pic=new Image(),gl=surface.getContext('webgl',{alpha:true,antialias:false})
// The legacy 4096 × 2048 basemap contains a raster grid and spurious horizontal
// strokes (notably rows 1210–1213 at 16.5° S). Sample either side of each
// stroke without shifting any geography. Both renderers use this same surface.
function terrainTexture(image){
 const w=image.naturalWidth,h=image.naturalHeight
 if(w!==4096||h!==2048)return image
 const base=document.createElement('canvas');base.width=w;base.height=h
 const g=base.getContext('2d',{alpha:false})
 g.drawImage(image,0,0)
 function bridge(vertical,first,last){
  const stripe=(from,to)=>{
   if(vertical)g.drawImage(base,(from+w)%w,0,1,h,to,0,1,h)
   else g.drawImage(base,0,from,w,1,0,to,w,1)
  }
  for(let pos=first;pos<=last;pos++){
   stripe(first-1,pos)
   g.globalAlpha=(pos-first+1)/(last-first+2)
   stripe(last+1,pos)
   g.globalAlpha=1
  }
 }
 for(let i=0;i<24;i++){
  const p=Math.round(i*w/24)
  bridge(true,Math.max(0,p-1),p+2)
  if(i>0&&i<12)bridge(false,p-1,p+2)
 }
 for(const [lo,hi] of [[208,210],[215,218],[237,239],[282,285],[1209,1214],[1982,1984]])bridge(false,lo,hi)
 return base
}
let paint
if(gl){
 const prog=gl.createProgram()
 function shader(type,source){let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)}
 shader(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 uniform vec2 mid,view;uniform float radius;uniform sampler2D tex;
 void main(){
 vec2 v=(gl_FragCoord.xy-mid)/radius;float q=dot(v,v);if(q>1.)discard;
 float z=sqrt(1.-q),c=cos(view.y),s=sin(view.y);
 vec2 uv=vec2(.5+(view.x+atan(v.x,z*c-v.y*s))/6.2831853,.5-asin(clamp(v.y*c+z*s,-1.,1.))/3.141593);
 vec3 t=texture2D(tex,uv).rgb;float light=.68+.43*z-.32*v.x+.29*v.y;
 vec3 col=t*light+vec3(.035,.22,.29)*pow(1.-z,2.)+vec3(.34,.69,.75)*pow(1.-z,12.);
 gl_FragColor=vec4(col,1.);}`)
 gl.linkProgram(prog);gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);let a=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
 let loc=k=>gl.getUniformLocation(prog,k)
 pic.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,terrainTexture(pic));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D);loaded=dirty=true}
 paint=()=>{gl.viewport(0,0,surface.width,surface.height);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(loc('mid'),X*dpr,(H-Y)*dpr);gl.uniform2f(loc('view'),lon*rad,lat*rad);gl.uniform1f(loc('radius'),R*dpr);gl.drawArrays(gl.TRIANGLES,0,3)}
}else{
 let temp=document.createElement('canvas'),t=temp.getContext('2d'),pixels,out=surface.getContext('2d')
 pic.onload=()=>{temp.width=4096;temp.height=2048;t.drawImage(terrainTexture(pic),0,0);pixels=t.getImageData(0,0,4096,2048).data;loaded=dirty=true}
 paint=()=>{let k=min(dpr,850/min(W,H)),w=temp.width=Math.ceil(W*k),h=temp.height=Math.ceil(H*k),im=t.createImageData(w,h),b=im.data,c=cos(lat*rad),s=sin(lat*rad)
 for(let j=0;j<h;j++){let y=(Y-(j+.5)*H/h)/R;if(abs(y)>1)continue
 for(let i=0;i<w;i++){let x=((i+.5)*W/w-X)/R,z=1-x*x-y*y;if(z<0)continue;z=sqrt(z)
 let idx=4*((Math.floor(2048+lon*4096/360+Math.atan2(x,z*c-y*s)*(2048/PI))&4095)+4096*clamp(Math.floor(1024-Math.asin(clamp(y*c+z*s,-1,1))*(2048/PI)),0,2047)),p=(j*w+i)*4,l=.68+.43*z-.32*x+.29*y,f=(1-z)**2
 b[p]=pixels[idx]*l+20*f;b[p+1]=pixels[idx+1]*l+96*f;b[p+2]=pixels[idx+2]*l+118*f;b[p+3]=255}}
 t.putImageData(im,0,0);out.clearRect(0,0,surface.width,surface.height);out.drawImage(temp,0,0,surface.width,surface.height)}
}
pic.src='earth.jpg'
function layout(){
 W=map.clientWidth;H=map.clientHeight;mobile=W<=850;short=innerHeight<=520;dpr=min(devicePixelRatio,2)
 for(let el of [surface,map]){el.width=W*dpr;el.height=H*dpr}dirty=true
}
const globePoint=(lambda,phi)=>[sin(lambda*rad)*cos(phi*rad),sin(phi*rad),cos(lambda*rad)*cos(phi*rad)]
const vec=a=>globePoint(a[4],a[3])
let points=sites.map(vec),gridVisible=true
// Apply exactly the same camera transform to the graticule, sites and routes.
function cameraProjector(){
 const ca=cos(lon*rad),sa=sin(lon*rad),cb=cos(lat*rad),sb=sin(lat*rad)
 return function([x,y,z],h=1){
  const u=z*ca+x*sa
  return [X+R*h*(x*ca-z*sa),Y-R*h*(y*cb-u*sb),y*sb+u*cb]
 }
}
let project=cameraProjector()
function gridCurve(parallel,degrees){
 const span=parallel?360:180
 return Array.from({length:span*4+1},(_,i)=>{
  const angle=i/4-span/2
  return parallel?globePoint(angle,degrees):globePoint(degrees,angle)
 })
}
const parallels=Array.from({length:11},(_,i)=>gridCurve(true,(i-5)*15))
const meridians=Array.from({length:24},(_,i)=>gridCurve(false,i*15-180))
function drawGrid(){
 // Intersect each crossing segment with z=0. Never join across the back.
 const stride=R<1600?4:R<6400?2:1
 function path(curve){
  let [a,b,c]=project(curve[0])
  if(c>=0)ctx.moveTo(a,b)
  for(let i=stride;i<curve.length;i+=stride){
   const [x,y,z]=project(curve[i])
   if((c>=0)!==(z>=0)){
    const f=c/(c-z),u=a+(x-a)*f,v=b+(y-b)*f
    if(z<0)ctx.lineTo(u,v)
    else ctx.moveTo(u,v)
   }
   if(z>=0)ctx.lineTo(x,y)
   a=x;b=y;c=z
  }
 }
 ctx.save()
 ctx.beginPath();ctx.arc(X,Y,R,0,2*PI);ctx.clip()
 ctx.beginPath()
 for(const m of meridians)path(m)
 for(const p of parallels)if(p!==parallels[5])path(p)
 ctx.strokeStyle='rgba(211,244,255,.23)';ctx.lineWidth=.75;ctx.stroke()
 ctx.beginPath();path(parallels[5])
 ctx.strokeStyle='rgba(4,22,33,.55)';ctx.lineWidth=2.6;ctx.stroke()
 ctx.strokeStyle='rgba(239,252,255,.88)';ctx.lineWidth=1.25;ctx.stroke()
 ctx.restore()
}
function markEquator(boxes){
 // Anchor the label to a visible point at 0° latitude. Avoid cities and pins.
 ctx.save();ctx.font='600 11px M, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 const text='0° Equator',half=ctx.measureText(text).width/2+7
 for(const offset of [-.49,.49,-.26,.26,0,-.68,.68]){
  const angle=Math.asin(offset*min(1,W*.48/R))/rad
  const [x,y,z]=project(globePoint(lon+angle,0))
  if(z<=0||Math.hypot(abs(x-X)+half,abs(y-Y)+10)>R-2||x<half+8||x>W-half-55||y<16||y>H-16)continue
  if(boxes.some(([l,t,r])=>x+half+5>l&&x-half-5<r&&abs(y-t)<21))continue
  if(hit.some(p=>abs(x-p.x)<half+12&&abs(y-p.y)<22))continue
  ctx.fillStyle='#08202fee';ctx.strokeStyle='#e0f7ff99';ctx.lineWidth=.85
  ctx.beginPath();ctx.roundRect(x-half,y-10,half*2,20,10);ctx.fill();ctx.stroke()
  ctx.fillStyle='#eefcff';ctx.fillText(text,x,y+.5);break
 }
 ctx.restore()
}
function line(i,j,id){
 let focus=id===story||id===hotRoute,[,color,dash]=groups[category[id]],px,py
 let a=points[i],b=points[j],angle=Math.acos(clamp(a.reduce((n,v,k)=>n+v*b[k],0),-1,1)),start=true
 ctx.beginPath()
 for(let n=0;n<=90;n++){let t=n/90,h=1+min(.128,angle*.11)*sin(PI*t),v=a.map((x,k)=>(x*sin((1-t)*angle)+b[k]*sin(t*angle))/sin(angle)),[x,y,z]=project(v,h)
 if(z<0&&h*h*(1-z*z)<1){start=true;continue}if(start)ctx.moveTo(x,y);else {ctx.lineTo(x,y);segments.push([id,px,py,x-px,y-py])}px=x;py=y;start=false}
 ctx.save();ctx.lineWidth=focus?3.5:2;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.shadowBlur=focus?9:3;ctx.shadowColor=focus?color:'#001320';ctx.stroke();ctx.restore()
}
const closed=a=>a[6]!=null&&a[6]<year,exists=a=>kind==="trace"?(a===sites[fieldStart]||a===sites[fieldStart+1]):(badgeFilter>=0||originMode===isPartsSite(sites.indexOf(a)))&&(badgeFilter<0||badges[sites.indexOf(a)].includes(makes[badgeFilter]))&&a[5]<=year&&(closed(a)?former:active)
function draw(){
 let compact=mobile&&!short,hidden=$('panel').hidden,space=hidden?0:compact?min(H*.56,$('panel').offsetHeight+8):0
 X=W*(hidden||compact?.5:short?.68:kind==='intro'?.599:.64);Y=(H-space)*.5
 R=min((H-space)*.456,W*(compact?.434:hidden?.44:.324))*zoom
 $('halo').style.cssText='left:'+(X-R)+'px;top:'+(Y-R)+'px;width:'+2*R+'px;height:'+2*R+'px'
 project=cameraProjector()
 if(loaded)paint()
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H)
 if(gridVisible)drawGrid()
 ctx.beginPath();ctx.arc(X,Y,R,0,PI*2);ctx.lineWidth=1;ctx.strokeStyle='#8ae7fcad';ctx.stroke()
 if(kind==='energy'){hit=[];segments=[];drawEnergy();return}
 let focus=story<0?[]:stories[story].slice(3,5)
 segments=[]
 if((kind!=="intro"||hidden)&&links&&!originMode&&badgeFilter<0&&(kind!=='genealogy'||story>=0))stories.forEach(([, ,y,a,b],i)=>{if(story>=0?story===i:y<=year&&exists(sites[a])&&exists(sites[b])&&(selected<0||a===selected||b===selected)){if(routeFilter<0||category[i]===routeFilter)line(a,b,i)}})
 hit=[]
 let priority=[...focus,selected,hover,146,150,0,69,7,5,20,47,33,103,27,25,60,6,81,11,52,55,62,57,43,74,58,28,29,50,46,99,94,21,92,8,87,15,32,63,31]
 let all=[...new Set([...priority,...points.keys()])].filter(i=>i>=0&&(exists(sites[i])||focus.includes(i)||i===selected))
 for(let i of all.reverse()){let [x,y,z]=project(points[i]);if(z<.015||x<0||x>W||y<0||y>H)continue
 let emph=kind==="trace"||focus.includes(i)||i===selected||hover===i,old=closed(sites[i]),color=isPartsSite(i)?'#df9aff':old?'#ffc17e':'#75ffe0',r=emph?6:mobile?3.4:4
 hit.push({x,y,i});ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.shadowColor=color;ctx.shadowBlur=emph?16:8;ctx.fillStyle=old?'#13232c':color;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=old?color:'#052c31';ctx.lineWidth=old?1.8:1;ctx.stroke()
 if(emph){ctx.beginPath();ctx.arc(x,y,11,0,7);ctx.strokeStyle=color;ctx.stroke()}}
 let boxes=[]
 ctx.font='650 '+(compact?11:13)+'px M, sans-serif';ctx.textBaseline='middle'
 if(labels)for(let {x,y,i} of hit.reverse()){
 if(boxes.some(b=>b[3]===sites[i][1]))continue; if(!originMode&&badgeFilter<0&&!priority.includes(i)&&zoom<2.1)continue
 let name=sites[i][1],w=ctx.measureText(name).width,tx=x+10,ty=y-13
 if(tx+w>W-46)tx=x-w-10
 if(ty<12||ty>H-15||tx<0||boxes.some(([l,t,r])=>tx<r+14&&tx+w+14>l&&abs(ty-t)<(compact?25:34)))continue
 if(boxes.length>(compact?5:11))break
 ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#071720db';ctx.strokeText(name,tx,ty);ctx.fillStyle='#f4fcff';ctx.fillText(name,tx,ty);boxes.push([tx,ty,tx+w,name]);hit.push({x:tx+w/2,y:ty,i,w})
 }
 if(gridVisible)markEquator(boxes)
}
function go(a,b,z){fly={x:lon,y:lat,z:zoom,dx:((a-lon)%360+540)%360-180,dy:b-lat,dz:z-zoom,start:performance.now()}}
function frame(time){if(fly){let f=fly,t=clamp((time-f.start)/850,0,1),k=t*t*(3-2*t);lon=f.x+k*f.dx;lat=f.y+k*f.dy;zoom=f.z+k*f.dz;if(t===1)fly=null;dirty=true}
 if(dirty){draw();dirty=false}requestAnimationFrame(frame)}
layout();window.addEventListener('resize',layout);new ResizeObserver(()=>dirty=true).observe($('panel'));document.fonts.ready.then(()=>dirty=true)
let fingers=new Map(),tap=null
const distance=()=>{let [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function magnify(k){fly=null;zoom=clamp(zoom*k,.65,32);dirty=true}
function rotate(dx,dy){fly=null;lon=((lon-dx/(rad*R))%360+540)%360-180;lat=clamp(lat+dy/(rad*R),-89,89);dirty=true}
function target(e){let x=e.clientX,y=e.clientY-map.getBoundingClientRect().top,best=mobile?21:13,id=-1;for(let p of hit){let d=Math.hypot(max(0,abs(x-p.x)-(p.w||0)/2),y-p.y);if(d<best){best=d;id=p.i}}return id}
// Compare projected points without moving their coordinates. Ignore the text hitboxes.
function choosePin(id){
 const pin=hit.find(p=>!p.w&&p.i===id)
 if(!pin)return visit(id)
 const d=p=>Math.hypot(pin.x-p.x,pin.y-p.y)
 const nearby=hit.filter(p=>!p.w&&p.i!==id&&d(p)<(mobile?14:9)).sort((a,b)=>d(a)-d(b))
 if(!nearby.length)return visit(id)
 stop()
 const ids=[id,...nearby.map(p=>p.i)]
 const here=ids.every(j=>sites[j][1]===sites[id][1])?escapeHTML(sites[id][1]):'Choose a factory'
 show('pins',`<div class="tag">Overlapping pins · ${year}</div><h2>${here}</h2><p>${ids.length} sites overlap at this zoom. Choose one to visit.</p>${ids.map(siteResult).join('')}`,true)
}
map.onpointerleave=()=>{clearRoute();hover=-1}
map.onpointerdown=e=>{clearRoute();map.setPointerCapture(e.pointerId);fly=null;fingers.set(e.pointerId,e);tap=fingers.size===1?e:null}
map.onpointermove=e=>{let a=fingers.get(e.pointerId);if(!a){if(e.pointerType==='mouse'){let over=routeHover(e),i=over?-1:target(e);if(hover!==i){hover=i;dirty=true}map.style.cursor=over||i>=0?'pointer':'grab'}return}
 let d=fingers.size===2?distance():0;fingers.set(e.pointerId,e)
 if(d)magnify(distance()/d);else{if(tap&&Math.hypot(e.x-tap.x,e.y-tap.y)>6){tap=null;slipAway()}if(!tap)rotate(e.x-a.x,e.y-a.y)}}
map.onpointerup=e=>{fingers.delete(e.pointerId);if(tap){rememberPane();let ids=pickRoute(e);if(ids.length){tap=null;chooseRoute(ids);return}let i=target(e);if(i>=0)kind==="energy"?energyTap(i):choosePin(i)}tap=null}
map.onpointercancel=()=>{fingers.clear();tap=null}
map.onwheel=e=>{e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-100,100)*.002))};map.onkeydown=e=>{let v={ArrowLeft:[30,0],ArrowRight:[-30,0],ArrowUp:[0,30],ArrowDown:[0,-30]}[e.key];if(v)rotate(...v)}
