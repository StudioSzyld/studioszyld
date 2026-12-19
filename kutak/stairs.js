const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],c=$('canvas'),ctx=c.getContext('2d'),stage=$('.stage'),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x)
let w,h,unit,angle=.66,tilt=.42,material=0,rail=0,solid=0,build=motion?0:1,drag,frame=0,play=0,active=false,manual=!motion,played=false
const paints=[['Dąb','#b37943','#e6b778'],['Jesion','#bb9b70','#ebd5b1'],['Buk','#b36945','#e4a77b'],['Sosna','#cca15b','#f4ddae']]
const textures=paints.map(([name,color,light],id)=>{
 let s=document.createElement('canvas');s.width=420;s.height=130;let g=s.getContext('2d'),grad=g.createLinearGradient(0,0,350,123)
 grad.addColorStop(0,light);grad.addColorStop(1,color);g.fillStyle=grad;g.fillRect(0,0,420,130)
 let seed=213+id;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<320;i++){let y=rand()*140,a=rand()*9;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(170,y-a,235,y+a,420,y-6);g.lineWidth=.2+rand()*1.8;g.strokeStyle=rand()>.42?'#48200919':'#fff0c51f';g.stroke()}
 let btn=document.createElement('button');btn.title=name;btn.setAttribute('aria-label',name);btn.style.background='center/cover url('+s.toDataURL()+')';$('.woods').append(btn);btn.onclick=()=>{material=id;choose()};return s
})
let ca,sa,ct,st
function point(x,y,z){return [w*.5+(x*ca+z*sa)*unit,h*.515+((z*ca-x*sa)*st-y*ct)*unit]}
function face(a,b,d,e,color,dark=0){
 ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...d);ctx.lineTo(...e);ctx.closePath()
 if(color==='wood'){
 ctx.save();ctx.clip();ctx.transform((b[0]-a[0])/418,(b[1]-a[1])/418,(e[0]-a[0])/128,(e[1]-a[1])/128,a[0],a[1]);ctx.drawImage(textures[material],-1,-1);ctx.restore()
 }else{ctx.fillStyle=color;ctx.fill()}
 if(dark){ctx.fillStyle='rgba(29,12,2,'+dark+')';ctx.fill()}
 ctx.lineWidth=.55;ctx.strokeStyle='#321e0c47';ctx.stroke()
}
function block(x,y,z,sx,sy,sz,color='wood',slope=0){
 const pt=(i,j,k)=>point(x+i*sx,y+j*sy+i*slope,z+k*sz)
 let a=pt(0,1,0),b=pt(1,1,0),d=pt(1,1,1),e=pt(0,1,1),l=pt(0,0,1),r=pt(1,0,1)
 face(e,d,r,l,color,.26)
 if(sa>0)face(a,e,l,pt(0,0,0),color,.44)
 else face(d,b,pt(1,0,0),r,color,.39)
 face(a,b,d,e,color)
}
function render(){
 ca=Math.cos(angle);sa=Math.sin(angle);ct=Math.cos(tilt);st=Math.sin(tilt)
 ctx.clearRect(0,0,w,h);unit=Math.min(w/505,(h-115)/415)
 ctx.save();ctx.translate(w*.5,h*.515+unit*121*ct);ctx.transform(ca,-sa*st,sa,ca*st,0,0);ctx.scale(unit*1.1,unit*.38)
 let g=ctx.createRadialGradient(0,0,0,0,0,225);g.addColorStop(0,'#5e3b1a3b');g.addColorStop(1,'#36220400');ctx.fillStyle=g;ctx.fillRect(-225,-225,450,450);ctx.restore()
 const progress=i=>ease(clamp((build*16-i)/3))
 for(let i=0;i<12;i++){
 let n=sa>0?11-i:i,p=progress(n);if(!p)continue
 ctx.globalAlpha=p;let x=n*30-180,y=n*17-123+(1-p)*75,z=-58-(1-p)*100
 if(solid)block(x,y-17,z+1,4,18,114)
 if(!solid){for(let k of [14,94])block(x-1,y-20,z+k,31,13,9,'#42362b',17)}
 block(x-1,y,z,32,5,116)
 }
 ctx.globalAlpha=1
 if(rail!==2){
 const shade=rail===0?'#302e29':'wood'
 for(let i=0;i<12;i++){
 let n=sa>0?11-i:i,p=ease(clamp((build*17-n-2)/3)),x=n*30-173,y=n*17-118
 if(!p)continue
 for(let k of [0,15])block(x+k,y,50,rail===0?2:4,(83+k*17/30)*p,3,shade)
 }
 let q=ease(clamp((build-.72)/.28));if(q)block(-177,-38,48,357*q,6,8,'wood',202.3*q)
 }
}
function draw(t){frame=0
 if(play){build=clamp((t-play)/2300);if(build===1)play=0;else schedule()}
 render()
}
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function resize(){let r=stage.getBoundingClientRect();w=r.width;h=r.height;let pixel=Math.min(devicePixelRatio,2);c.width=Math.round(w*pixel);c.height=Math.round(h*pixel);ctx.setTransform(pixel,0,0,pixel,0,0);schedule()}
new ResizeObserver(resize).observe(stage);resize()
function finish(){manual=true;play=0;build=1;schedule()}
function repeat(){manual=true;played=true;play=motion?performance.now():0;build=motion?0:1;schedule()}
function scrollScene(){
 if(!active||!motion||manual)return
 const r=$('#budowa').getBoundingClientRect(),space=r.height-$('#model').offsetHeight
 if(space<80){if(!played&&stage.getBoundingClientRect().top<innerHeight*.72)repeat();return}
 let t=clamp((innerHeight*.44-r.top)/(space+innerHeight*.33))
 build=t;angle=1.14-t*.54;tilt=.22+.22*t;schedule()
}
new IntersectionObserver(([e])=>{active=e.isIntersecting;if(active)scrollScene()},{rootMargin:'150px'}).observe(stage)
addEventListener('scroll',scrollScene,{passive:true})
$('#restart').onclick=repeat
c.onpointerdown=e=>{finish();drag=[angle,e.clientX,tilt,e.clientY];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(!drag)return;angle=Math.max(-1.43,Math.min(1.43,drag[0]+(e.clientX-drag[1])*.008));tilt=Math.min(.87,Math.max(.09,drag[2]+(e.clientY-drag[3])*.003));schedule()}
c.onlostpointercapture=()=>drag=null
function rotate(n){angle=Math.min(1.43,Math.max(-1.43,angle+n));finish()}
$('#minus').onclick=()=>rotate(-.27);$('#plus').onclick=()=>rotate(.27)
c.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowRight'?.2:-.2)}}
function choose(initial=false){
 if(!initial)finish()
 ;['.woods','#type','#rail'].forEach((s,i)=>all(s+' button').forEach((b,j)=>b.setAttribute('aria-pressed',j===[material,solid,rail][i])))
 $('#wood').value=paints[material][0]
 $('#summary').textContent=paints[material][0]+' · '+(solid?'pełna zabudowa':'konstrukcja ażurowa')+' · '+['balustrada metalowa','balustrada drewniana','bez balustrady'][rail]
 schedule()
}
all('#type button').forEach((b,i)=>b.onclick=()=>{solid=i;choose()})
all('#rail button').forEach((b,i)=>b.onclick=()=>{rail=i;choose()});choose(true)
const menu=$('#menu'),nav=$('nav')
function closeMenu(){menu.ariaExpanded='false';nav.classList.remove('on')}
menu.onclick=()=>menu.ariaExpanded=String(nav.classList.toggle('on'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))closeMenu()})
document.onkeydown=e=>{if(e.key==='Escape')closeMenu()}
all('[href="#model"]').forEach(a=>a.onclick=e=>{e.preventDefault();let target=$('#budowa').offsetTop+Math.max(0,$('#budowa').offsetHeight-$('#model').offsetHeight-parseFloat(getComputedStyle($('#budowa')).paddingBottom));window.scrollTo(0,target);if(manual||!motion)finish()})
$('#plan').onclick=()=>$('#kontakt').scrollIntoView()
function message(){return 'Dzień dobry, proszę o wycenę schodów. '+$('#summary').textContent+'. '+($('input').value?'Wysokość: '+$('input').value+' cm. ':'')+$('textarea').value}
$('form').onsubmit=e=>{e.preventDefault();location.href='sms:+48508071289'+(/iPhone|iPad/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(message())}
$('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(message());e.target.textContent='Skopiowano';setTimeout(()=>e.target.textContent='Kopiuj treść',1800)}catch{prompt('Skopiuj zapytanie',message())}}
;[5,9,13,15,19,20].forEach((n,i)=>{let img=new Image();img.loading='lazy';img.src=n+'.jpg';img.alt='Schody z archiwum KUTAK, realizacja '+(i+1);$('.photos').append(img)})
