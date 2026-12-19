import * as T from './three.module.js'
const host=document.querySelector('.camera'),rig3=document.querySelector('.rig')
const output=document.createElement('canvas'),ctx=output.getContext('webgl2',{alpha:true,antialias:true})
if(ctx) init()
function init(){
const renderer=new T.WebGLRenderer({canvas:output,context:ctx,alpha:true,antialias:true})
// Tight clipping planes preserve depth precision across the full orbit.
const scene=new T.Scene(),eye=new T.PerspectiveCamera(26,1,1400,2700),body=new T.Group()
scene.add(body);eye.position.z=2060
const env=document.createElement('canvas');env.width=1024;env.height=512
const e=env.getContext('2d')
e.fillStyle='#24282c';e.fillRect(0,0,1024,512)
for(const [x,y,w,h,color] of [[0,18,1024,70,'#ededee'],[80,100,75,315,'#fbffff'],[400,55,120,165,'#a9d2cc'],[651,80,40,360,'#fff'],[740,240,15,212,'#fff'],[888,140,110,200,'#ebf3ff'],[0,455,1024,10,'#eee']]){
 e.fillStyle=color;e.fillRect(x,y,w,h)
}
const map=new T.CanvasTexture(env);map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace;scene.environment=map
const metal=(color,roughness=.24,metalness=.88)=>new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:1.55})
const alloy=metal(0x899093),rim=metal(0xd0d5da,.16),dark=metal(0x151819,.25,.5),back=metal(0x314241,.46,.54)
function mesh(geometry,material,x,y,z){
 const m=new T.Mesh(geometry,material);m.position.set(x,y,z);body.add(m);return m
}
function outline(w,h,r){
 const a=w/2,b=h/2
 return new T.Shape().moveTo(-a+r,-b).lineTo(a-r,-b).absarc(a-r,-b+r,r,-Math.PI/2,0,false).lineTo(a,b-r).absarc(a-r,b-r,r,0,Math.PI/2,false).lineTo(-a+r,b).absarc(-a+r,b-r,r,Math.PI/2,Math.PI,false).lineTo(-a,-b+r).absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5,false)
}
function slab(w,h,r,z,depth,bevel,material,x=0,y=0){
 const geom=new T.ExtrudeGeometry(outline(w-bevel*2,h-bevel*2,r-bevel),{depth:depth-2*bevel,bevelSegments:5,curveSegments:18,bevelSize:bevel,bevelThickness:bevel})
 geom.center();return mesh(geom,material,x,y,z)
}
slab(374,766,64,0,40,6,alloy)
slab(369,761,62,18,5,2,rim)
slab(365,757,60,20,5,2,dark)
slab(367,759,61,-19,6,2.7,back)
for(const [x,y,h] of [[187,83,100],[-187,150,62],[-187,66,62],[-187,242,31]]){
 const key=slab(18,h,8,0,7,2,alloy,x,y);key.rotation.y=Math.PI/2
}
for(const x of [-186,186])for(const y of [-266,266])mesh(new T.BoxGeometry(2.4,6,32),dark,x,y,0)
function disc(x,y,z,r,h,m){
 const o=mesh(new T.CylinderGeometry(r,r,h,80),m,x,y,z);o.rotation.x=Math.PI/2
}
slab(115,219,54,-26,15,6,dark,106,244)
for(const y of [195,293]){
 for(const [z,r,m] of [[-35,46,rim],[-38,44,dark],[-41,40,metal(0x444c53,.13)],[-43,38,dark],[-44,29,metal(0x151728,.21)],[-45,21,metal(0x07121b,.12)],[-46,12,metal(0x020416,.17)]])disc(106,y,z,r,3,m)
 disc(98,y+10,-48,4,1,metal(0x716ac9));disc(103,y+13,-48,2,1,rim)
}
disc(12,285,-23,16,3,alloy);disc(12,285,-25,13,2,new T.MeshBasicMaterial({color:0xfff0ce}));disc(12,230,-23,5,2,dark)
const surface=document.createElement('canvas');surface.width=668;surface.height=1748
const g=surface.getContext('2d'),texture=new T.CanvasTexture(surface);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
function flat(w,h,r,z,mat){
 const geom=new T.ShapeGeometry(outline(w,h,r),20),pos=geom.attributes.position,uv=geom.attributes.uv
 for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/w+.5,pos.getY(i)/h+.5)
 return mesh(geom,mat,0,0,z)
}
// One tall texture, with fixed system bars above and below the moving content.
const scrollOffset={value:0}
const screenMat=new T.MeshBasicMaterial({map:texture})
screenMat.onBeforeCompile=shader=>{
 shader.uniforms.folioScroll=scrollOffset
 shader.fragmentShader='uniform float folioScroll;\n'+shader.fragmentShader.replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )',`textureGrad(map,vec2(vMapUv.x,1.0-(folioY+folioDelta)/874.0),dFdx(folioBase),dFdy(folioBase))`).replace('#ifdef USE_MAP',`#ifdef USE_MAP
 vec2 folioBase=vMapUv*vec2(1.0,726.0/874.0);
 float folioY=(1.0-vMapUv.y)*726.0;
 float folioDelta=folioY<51.0?0.0:(folioY>701.0?148.0:folioScroll);
 `))
}
flat(344,735,51,23.4,screenMat)
flat(361,752,59,24.3,new T.MeshPhysicalMaterial({color:0x283734,transparent:true,opacity:.085,metalness:.1,roughness:.19,clearcoat:1,depthWrite:false,envMapIntensity:.7}))
const logo=document.createElement('canvas');logo.width=512;logo.height=200
const lg=logo.getContext('2d');lg.fillStyle='#9bb2ab';lg.font='bold 174px Arial';lg.textAlign='center';lg.fillText('folio',256,153)
const symbol=mesh(new T.PlaneGeometry(128,50),new T.MeshBasicMaterial({map:new T.CanvasTexture(logo),transparent:true}),0,0,-22.9);symbol.rotation.y=Math.PI
const sun=new T.DirectionalLight(0xfffaf5,2);sun.position.set(-2,4,3);scene.add(sun)
const fill=new T.DirectionalLight(0x9de8e6,1.3);fill.position.set(1,2,-3);scene.add(fill)
function paint(){
 const {sum,received,spent,list,name,period}=window.folioData
 g.setTransform(2,0,0,2,0,0)
 const bg=g.createLinearGradient(0,0,280,520);bg.addColorStop(0,'#1b3330');bg.addColorStop(1,'#0b0c0e');g.fillStyle=bg;g.fillRect(0,0,334,874)
 function text(x,y,s,n,color='white',weight=550,limit=300){g.font=weight+' '+n+'px F,Arial';g.fillStyle=color;g.fillText(s,x,y,limit)}
 function rect(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 const mint='#74ffd0',gray='#b3bdbc'
 g.save();g.beginPath();g.rect(0,51,334,798);g.clip()
 text(21,93,'folio',32,'white',800);rect(270,60,40,40,20,'#ffffff22');text(279,85,'MK',14)
 text(21,145,'Saldo po kosztach',16,gray);text(20,203,sum,50,'white',600,292);text(22,232,period,15,mint)
 g.save();g.translate(15,236);g.scale(.97,.97)
 const shade=g.createLinearGradient(0,0,0,160);shade.addColorStop(0,'#62f9bd88');shade.addColorStop(1,'#62f9bd00');g.fillStyle=shade;g.fill(new Path2D(document.querySelector('#area').getAttribute('d')))
 g.strokeStyle=mint;g.lineWidth=2.8;g.stroke(new Path2D(document.querySelector('#curve').getAttribute('d')));g.restore()
 text(20,411,'01 '+name,12,gray);text(146,411,'15 '+name,12,gray);text(270,411,(name==='PAŹ'?'31 ':'30 ')+name,12,gray)
 for(const [left,label,value] of [[20,'Wpływy',received],[177,'Koszty',spent]]){text(left,453,label,14,gray);text(left,484,value,23,'white',620,135)}
 text(20,545,'Ostatnie faktury',19)
 list.slice(-3).forEach(([client,value,paid],i)=>{let y=597+72*i;rect(20,y-29,36,36,18,'#23332f');text(32,y-5,client[0],16);text(66,y-10,client,15,'white',600,124);text(66,y+10,paid?'Opłacona':'Czeka',12,paid?mint:'#edb669');g.textAlign='right';text(313,y,(value/100).toLocaleString('pl-PL')+' zł',15,'white',600,112);g.textAlign='left'})
 rect(20,784,294,46,16,mint);text(116,813,'＋ Faktura',18,'#132521')
 g.restore();text(25,34,'9:41',15);rect(114,11,106,30,16,'#020305');rect(197,20,11,11,6,'#131729');rect(278,22,25,11,4,'#eee')
 for(let j=0;j<4;j++)rect(252+5*j,29-j*3,3,4+j*3,1,'white')
 rect(109,859,116,4,3,'white');texture.needsUpdate=true
}
let side=0,dirty=true
function render(){
 const p=window.devicePose;if(!p)return
 const size=Math.ceil(1020*p.base)
 if(side!==size){
   side=size
   const pixels=Math.ceil(Math.min(1400,size*Math.min(1.6,devicePixelRatio)))
   renderer.setSize(pixels,pixels,false)
   output.style.width=output.style.height=side+'px'
 }
 const d=T.MathUtils.degToRad
 body.scale.setScalar(p.size/p.base)
 body.rotation.set(d(p.rx),d(p.ry),d(p.rz),'ZYX')
 scrollOffset.value=p.offset
 if(dirty){paint();dirty=false}
 renderer.render(scene,eye)
}
window.updateDisplay=()=>{dirty=true;request()}
document.fonts.ready.then(window.updateDisplay)
render();host.appendChild(output);rig3.hidden=true;window.drawDevice=render
output.addEventListener('webglcontextlost',()=>{output.remove();rig3.hidden=false;window.drawDevice=undefined;window.updateDisplay=undefined;request()})
}
