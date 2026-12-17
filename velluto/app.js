const $=id=>document.getElementById(id),mobile=matchMedia('(max-aspect-ratio:4/5)'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
const menu=[
['Przystawki','Antipasti',['Burrata',42,'Pomidory confit, bazylia, oliwa z Apulii'],['Vitello tonnato',48,'Cielęcina, sos tuńczykowy, kapary'],['Focaccia',26,'Rozmaryn, sól morska, oliwa']],
['Dania główne','Secondi',['Tagliatelle',76,'Czarna trufla, masło, parmezan'],['Branzino',98,'Labraks, koper włoski, cytryna'],['Risotto',68,'Szafran, pieczona dynia, szałwia']],
['Desery','Dolci',['Tiramisù',34,'Mascarpone, espresso, kakao'],['Panna cotta',32,'Wanilia, maliny, pistacje'],['Affogato',25,'Lody śmietankowe, espresso']],
['Napoje','Bevande',['Limonata',22,'Cytryny z Amalfi, mięta, lód'],['Aranciata',21,'Czerwone pomarańcze, rozmaryn'],['Espresso',14,'Arabika, palona w Neapolu']]]
let faces=['<small>Ristorante</small><strong>Velluto</strong><small>La carta</small>',...menu.map(([title,it,...rows],i)=>'<small>'+it+' · 0'+(i+1)+'</small><h2>'+title+'</h2>'+rows.map(([dish,price,desc])=>'<article><b>'+price+' zł</b>'+dish+'<p>'+desc+'</p></article>').join('')),'<small>Velluto · Kraków</small><h2>Twój stolik</h2><i>Wtorek – niedziela<br>16.00 – 23.00</i><button onclick="reserve()">Zarezerwuj stolik</button><small>Projekt koncepcyjny</small>']
const invitation=document.createElement('section')
invitation.className='invitation'
invitation.innerHTML='<div class="ticket">'+faces.pop()+'</div>'
$('table').append(invitation)
$('book').innerHTML=faces.map((html,i)=>'<div class="page"><div class="face '+(!i?'cover':'')+'">'+html+'</div>'+(i<4?'<div class="face back"><img alt="" src="d'+i+'.webp"><i>'+menu[i][2][0]+'</i></div>':i===4?'<div class="face back cover"><strong>Velluto</strong></div>':'')+'</div>').join('')
document.getElementById('book').append(sheet)
let unit,pos=0,target=0,frame=0,active=-1,timer
const pages=[...document.querySelectorAll('.page:not(.sheet)')],clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
function render(){
let p=reduce.matches?Math.round(pos):pos,o=ease(p/0.85),travel=ease(p/1.76),t=ease((p-1.04)/.96),open=ease(p-2)
$('entry').style.transform='translate(-50%,-50%) scale('+(1+1.55*ease(p/.99))+')'
$('entry').hidden=p>=.98
$('left').style.transform='rotateY('+o*95+'deg)'
$('right').style.transform='rotateY('+(-o*95)+'deg)'
$('intro').style.opacity=1-ease(p*2.7)
$('intro').style.transform='scale('+(1+o)+')'
const angle=t*Math.PI/2, z=1.16*(1-ease((p-.95)/1.05)), h=1.35
const y=h*Math.cos(angle)-z*Math.sin(angle), depth=h*Math.sin(angle)+z*Math.cos(angle)
const glReady=paintRoom?.(p,travel,angle*.83)
lighting(p,travel,angle*.83)
$('room').style.transform=glReady?'none':'scale('+(1+travel*.78)+') translateY('+(-t*14)+'%)'
$('table').style.transform='translate3d(0,'+y*100+'vh,'+(h-depth)*100+'vh) rotateX('+(90-t*90)+'deg)'
$('table').style.visibility=p<=1.04?'hidden':'visible'
const closeBook=ease((p-6.02)/.46), away=ease((p-6.49)/.29), reveal=ease((p-6.77)/.22)
const offset=mobile.matches?100*closeBook:50*(open+closeBook)
$('book').style.transform='translateX('+offset+'%) translateX('+(-110*away)+'vw) rotateZ('+(-6*(1-open)-5*away)+'deg)'
$('book').style.visibility=away===1?'hidden':''
invitation.hidden=reveal===0
invitation.inert=reveal<.95
invitation.style.opacity=reveal
invitation.style.transform='translateY('+((1-reveal)*32)+'%) rotate('+((1-reveal)*6)+'deg)'
pages.forEach((el,i)=>{
let f=i===4?closeBook:ease((p-2-i-.09)/.77)
el.style.transform='translateZ('+(f>.5?i:6-i)*.32+'px) rotateY('+(-179.94*f)+'deg)'
const bent=bend(el,i,f,mobile.matches)
el.style.visibility=away===1||bent||(mobile.matches&&f>.53&&i!==4&&closeBook===0)?'hidden':'visible'
el.inert=i!==Math.round(p)-2
})
$('progress').style.transform='scaleX('+p/7+')'
let n=Math.round(p)
if(n!==active){
active=n
$('counter').innerText='0'+(n+1)+'   /   08'
$('prev').hidden=!n
$('forward').hidden=n===0||n===7
$('next').className=n===0?'start':''
$('next').textContent=['Przewiń, aby wejść','Podejdź do stolika','Otwórz kartę','Dania główne','Desery','Napoje','Rezerwacja','Wróć do wejścia'][n]
}}
let lastFrame=0;function update(now){const dt=lastFrame?Math.min(65,now-lastFrame):16;lastFrame=now;pos+=(target-pos)*(reduce.matches?1:1-Math.exp(-dt/104));if(Math.abs(pos-target)<.0008)pos=target;render();frame=pos===target?0:requestAnimationFrame(update);if(!frame)lastFrame=0}
function scrollUpdate(){target=Math.max(0,Math.min(7,scrollY/unit));if(!frame)frame=requestAnimationFrame(update);clearTimeout(timer);timer=setTimeout(()=>{if(target>2 && Math.abs(target-Math.round(target))>.003)go(Math.round(target))},360)}
function go(n){scrollTo({top:n*unit,behavior:reduce.matches?'instant':'smooth'})}
let lastWidth=0;function resize(){if(lastWidth!==innerWidth){lastWidth=innerWidth;unit=Math.round(Math.max(innerHeight*.79,450));}document.body.style.height='calc(100dvh + '+7*unit+'px)';scrollUpdate();render()}
resize();addEventListener('resize',resize);addEventListener('scroll',scrollUpdate,{passive:true})
$('prev').onclick=()=>go(active-1);$('next').onclick=$('forward').onclick=()=>go((active+1)%8)
addEventListener('keydown',e=>{if($('modal').open)return;if(['ArrowLeft','ArrowRight'].includes(e.key))go(active+(e.key==='ArrowRight'?1:-1))})
for(let i=16;i<=21;i++)$('hour').add(new Option(i+':00'))
for(let i=1;i<=8;i++)$('guests').add(new Option(i));$('guests').value=2
function reserve(){
const d=new Date();d.setDate(d.getDate()+1);$('day').min=d.toLocaleDateString('sv-SE');$('result').textContent='';$('modal').showModal()}
$('day').oninput=()=>$('day').setCustomValidity(new Date($('day').value+'T12:00').getDay()===1?'W poniedziałki restauracja jest zamknięta.':'')
document.querySelector('form').onsubmit=e=>{e.preventDefault();$('result').innerHTML='<p>'+ $('day').value.split('-').reverse().join('.')+' · godz. '+$('hour').value+' · liczba osób: '+$('guests').value+'</p>To tylko podgląd. Dane nie zostały wysłane.'}
