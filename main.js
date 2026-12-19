const $=id=>document.getElementById(id), reduce=matchMedia('(prefers-reduced-motion: reduce)')
let index=0,down,spin=0,dx=0,dy=0,anim,angle=0
const featured=[['Polędwiczki w sosie grzybowym','Danie szefa · 39 zł'],['Spaghetti carbonara','Makarony · 30 zł'],['Sałatka z grillowanym kurczakiem','Sałatki · 32 zł']]
function move(){
 anim=0
 const progress=Math.min(scrollY/innerHeight,1)
 angle=reduce.matches?0:spin+progress*36
 if(window.tiltModel){window.tiltModel((-dy*10+progress*23)*Math.PI/180,dx*.24);$('tilt').style.transform='rotateZ('+angle+'deg)'}else
 $('tilt').style.transform='rotateX('+(-dy*9+progress*13)+'deg) rotateY('+dx*11+'deg) rotateZ('+angle+'deg)'
 document.querySelectorAll('.herb').forEach((el,i)=>el.style.transform='translate('+dx*(i?18:-16)+'px,'+(dy*12+progress*(i?-80:55))+'px) rotate('+progress*(i?22:-18)+'deg)')
}
function motion(){if(!reduce.matches&&!anim)anim=requestAnimationFrame(move)}
$('tilt').style.transition='transform .32s ease-out'
$('hero').onpointermove=e=>{if(e.pointerType!=='touch'){dx=e.clientX/innerWidth*2-1;dy=e.clientY/innerHeight*2-1;motion()}}
$('hero').onpointerleave=()=>{dx=dy=0;motion()}
addEventListener('scroll',motion,{passive:true})
function change(n){
 index=(index+3+n)%3;spin+=n*26
 $('meal').src=index+'.webp';$('meal').alt=$('name').textContent=featured[index][0];$('details').textContent=featured[index][1]
 window.setDish?.(index)
 if(!reduce.matches)$('plate').animate([{scale:'.87',opacity:.25,rotate:(-15*n)+'deg'},{scale:'1',opacity:1,rotate:'0deg'}],{duration:480,easing:'ease-out'})
 motion()
}
$('next').onclick=()=>change(1);$('prev').onclick=()=>change(-1)
$('plate').onpointerdown=e=>{down=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}
$('plate').onpointerup=e=>{if(down!=null)change(e.clientX-down>26?-1:1);down=null}
$('plate').onpointercancel=()=>down=null
for(const [x,y,w] of [[5,19,10],[8,17,7],[12,21,6],[1,24,7],[22,9,10],[27,8,6],[89,76,11],[87,78,6],[93,71,7],[17,82,8],[9,73,9],[7,76,6]]) $('spices').insertAdjacentHTML('beforeend','<b style="left:'+x+'%;top:'+y+'%;width:'+w+'px;height:'+w+'px"></b>')
$('hamb').onclick=()=>{$('hamb').setAttribute('aria-expanded',$('nav').classList.toggle('open'));$('hamb').textContent=$('nav').matches('.open')?'×':'☰'}
$('nav').onclick=()=>{if($('nav').matches('.open'))$('hamb').click()}
let current='Dania Szefa',cart={}
const items=Object.values(dishes).flat(),modal=$('modal')
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l')
const cats=[current,'Dania stałe','Pierogi - 10 sztuk','Ryby','Makarony','Sałatki','Dania dla dzieci','Fast Food','Dodatki','Napoje']
function display(){
 const q=clean($('search').value.trim())
 $('tabs').innerHTML=cats.map(c=>'<button aria-pressed="'+(!q&&current===c)+'" class="'+(!q&&current===c?'chosen':'')+'">'+c+'</button>').join('')
 $('list').innerHTML=(q?items.filter(d=>clean(d.join(' ')).includes(q)):dishes[current]).map(d=>{
 const i=items.indexOf(d)
 return '<article><div><strong>'+d[0]+'</strong><small>'+d[1]+'</small></div><b>'+d[2]+' zł</b><button class="add" data-i="'+i+'" aria-label="Dodaj '+d[0]+'">'+(cart[i]?'×'+cart[i]:'+')+'</button></article>'
 }).join('')||'<p>Brak wyników. Spróbuj innej nazwy.</p>'
}
$('tabs').onclick=e=>{if(e.target.matches('button')){current=e.target.textContent;$('search').value='';display()}}
$('search').oninput=display
function count(){
 let money=0,n=0
 for(const [id,k] of Object.entries(cart)){n+=k;money+=items[id][2]*k}
 $('basket').hidden=!n;$('basket').textContent='Moja lista ('+n+') · '+money+' zł'
 return money
}
function summary(){
 const total=count()
 if(!total)return modal.close()
 $('content').innerHTML='<h3>Moja lista</h3>'+Object.entries(cart).map(([id,k])=>'<div class="row"><span>'+items[id][0]+'</span><button aria-label="Usuń porcję" class="add" data-key="'+id+'">−</button>'+k+'<button aria-label="Dodaj porcję" class="add" data-key="'+id+'">+</button></div>').join('')+'<h3>Razem '+total+' zł</h3><p>To lista do zamówienia przez telefon. '+(total<30?'Dowóz od 30 zł.':total>100?'Dowóz gratis.':'Koszt dostawy ustalisz telefonicznie.')+'</p>'
 if(!modal.open)modal.showModal()
}
$('list').onclick=e=>{const i=e.target.dataset.i;if(i==null)return;cart[i]=(cart[i]||0)+1;count();display()}
$('content').onclick=e=>{const i=e.target.dataset.key;if(i==null)return;cart[i]+=e.target.textContent==='+'?1:-1;if(!cart[i])delete cart[i];display();summary()}
$('basket').onclick=summary
document.querySelectorAll('[data-info]').forEach(el=>el.onclick=()=>{
 $('content').innerHTML='<h3>'+(el.classList.contains('link')?'Rezerwacja stolika':'Przyjęcie w Rozmarynie')+'</h3><p>Zadzwoń i podaj datę, godzinę oraz liczbę osób. Restauracja potwierdzi dostępność telefonicznie.</p><p>ul. św. Rocha 91, Częstochowa</p>';modal.showModal()
})
modal.querySelector('.close').onclick=()=>modal.close()
display()
