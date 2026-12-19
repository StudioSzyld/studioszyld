const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,photos=[18,7,13,1,4,15,16,11,3],url=n=>photos[n]+'.webp',view=$('#view'),hero=$('#start'),scene=$('.scene'),center=$('#center'),light=$('canvas'),ctx=light.getContext('2d')
let index=0,token=0
async function slide(d){
 const id=++token,n=index=(index+d+3)%3,img=new Image();img.src=url(n);await img.decode();if(id!==token)return
 $('.controls output').value='0'+(n+1);$('.line').style.setProperty('--progress',100*(n+1)/3+'%')
 view.replaceChildren()
 const bg='url('+url(n)+') '+(n===0?'70%':'50%')+' center/cover'
 if(!reduce){
 const count=innerWidth<700?5:8,w=view.clientWidth,h=view.clientHeight
 let queue=[]
 for(let i=0;i<count;i++){
 const strip=document.createElement('div')
 strip.style.cssText='left:'+i*100/count+'%;width:calc('+100/count+'% + 1px);overflow:hidden'
 const part=document.createElement('div')
 part.style.cssText='width:'+w+'px;height:'+h+'px;left:'+(-i*w/count)+'px;background:'+bg
 strip.append(part);view.append(strip)
 const timing={duration:810,delay:36*(d>0?i:count-i),easing:'cubic-bezier(.68,0,.2,1)',fill:'both'}
 strip.animate([{transform:'translateY('+100*d+'%)'},{transform:'none'}],timing)
 queue.push(part.animate([{transform:'translateY('+(-100*d)+'%) scale(1.25)',opacity:.5},{transform:'none',opacity:1}],timing).finished)
 }
 await Promise.all(queue);if(id!==token)return
 }
 view.style.background=bg;view.replaceChildren()
}
all('.controls button').forEach((b,i)=>b.onclick=()=>slide(i?1:-1))
function swipe(el,cb){let x,y;el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});el.addEventListener('touchend',e=>{let dx=x-e.changedTouches[0].clientX;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(y-e.changedTouches[0].clientY))cb(Math.sign(dx))},{passive:true})}
swipe(hero,slide)
const nav=$('nav'),burger=$('#burger')
burger.onclick=()=>burger.setAttribute('aria-expanded',nav.classList.toggle('open'))
nav.onclick=()=>{nav.classList.remove('open');burger.setAttribute('aria-expanded',false)}
if(!reduce){
const points=Array.from({length:48},()=>[Math.random(),Math.random(),Math.random()*2+.25])
let frame,last=0,mx=0,my=0,x=0,y=0
function size(){light.width=Math.min(1450,hero.clientWidth);light.height=hero.clientHeight}
size();addEventListener('resize',size)
hero.onpointermove=e=>{if(e.pointerType=='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}}
function draw(t){
 frame=requestAnimationFrame(draw)
 let p=Math.min(1,Math.max(0,scrollY/hero.offsetHeight))
 x+=(mx-x)*.065;y+=(my-y)*.065
 scene.style.transform='translate3d('+x*14+'px,'+(p*120+y*12)+'px,0) scale('+(1.025+p*.33)+')'
 center.style.translate='0 '+p*65+'px';center.style.opacity=Math.max(0,1-p*1.8)
 if(t-last<33)return;last=t
 let w=light.width,h=light.height;ctx.clearRect(0,0,w,h)
 ctx.globalAlpha=1;let glow=ctx.createRadialGradient(w*(.7+x*.07),h*.26,1,w*.7,h*.26,w*.45);glow.addColorStop(0,'rgba(255,195,100,'+(.14+.035*Math.sin(t*.002))+')');glow.addColorStop(1,'#ffb54100');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
 ctx.fillStyle='#ffdc96'
 for(const [a,b,r] of points){ctx.globalAlpha=.30+.26*Math.sin(t*.001+r*34);ctx.beginPath();ctx.arc(w*a+Math.cos(b*54+t*.0004)*14+x*r*26,(h*(1+b)-t*.009*r%h)%h,r,0,7);ctx.fill()}ctx.globalAlpha=1
}
new IntersectionObserver(([e])=>{cancelAnimationFrame(frame);if(e.isIntersecting)frame=requestAnimationFrame(draw)}).observe(hero)
const reveal=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('appear');reveal.unobserve(e.target)}}))
all('article,.portrait,form,#grid').forEach(el=>reveal.observe(el))
}
const floor=$('#floor'),opts=all('#choices button'),select=$('select')
let angle=-15,start
floor.parentNode.onpointerdown=e=>{if(e.target.closest('button'))return;start=e.clientX-angle*2;e.currentTarget.setPointerCapture(e.pointerId)}
floor.parentNode.onpointermove=e=>{if(start!=null)floor.style.setProperty('--spin',(angle=(e.clientX-start)/2)+'deg')}
floor.parentNode.onlostpointercapture=()=>start=null
for(let i=0;i<6;i++)floor.appendChild(document.createElement('div')).className='table'
function layout(n){
 opts.forEach((b,i)=>b.setAttribute('aria-pressed',n===i))
 $('#desc').textContent=['Dwa rzędy stołów po bokach zostawiają środek sali na pierwszy taniec i zabawę do rana.','Jeden długi stół na komunię, chrzciny lub jubileusz. Wszyscy goście siedzą razem.','Trzy rzędy stołów z przejściem pośrodku. Przy każdym stole jest miejsce na spotkanie w mniejszej grupie.'][n]
 all('.table').forEach((el,i)=>{
 const j=i%3,k=Math.floor(i/3)
 Object.assign(el.style,{left:[6+65*k,8+14*i,9+46*k][n]+'%',top:[14+j*31,43,17+j*28][n]+'%',width:[23,14,36][n]+'%',height:[11,15,10][n]+'%',transitionDelay:i*38+'ms'})
 })
}
opts.forEach((b,n)=>b.onclick=()=>{select.selectedIndex=n;layout(n)});layout(0)
select.onchange=()=>{if(select.selectedIndex<3)layout(select.selectedIndex)}
const dialog=$('dialog');let pos=0
function show(n){pos=(n+photos.length)%photos.length;$('dialog img').src=url(pos);if(!reduce)$('dialog img').animate([{opacity:.2,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:330});$('dialog output').value=(pos+1)+' / '+photos.length;if(!dialog.open)dialog.showModal()}
photos.forEach((id,i)=>{const b=document.createElement('button');b.innerHTML='<img loading="lazy" src="'+url(i)+'" alt="Powiększ zdjęcie sali '+(i+1)+'">';b.onclick=()=>show(i);$('#grid').append(b)})
$('.preview').onclick=()=>show(index);$('dialog>button').onclick=()=>dialog.close()
all('dialog div button').forEach((b,i)=>b.onclick=()=>show(pos+(i?1:-1)))
swipe(dialog,d=>show(pos+d))
document.onkeydown=e=>{if(e.key=='Escape')nav.onclick();if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.matches('input,textarea,select'))return;let d=e.key=='ArrowLeft'?-1:1;if(dialog.open)show(pos+d);else if(scrollY<300)slide(d)}
const date=$('input');date.min=new Date().toLocaleDateString('sv-SE')
$('form').onsubmit=e=>{e.preventDefault();let [type,day,num,msg]=[...e.target.elements].map(el=>el.value);location.href='mailto:matusz1978@interia.pl?subject='+encodeURIComponent(type+' — '+day)+'&body='+encodeURIComponent('Dzień dobry,\nproszę o informację o dostępności sali i wycenę.\n'+type+' · '+day+' · Liczba gości: '+num+'\n'+msg)}
const holder=$('.model')
all('.table').forEach(el=>el.appendChild(document.createElement('i')))
holder.onkeydown=e=>{if(e.key.startsWith('Arrow')){angle+=e.key==='ArrowRight'?12:-12;floor.style.setProperty('--spin',angle+'deg');e.stopPropagation()}}
$('#zenith').onclick=e=>{let flat=floor.classList.toggle('flat');angle=flat?0:-15;floor.style.setProperty('--spin',angle+'deg');e.target.textContent=flat?'Widok 3D':'Widok z góry'}
let loader=new IntersectionObserver(([e])=>{if(e.isIntersecting){loader.disconnect();import('./room.js').catch(()=>holder.classList.remove('live'))}},{rootMargin:'900px'})
loader.observe(holder)
const filters=all('.filter button'),pictures=all('#grid button')
filters.forEach((b,i)=>b.onclick=()=>{
 filters.forEach(x=>x.setAttribute('aria-pressed',x===b))
 $('#grid').classList.toggle('filtered',i!==0)
 pictures.forEach((item,j)=>{item.hidden=i!==0&&([3,5,6,8].includes(j)?2:1)!==i
 if(!item.hidden&&!reduce)item.animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,delay:35*j,fill:'backwards'})})
})
if(!reduce){
 const film=$('.film'),screenBox=$('.sticky')
 let queued=false
 function update(){
 queued=false
 let r=film.getBoundingClientRect(),h=screenBox.offsetHeight
 if(r.bottom<0||r.top>innerHeight)return
 let t=Math.max(0,Math.min(1,-r.top/(r.height-h))),val=(k,v)=>screenBox.style.setProperty('--'+k,v)
 val('iris',(72*t*t*(3-2*t))+'%');val('zoom',1+t*.23);val('zoom2',1.22-.22*t)
 val('one',Math.max(0,1-t*2.7));val('two',Math.max(0,2.7*t-1.7))
 val('dy',-18*t+'%');val('dy2',18*(1-t)+'%')
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update()
}
holder.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))holder.classList.add('turning')})
holder.addEventListener('lostpointercapture',()=>holder.classList.remove('turning'))
