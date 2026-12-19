import * as T from './three.js'
const holder=document.querySelector('.model'),canvas=document.createElement('canvas'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
function init(){
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})||canvas.getContext('webgl',{alpha:true,antialias:true})
if(!gl)return
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-9.4,9.4,7.85,-7.85,.1,80)
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,16),ball=new T.SphereGeometry(.5,8,6)
const batches=new Map(),tmp=new T.Object3D(),ivory=0xffeed2,brass=0xc69550,wood=0x613720
function piece(i,shape,color,x,y,z,w,h,d){
 if(!batches.has(shape))batches.set(shape,[])
 batches.get(shape).push({i,color:new T.Color(color),x,y,z,w,h,d})
}
const box=(...a)=>piece(a.shift(),cube,...a),disk=(...a)=>piece(a.shift(),round,...a)
box(-1,wood,0,-.22,0,14,.42,10)
for(let j=0;j<40;j++)box(-1,[0x97592e,0x985e3a,0x895130,0x875332][(j*7+j*j%5)%4],j*.35-6.825,0,0,.345,.02,10)
for(let s of [-1,1]){
 box(-1,brass,0,.02,4.76*s,13.55,.03,.044)
 box(-1,brass,6.76*s,.02,0,.044,.03,9.52)
 box(-1,brass,0,-.13,5*s,14,.04,.025)
 box(-1,brass,7*s,-.13,0,.025,.04,10)
 for(let z of [-4.25,4.25]){
 let x=6.28*s;disk(-1,brass,x,.4,z,.52,.8,.52)
 for(let j=0;j<12;j++)piece(-1,ball,j%3?0x405737:ivory,x+.31*Math.cos(j*2.4),1.02+j%4*.19,z+.31*Math.sin(j*2.4),.48,.57,.45)
 }
}
for(let i=0;i<6;i++){
 box(i,0x6a4129,0,.024,0,3.35,.02,1.9)
 box(i,0xe3c6a0,0,.51,0,3.28,.88,1.12)
 box(i,ivory,0,.974,0,3.31,.08,1.17)
 box(i,0x7d8260,0,1.02,0,3.31,.015,.24)
 for(let s of [-1,1])for(let x of [-1.12,0,1.12]){
 let z=s*.92
 for(let k of [-.22,.22])for(let t of [-.21,.21])box(i,wood,x+k,.29,z+t,.055,.55,.055)
 box(i,brass,x,.56,z,.58,.12,.53)
 box(i,0xffe6c6,x,.64,z,.53,.065,.51)
 for(let k of [-.244,.244])box(i,brass,x+k,.95,z+s*.24,.054,.84,.055)
 box(i,brass,x,1.32,z+s*.24,.51,.08,.07)
 for(let k of [-.12,0,.12])box(i,brass,x+k,1,z+s*.24,.025,.62,.03)
 disk(i,brass,x,1.035,s*.35,.405,.03,.405)
 disk(i,0xffffff,x,1.06,s*.35,.34,.02,.34)
 disk(i,0xddd4bd,x+.29,1.14,s*.24,.108,.2,.108)
 }
 for(let x of [-.84,.84]){
 disk(i,brass,x,1.18,0,.07,.32,.07);disk(i,0xfff5dd,x,1.44,0,.052,.25,.052)
 piece(i,ball,0xffc258,x,1.6,0,.07,.14,.07)
 }
 disk(i,brass,0,1.19,0,.27,.33,.27)
 for(let j=0;j<11;j++)piece(i,ball,j%3?ivory:0x556637,.19*Math.cos(j*2.4),1.39+j%3*.08,.19*Math.sin(j*2.4),.23,.23,.23)
}
const mat=new T.MeshStandardMaterial({roughness:.65})
for(const [shape,parts] of batches){
 let mesh=new T.InstancedMesh(shape,mat,parts.length);mesh.frustumCulled=false;scene.add(mesh);parts.mesh=mesh
 parts.forEach((v,i)=>mesh.setColorAt(i,v.color))
}
scene.add(new T.HemisphereLight(0xfff6eb,0xd8b394,1.55))
const sun=new T.DirectionalLight(0xffefd7,2.1);sun.position.set(-5,9,3);scene.add(sun)
let turn=.38,tilt=.84,mode=0,raf,visible=false,drag,from=[],dest=[],now=[],time=0,dirty=true
function request(){if(!raf&&visible)raf=requestAnimationFrame(draw)}
function setup(n){
 mode=n;from=now.slice();dest=Array.from({length:6},(_,i)=>{
 const j=i%3,k=Math.floor(i/3)
 return [[(k-.5)*8,3*(j-1),1],[(i-2.5)*2,0,.605],[(k-.5)*5.8,3*(j-1),1.34]][n]})
 if(!from.length||reduce)from=dest
 time=performance.now();dirty=true;request()
}
function draw(t){
 raf=0
 if(dirty){
 let done=true
 now=dest.map((v,i)=>{let p=reduce?1:Math.max(0,Math.min(1,(t-time-i*45)/850));if(p<1)done=false
 return v.map((a,j)=>from[i][j]+(a-from[i][j])*p*p*(3-2*p))})
 for(const parts of batches.values()){
 parts.forEach(({i,x,y,z,w,h,d},idx)=>{
 const [u,v,s]=i<0?[0,0,1]:now[i]
 tmp.position.set(u+x*s,y,z+v);tmp.scale.set(w*s,h,d);tmp.updateMatrix();parts.mesh.setMatrixAt(idx,tmp.matrix)
 });parts.mesh.instanceMatrix.needsUpdate=true
 }dirty=!done;if(dirty)request()
 }
 let r=holder.getBoundingClientRect(),scroll=reduce||tilt>1.4?0:Math.min(1,Math.max(0,(r.top+r.height*.5-innerHeight*.44)/innerHeight)),a=turn+scroll*.76,b=tilt-scroll*.54
 cam.position.set(Math.sin(a)*Math.cos(b)*24,Math.sin(b)*24,Math.cos(a)*Math.cos(b)*24);cam.lookAt(0,.35,0);renderer.render(scene,cam)
}
canvas.setAttribute('aria-hidden','true');canvas.className='room'
holder.append(canvas);holder.classList.add('live')
canvas.onwebglcontextlost=()=>holder.classList.remove('live')
holder.onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX,turn];holder.setPointerCapture(e.pointerId)}
holder.onpointermove=e=>{if(drag){turn=drag[1]-(e.clientX-drag[0])*.009;request()}}
holder.onlostpointercapture=()=>drag=null
document.querySelector('#zenith').onclick=e=>{let top=tilt<1.4;tilt=top?1.569:.84;turn=top?0:.38;e.currentTarget.textContent=top?'Widok 3D':'Widok z góry';request()}
holder.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();e.stopPropagation();turn+=e.key==='ArrowRight'?.2:-.2;request()}}
const buttons=[...document.querySelectorAll('#choices button')]
buttons.forEach((el,i)=>el.addEventListener('click',()=>setup(i)))
document.querySelector('select').addEventListener('change',e=>{if(e.target.selectedIndex<3)setup(e.target.selectedIndex)})
setup(Math.max(0,buttons.findIndex(b=>b.ariaPressed==='true')))
new ResizeObserver(()=>{renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(holder.clientWidth,holder.clientHeight,false);request()}).observe(holder)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()}).observe(holder)
if(!reduce)addEventListener('scroll',request,{passive:true})
}
init()
