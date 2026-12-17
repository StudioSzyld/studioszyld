const $=s=>document.querySelector(s), month=$('#month'),form=$('form'),dialog=$('dialog')
let data
function resetData(){
 data=[0,1,2].map(i=>[['Studio Północ',740000+i*60000,true],['Forma',460000+i*20000,false],['Plan B',312000+i*40000,true]])
 render()
}
const money=n=>(n/100).toLocaleString('pl-PL',{minimumFractionDigits:n%100?2:0})+' zł'
function render(){
 const i=month.selectedIndex,list=data[i],income=list.reduce((s,r)=>s+(r[2]?r[1]:0),0),cost=[352000,293000,418000][i]
 $('#stats').innerHTML='Po kosztach<b>'+money(income-cost)+'</b><div class="bar"><div style="width:'+100*income/(income+cost)+'%"></div></div><div class="legend"><div>Wpływy '+money(income)+'</div><div>Koszty '+money(cost)+'</div></div>'
 $('#rows').replaceChildren()
 list.forEach((r,j)=>{
 const row=document.createElement('div');row.className='row'
 row.innerHTML='<div></div><div>'+money(r[1])+'</div><button class="status '+(r[2]?'paid':'')+'">'+(r[2]?'Opłacona':'Czeka')+'</button>'
 row.firstChild.textContent=r[0];row.lastChild.onclick=()=>{r[2]=!r[2];render();$('#rows').children[j].lastChild.focus({preventScroll:true})}
 $('#rows').append(row)
 })
}
month.onchange=render;$('#reset').onclick=resetData;resetData()
$('#add').onclick=()=>dialog.showModal();$('#cancel').onclick=()=>dialog.close()
form.onsubmit=e=>{e.preventDefault();data[month.selectedIndex].push([$('#client').value.trim(),Math.round($('#amount').value*100),false]);form.reset();dialog.close();render()}
const lines=[
 ['01　/　KSIĘGOWOŚĆ MOBILNA','PULS TWOJEJ <br>FIRMY.','Zobacz, ile pieniędzy zostaje w firmie po opłaceniu kosztów.'],
 ['02　/　PRZEPŁYWY','SKĄD PŁYNĄ <br>PIENIĄDZE?','Porównuj wpływy i koszty z kolejnych miesięcy w jednym widoku.'],
 ['03　/　ROZLICZENIA','KTO JUŻ <br>ZAPŁACIŁ?','Sprawdź, które faktury czekają na przelew. Jednym kliknięciem oznacz wpłatę.']]
const keys=[...document.querySelectorAll('.chapters button')],stage=$('.stage'),phone=$('.phone'),wrap=$('#start')
const path='M0 130L12 122 19 126 36 102 44 106 54 93 66 105 74 97 85 109 96 87 101 90 112 69 120 84 127 79 136 92 147 84 159 88 168 67 178 79 195 52 201 59 213 49 222 62 236 37 248 49 256 36 267 42 277 22 289 33 310 8'
$('#curve').setAttribute('d',path);$('#area').setAttribute('d',path+'V160H0Z')
$('#bars').innerHTML=[35,47,38,51,60,55,50,68,72,56,66,79,73,95,85,100].map(n=>'<i style="height:'+n+'%"></i>').join('')
let last=-1,tilt=0,turn=0
const clamp=x=>Math.max(0,Math.min(1,x)),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const camera=$('.camera'),screenUI=$('.screen'),cash=$('.cash')
let target=0,position=0,tx=0,ty=0,frame=0,stamp=0,limit=1,w,h,mobile,scale
function resize(){
 w=stage.clientWidth;h=stage.offsetHeight;mobile=w<=850
 limit=Math.max(1,wrap.offsetHeight-h)
 scale=mobile?Math.min(w/680,(Math.max(650,h)-300)/940):Math.min(h/1040,w/1510)
 scrollScene()
}
function request(){if(!frame)frame=requestAnimationFrame(tick)}
function scrollScene(){
 const y=clamp(scrollY/limit)*2
 if(y!==target){target=y;request()}
}
keys.forEach((b,i)=>b.onclick=()=>window.scrollTo({top:limit*i/2}))
stage.onpointermove=e=>{
 if(e.pointerType!=='mouse'||reduced.matches||scrollY>limit)return
 tx=(e.clientX/w-.5)*12;ty=(e.clientY/h-.5)*8;request()
}
function tick(now){
 frame=0
 const dt=Math.max(1,Math.min(45,now-stamp));stamp=now
 const smooth=(x,y,time)=>reduced.matches||Math.abs(x-y)<.0006?y:y+(x-y)*Math.exp(-dt/time)
 position=smooth(position,target,67);tilt=smooth(tilt,tx,105);turn=smooth(turn,ty,105)
 const f=reduced.matches?1:clamp((now-startTime)/810)
 rot=from+(to-from)*(.5-.5*Math.cos(Math.PI*f))
 const p=position,k=Math.round(p)
 if(last!==k){
 last=k;stage.dataset.k=k;$('#tag').textContent=lines[k][0];$('h1').innerHTML=lines[k][1];$('#desc').textContent=lines[k][2];keys.forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
 if(!reduced.matches)$('.title').animate([{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:420})
 }
 const mix=(a,b,c)=>{let r=reduced.matches?k:p;return r<1?a+(b-a)*r:b+(c-b)*(r-1)}
 camera.style.transform='translate3d('+((mobile?0:mix(15,-18,13))*w/100)+'px,0,0)'
 if(!window.drawDevice)screenUI.style.transform='translate3d(0,'+mix(0,-72,-148)+'px,0)'
 cash.style.transform='translate3d(0,'+mix(0,45,-50)+'px,0)'
 pose(mix,scale,mobile)
 if(position!==target||tilt!==tx||turn!==ty||f<1)request()
}
const rig=$('.rig')
for(let n=-18;n<=18;n+=3){
 const e=document.createElement('div');e.className='edge';e.style.transform='translateZ('+n+'px)';rig.prepend(e)
}
let flipped=false,rot=0,from=0,to=0,startTime=-2000
function pose(mix,scale,mobile){
 const rz=mix(-13,10,-7),ry=mix(-27,24,-19)+tilt+rot,rx=mix(8,-6,5)-turn,size=scale*(mobile?.94:1)*mix(1,1.08,1.02)
 if(!window.drawDevice){rig.style.transform='rotateZ('+rz+'deg) rotateY('+ry+'deg) rotateX('+rx+'deg) scale3d('+size+','+size+','+size+')'
 rig.style.setProperty('--shine',65+ry+'%')}
 window.devicePose={rx,ry,rz,size,base:scale,offset:mix(0,72,148)}
 window.drawDevice?.()
}
$('#flip').onclick=()=>{
 flipped=!flipped;stage.dataset.back=flipped;$('#flip').setAttribute('aria-pressed',flipped);$('#flip').textContent=flipped?'⟳　Pokaż ekran':'⟳　Obróć telefon'
 from=rot;to=flipped?180:0;startTime=performance.now()
 request()
}
function sync(){
 const list=data[month.selectedIndex],sum=$('#stats b').textContent,received=$('.legend div').textContent.slice(7),spent=$('.legend div:last-child').textContent.slice(7)
 const paid=list.filter(r=>r[2]).length
 $('.sum').textContent=sum;$('.sum').style.fontSize=sum.length>10?'32px':'47px'
 $('.cash strong').textContent=received;$('.metric strong').textContent=received;$('.metric div:last-child strong').textContent=spent
 $('.ring').textContent=paid+'/'+list.length;$('.ring').style.background='radial-gradient(circle,#1a2024 57%,transparent 59%),conic-gradient(#93bfff '+paid/list.length*100+'%,#ffffff1a 0)'
 $('.screen mark').textContent=month.options[month.selectedIndex].text;$('.screen mark + small').textContent='';$('.screen .line:last-of-type')
 const name=['WRZ','PAŹ','LIS'][month.selectedIndex]
 document.querySelectorAll('.screen svg + .line small').forEach((el,i)=>el.textContent=['01','15',name==='PAŹ'?'31':'30'][i]+' '+name)
 document.querySelectorAll('.invoice').forEach((el,i)=>{const [client,val]=list.slice(-3)[i];el.replaceChildren();let a=document.createElement('i'),b=document.createElement('b');a.textContent=client[0];b.textContent=money(val);el.append(a,client.slice(0,14),b)})
 window.folioData={sum,received,spent,list,name,period:month.options[month.selectedIndex].text};window.updateDisplay?.()
}
new MutationObserver(sync).observe($('#stats'),{childList:true})
sync()
addEventListener('scroll',scrollScene,{passive:true})
addEventListener('resize',()=>{resize();request()})
resize();position=target;tick(performance.now())
$('#showPhone').onclick=()=>{
 if(flipped)$('#flip').click()
}
