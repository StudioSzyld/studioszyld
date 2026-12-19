(()=>{
const holder=document.querySelector('#sculpt'),canvas=holder.querySelector('canvas'),poster=holder.querySelector('img')
const motion=matchMedia('(prefers-reduced-motion: reduce)'),angles=[[-.28,.32,-.28],[-.56,.31,.14],[.42,.25,.69]]
let k=0,raf=0,drag=null,spin=0,tilt=0,offset=0,goal=0,roll=0,rollGoal=0,prior=0,serial=0,worker,busy=false,queued,fin,show=true
let ctx,drawGL
function gpu(){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'})
 if(!gl)return
 const prog=gl.createProgram()
 function attach(type,src){
 const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
 gl.attachShader(prog,shader)}
 attach(gl.VERTEX_SHADER,`attribute vec3 p,n; attribute float t;
 uniform mat3 m;uniform float kind;varying vec3 N;varying float T;varying float Z;
 void main(){vec3 v=m*p;vec3 o=m*vec3(0.,kind<.5?.29:0.,0.);
 gl_Position=vec4((v.xy-o.xy)*(1.+.018*v.z)/(kind>.5&&kind<1.5?3.7:3.94),-v.z*.19,1.);
 N=m*n;T=t;Z=v.z;}`)
 attach(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 N;varying float T;varying float Z;uniform float kind;
 float band(float d,float w,float s){return clamp((w-abs(d))/s+.5,0.,1.);}
 void main(){vec3 n=normalize(N),r=reflect(vec3(0.,0.,-1.),n);float x=r.x,y=r.y,z=r.z;
 float h=y+.15*x+.07*sin(3.*z),w=x+.26*z;
 float val=clamp(.08+.48*(h+1.)*.52+.5*band(h-.58,.19,.14)+.38*band(h+.64,.29,.45)
 -.49*band(h+.13,.15,.046)+.7*band(w+.33,.155,.05)*band(y-.35,.65,.25)
 -.70*band(w-.63,.17,.08)*band(h-.42,.5,.18)+.6*band(h+.42,.033,.02)
 +.86*band(w+.86,.052,.025)+.65*band(h-.085,.027,.02)-.5*band(h+.91,.09,.07),0.,1.);
 float v=val*clamp(.65+.084*(Z+1.9),0.,1.);
 float d=abs(T-(kind<.5?.062:.32));
 vec3 rgb=vec3(7.+247.*v,8.+248.*v,10.+249.*v+12.*v*(1.-v));
 float l=clamp(.66+.26*n.y-.15*n.x+.18*n.z,0.,1.);
 vec3 accent=vec3(255.*l+45.*v,55.*l+95.*pow(v,5.),9.*l+75.*pow(v,5.));
 gl_FragColor=vec4(mix(rgb,accent,max(1.-smoothstep(.0277,.0283,d),band(d-.0325,.0015,.0006)))/255.,1.);}`)
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('link')
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST)
 const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib)
 for(const [name,n,start] of [['p',3,0],['n',3,12],['t',1,24]]){
  const i=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,start)
 }
 const mat=gl.getUniformLocation(prog,'m'),kind=gl.getUniformLocation(prog,'kind')
 let current=-1,count
 return (a,b,c)=>{
  if(current!==k){
   const geo=mesh(k,k===1?480:288,64)
   gl.bufferData(gl.ARRAY_BUFFER,geo.data,gl.STATIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,geo.faces,gl.STATIC_DRAW)
   current=k;count=geo.faces.length;gl.uniform1f(kind,k)
  }
  const size=Math.min(1280,Math.round(holder.offsetWidth*Math.min(devicePixelRatio,2)))
  if(canvas.width!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}
  gl.uniformMatrix3fv(mat,false,[...rotate(1,0,0,a,b,c),...rotate(0,1,0,a,b,c),...rotate(0,0,1,a,b,c)])
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
  poster.style.opacity=0;canvas.style.opacity=1
 }
}
function send(){
 if(!busy&&queued){busy=true;worker.postMessage(queued);queued=null}
}
function prepare(){
 try{drawGL=gpu()}catch{}
 if(drawGL)return
 try{
 ctx=canvas.getContext('2d');if(!ctx)return
 worker=new Worker('worker.js')
 worker.onmessage=({data:d})=>{
  busy=false
  if(d.serial===serial){if(canvas.width!==d.size)canvas.width=canvas.height=d.size
  ctx.putImageData(new ImageData(d.image,d.size,d.size),0,0)
  poster.style.opacity=0;canvas.style.opacity=1}
  send()
 }
 worker.onerror=()=>{worker=null;poster.style.opacity=1;canvas.style.opacity=0}
 }catch{}
}
function paint(fine){
 const start=angles[k],a=start[0]+tilt,b=start[1]+offset,c=start[2]+roll
 if(drawGL)drawGL(a,b,c)
 else if(worker){
 queued=[k,fine?Math.min(1120,Math.round(holder.offsetWidth*devicePixelRatio)):min(440,holder.offsetWidth),a,b,c,serial]
 send()
 }else poster.style.transform='perspective(900px) rotateY('+Math.sin(b)*18+'deg) rotateZ('+c+'rad)'
}
function tick(time){
 raf=0
 const f=1-Math.exp(-min(60,time-prior)/95);prior=time
 offset+=(goal-offset)*f;roll+=(rollGoal-roll)*f
 const moving=Math.abs(goal-offset)+Math.abs(roll-rollGoal)>.002
 paint(false)
 if(moving&&show)raf=requestAnimationFrame(tick)
 else if(!drawGL)fin=setTimeout(()=>paint(true),95)
}
let ready=false
function request(){
 if(!show)return
 if(!ready){ready=true;prepare()}
 clearTimeout(fin)
 if(!raf)raf=requestAnimationFrame(tick)
}
let hover=0
function scroll(){
 const t=motion.matches?0:Math.min(1,scrollY/innerHeight)
 goal=spin+hover+t*1.65;rollGoal=t*.48
 if(show&&(!motion.matches||drag))request()
}
new IntersectionObserver(es=>{show=es[0].isIntersecting;if(show&&ready)scroll()}).observe(holder)
holder.onpointerdown=e=>{drag=[e.clientX,e.clientY,spin,tilt];holder.setPointerCapture(e.pointerId);holder.classList.add('grab')}
holder.onpointermove=e=>{
 if(drag){spin=drag[2]+(e.clientX-drag[0])*.012;tilt=drag[3]+(e.clientY-drag[1])*.007}
 else if(e.pointerType==='mouse'&&!motion.matches){const box=holder.getBoundingClientRect();hover=((e.clientX-box.x)/box.width-.5)*.49}
 else return
 scroll()
}
holder.onpointerup=holder.onpointercancel=()=>{drag=null;holder.classList.remove('grab')}
holder.onpointerleave=()=>{hover=0;if(!drag&&!motion.matches&&ready)scroll()}
holder.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();spin+=e.key==='ArrowRight'?.45:-.45;goal=spin;request()}}
canvas.addEventListener('webglcontextlost',()=>{canvas.style.opacity=0;poster.style.opacity=1;drawGL=null})
const buttons=[...document.querySelectorAll('.modes button')]
buttons.forEach((btn,i)=>btn.onclick=()=>{
 serial++;k=i;spin=goal=hover=tilt=rollGoal=roll=0;offset=motion.matches?0:-.64
 poster.src='assets/'+k+'.webp';poster.style.opacity=1;canvas.style.opacity=0
 buttons.forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 if(!motion.matches)holder.animate([{scale:'.84',opacity:.65},{scale:'1',opacity:1}],{duration:380,easing:'ease-out'})
 request()
})
addEventListener('scroll',scroll,{passive:true});addEventListener('resize',()=>{if(ready)request()})
})()
