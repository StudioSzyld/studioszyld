// A moving sheet is a chain of tangents to a bending surface.
// At rest the browser typesets the original, unsegmented page.
const sheet=document.createElement('div')
sheet.className='page sheet';sheet.inert=true
sheet.setAttribute('aria-hidden','true')
let leaf=null,segments=[]
function bend(el,i,f,narrow){
 const moving=i>0&&i<4&&f>0&&f<1
 if(!moving){
  if(el===leaf){sheet.hidden=true;leaf=null}
  return false
 }
 if(leaf!==el){
  leaf=el
  const count=narrow?10:16
  segments=Array.from({length:count},(_,j)=>{
   const rib=document.createElement('div')
   rib.className='rib';rib.style.width='calc('+100/count+'% + 0.9px)'
   for(let side=0;side<2;side++){
    const face=el.children[side].cloneNode(true)
    const a=side?count-1-j:j
    const mask=document.createElement('div')
    mask.className=side?'mask verso':'mask'
    face.style.left=(-a*100/count)+'cqw'
    face.style.width='100cqw'
    mask.append(face);rib.append(mask)
   }
   return rib
  })
  sheet.replaceChildren(...segments);sheet.hidden=false
 }
 const w=el.offsetWidth,step=w/segments.length,arc=Math.sin(Math.PI*f)
 let x=0,z=2.2
 segments.forEach((rib,j)=>{
  const u=(j+.5)/segments.length
  const angle=Math.PI*f+arc*(.55-1.10*u+.12*Math.sin(Math.PI*2*u))
  rib.style.transform='translate3d('+x+'px,0,'+z+'px) rotateY('+(-angle)+'rad)'
  rib.style.setProperty('--ink',(.04+arc*(.08+.19*Math.pow(Math.sin(angle),4))*(1-u*.68)).toFixed(3))
  x+=step*Math.cos(angle);z+=step*Math.sin(angle)
 })
 return true
}
sheet.hidden=true
const glow=document.createElement('div')
glow.className='votive';glow.setAttribute('aria-hidden','true')
document.getElementById('table').prepend(glow)
const sparks=[[.190,.783],[.308,.675],[.811,.783],[.69,.675]].map(([u,v],i)=>{
 const l=document.createElement('div');l.className='spark'
 l.style.animationDelay=(-i*.43)+'s'
 document.querySelector('main').insertBefore(l,document.getElementById('table'))
 return {l,u:u-.5,v:v-.578}
})
function lighting(p,travel,angle){
 const W=innerWidth,H=innerHeight,F=Math.max(H,W/1.778)
 for(const {l,u,v} of sparks){
  if(p<.02||p>1.55){l.hidden=true;continue}
  const a=u*1.778,k=Math.max(Math.abs(a)/.889,v/.422,1/3.55)
  const d=1-.895*travel*k,c=Math.cos(angle),s=Math.sin(angle),z=d*c+v*s
  const x=W*.5+F*(a-.041*Math.sin(travel*Math.PI)*k)/z
  const y=H*.578+F*(v*c-d*s)/z
  l.hidden=x<-90||x>W+90||y>H+90
  l.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+(F/900/z)+')'
 }
}
