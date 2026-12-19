const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const burger=$('#burger'),nav=$('nav')
burger.onclick=()=>burger.setAttribute('aria-expanded',nav.classList.toggle('on'))
function closeNav(){burger.setAttribute('aria-expanded',false);nav.classList.remove('on')}
$('header').addEventListener('click',e=>{if(e.target.closest('a'))closeNav()})
const pins=all('#pins button'),info=$('aside')
function hide(){info.hidden=true;pins.forEach(b=>b.ariaExpanded='false')}
pins.forEach((b,i)=>b.onclick=()=>{
 const on=b.ariaExpanded==='true';hide();if(on)return
 b.ariaExpanded='true';info.hidden=false
 info.innerHTML=['<strong>Fronty w kolorze orzecha</strong>Pionowy rysunek drewna łączy wysokie szafki w jedną płaszczyznę.','<strong>Światło pod półką</strong>Ukryty pasek LED doświetla miejsce pracy i podkreśla fakturę ściany.','<strong>Blat z boczną krawędzią</strong>Kamienny wzór schodzi aż do podłogi, obramowując wyspę.'][i]
 let x=b.offsetLeft,y=b.offsetTop
 info.style.left=Math.max(15,Math.min(x-info.offsetWidth/2,$('.hero').clientWidth-info.offsetWidth-15))+'px'
 info.style.top=(y+info.offsetHeight+55>$('.hero').clientHeight?y-35-info.offsetHeight:y+32)+'px'
})
$('#details').onclick=()=>{$('#pins').hidden=!$('#pins').hidden;$('#details').ariaPressed=String(!$('#pins').hidden)}
document.addEventListener('click',e=>{if(!e.target.closest('#pins'))hide();if(!e.target.closest('header'))closeNav()})
const stage=$('#stage'),unit=$('#unit'),world=$('#world'),wood='var(--wood)',stone='var(--stone)',oak='#c29d73',black='#201e1c'
function el(parent,cl,css=''){let d=document.createElement('div');d.className=cl;d.style.cssText=css;parent.append(d);return d}
function box(parent,x,y,z,w,h,d,paint){
 const v=el(parent,'part','left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;transform:translateZ('+z+'px);--paint:'+paint)
 function face(c,t,s=''){el(v,'face '+c,'transform-origin:0 0;transform:'+t+';'+s)}
 face('front','translateZ('+d+'px)')
 if(parent.classList.contains('hinge'))face('side','translateX('+w+'px) rotateY(180deg)')
 face('side','rotateY(-90deg)','width:'+d+'px')
 face('side','translate3d('+w+'px,0,'+d+'px) rotateY(90deg)','width:'+d+'px')
 face('top','rotateX(90deg)','height:'+d+'px')
 face('side','translate3d(0,'+h+'px,'+d+'px) rotateX(-90deg)','height:'+d+'px')
 return v
}
el(unit,'shadow')
box(unit,-270,151,3,540,23,80,black)
box(unit,-280,-170,0,112,322,90,wood)
box(unit,-168,-170,0,448,102,57,wood)
box(unit,-168,-68,0,448,101,6,stone)
box(unit,-168,33,0,448,119,90,wood)
box(unit,-169,25,0,453,9,101,stone)
box(unit,-168,-69,49,448,3,8,'#ffecb9')
function door(x,y,z,w,h,delay){
 box(unit,x,y,z-15,w,h,15,'linear-gradient(#543723,#bc996d)')
 for(let j=1;j<=Math.floor(h/52);j++)box(unit,x,y+j*46,z,w-1,4,3,oak)
 const p=el(unit,'hinge','left:'+x+'px;top:'+y+'px;--lag:'+delay+'s')
 box(p,1,1,z+4,w-2,h-2,5,wood)
 box(p,w-13,h*.56,z+9,3,Math.min(42,h*.32),3,'#43301d')
}
door(-280,-170,90,112,322,.1)
for(let j=0;j<4;j++)door(-168+j*112,-170,57,112,101,.05*j)
for(let j=0;j<3;j++){
 let p=el(unit,'drawer','left:-168px;top:'+(34+j*39)+'px;--lag:'+j*.11+'s')
 box(p,5,3,14,102,31,80,oak);box(p,9,2,18,94,1,70,'#54341c')
 box(p,1,1,94,110,37,5,wood);box(p,32,8,99,48,3,3,black)
}
door(-56,34,90,112,118,.2);door(56,34,90,112,118,.12)
box(unit,169,35,90,110,115,9,black);box(unit,177,62,99,94,73,2,'linear-gradient(140deg,#544f4a,#141313)');box(unit,180,57,102,87,4,5,'#ada79b')
for(let j=0;j<2;j++)box(unit,183+j*73,43,99,8,8,3,'#8e8a84')
box(unit,172,23,13,105,2,71,black);box(unit,-110,23,22,92,2,54,'#413e39')
box(unit,-68,-29,14,6,55,6,black);box(unit,-68,-29,14,6,6,32,black);box(unit,-68,-29,41,6,16,6,black)
for(const p of all('.hinge')){
 let z=parseFloat(p.firstElementChild.style.transform.slice(11))
 p.style.translate='0 0 '+z+'px'
 for(const c of p.children)c.style.transform='translateZ('+(parseFloat(c.style.transform.slice(11))-z)+'px)'
}
let angle=-19,drag
function rotate(){unit.style.transform='rotateX(-10deg) rotateY('+angle+'deg)';world.style.transform='scale('+Math.min(stage.clientWidth/740,(stage.clientHeight-85)/465)+')'}
new ResizeObserver(rotate).observe(stage);rotate()
stage.onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX,angle];stage.setPointerCapture(e.pointerId);stage.classList.add('moving')}
stage.onpointermove=e=>{if(drag){angle=Math.max(-48,Math.min(48,drag[1]+(e.clientX-drag[0])*.25));rotate()}}
stage.onlostpointercapture=()=>{drag=null;stage.classList.remove('moving')}
stage.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){angle=Math.max(-48,Math.min(48,angle+(e.key==='ArrowRight'?8:-8)));rotate();e.preventDefault()}}
$('#reset').onclick=()=>{angle=-19;rotate()}
$('#open').onclick=e=>{e.target.textContent=unit.classList.toggle('opened')?'Zamknij szafki':'Otwórz szafki'}
const finishes=[[['Orzech','#825237'],['Dąb','#c69b66'],['Kaszmir','#d1c5b7'],['Szałwia','#737961'],['Grafit','#3b3a38']],[['Trawertyn','#e2cfb4'],['Marmur','#f2f1e9'],['Bazalt','#474443'],['Dąb','#c59b67']]],selected=[]
all('.pick').forEach((group,i)=>{
 finishes[i].forEach(([name,color],j)=>{
 let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name)
 const grain=(!i&&j<2)||name==='Dąb'?'repeating-linear-gradient(91deg,#18070013 0px,transparent 2px 4px,#ffdfba12 6px,#20090010 7px 9px),':i?'linear-gradient(145deg,transparent 27%,#89776427 28%,transparent 29% 56%,#55463217 57%,transparent 61%),':''
 const paint=grain+'linear-gradient(115deg,#ffffff1a,#14080019),'+color
 b.style.background=paint;group.querySelector('div').append(b)
 b.onclick=()=>{group.querySelectorAll('button').forEach(x=>x.ariaPressed=String(x===b));group.querySelector('output').value=selected[i]=name;stage.style.setProperty(i?'--stone':'--wood',paint)}
 if(!j)b.click()
 })
})
const names=['Kuchnie','Szafy','Łazienki','Zabudowy','Meble biurowe','Meble pokojowe'],types=['Kuchnia','Szafa','Łazienka','Zabudowa','Meble biurowe','Meble pokojowe','Inne'],light=$('#light'),quote=$('#quote'),sel=$('select')
let pos=0,custom=false
function show(n){
 pos=(n+6)%6;const img=$('#light img');img.src=(pos+1)+'.webp';img.alt=names[pos];$('#light output').value=names[pos]+' · '+(pos+1)+' / 6';if(!light.open)light.showModal()
}
names.forEach((name,i)=>{const b=document.createElement('button');b.innerHTML='<div><img src="'+(i+1)+'.webp" loading="lazy" alt=""></div>'+name+'<span>↗</span>';b.onclick=()=>show(i);$('.gallery').append(b)})
all('#light div button').forEach((b,i)=>b.onclick=()=>show(pos+(i?1:-1)))
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d&&e.target.getBoundingClientRect().left>e.clientX)d.close()}})
document.onkeydown=e=>{if(e.key==='Escape'){hide();closeNav()}if(light.open&&e.key.startsWith('Arrow'))show(pos+(e.key==='ArrowRight'?1:-1))}
let sx;light.ontouchstart=e=>sx=e.touches[0].clientX;light.ontouchend=e=>{let dx=sx-e.changedTouches[0].clientX;if(Math.abs(dx)>50)show(pos+Math.sign(dx))}
types.forEach(t=>sel.add(new Option(t,t)))
function material(){return custom&&sel.selectedIndex===0?'Fronty: '+selected[0]+'. Blat: '+selected[1]+'.':''}
sel.onchange=()=>$('#choice').textContent=material()
all('[href="#wycena"],#save').forEach(b=>b.onclick=e=>{e.preventDefault();custom=b.id==='save';if(custom)sel.selectedIndex=0;sel.onchange();quote.showModal()})
function message(){return ['Dzień dobry,','proszę o wycenę mebli na wymiar.','Projekt: '+sel.value,material(),$('input').value?'Wymiary: '+$('input').value:'',$('textarea').value].filter(Boolean).join('\n')}
$('form').onsubmit=e=>{e.preventDefault();location.href='mailto:kontakt@mebloslaw.czest.pl?subject='+encodeURIComponent('Wycena — '+sel.value)+'&body='+encodeURIComponent(message())}
$('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(message());e.target.textContent='Skopiowano';setTimeout(()=>e.target.textContent='Kopiuj treść',1800)}catch{prompt('Skopiuj treść',message())}}
if(!reduce){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.animate([{opacity:0,transform:'translateY(38px)'},{opacity:1,transform:'none'}],{duration:760,easing:'cubic-bezier(.15,.7,.25,1)'});observer.unobserve(e.target)}}))
 all('h2,.gallery button,article,#materials').forEach(x=>observer.observe(x))
}
