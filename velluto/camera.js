// Project the dining room onto the walls, floor and ceiling of a perspective box.
// Camera units are measured relative to the distance to the first tables.
function makeRoom(){
 const canvas=document.createElement('canvas'), gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false})
 if(!gl)return
 const prog=gl.createProgram()
 function attach(type,src){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(prog,shader)
 }
 attach(gl.VERTEX_SHADER,'attribute vec2 xy; varying vec2 uv; void main(){uv=xy*vec2(.5,-.5);gl_Position=vec4(xy,0.,1.);}')
 attach(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;
 uniform sampler2D roomTex;
 uniform vec4 cam;
 void main(){
  float aspect=cam.x, a=cam.y;
  vec2 q=uv*vec2(aspect,1.)/max(1.,aspect*.5625);
  q.y-=.078;
  vec3 ray=vec3(q.x,q.y*cos(a)+sin(a),cos(a)-q.y*sin(a));
  vec3 eye=vec3(cam.w,0.,cam.z);
  float tx=(.889-sign(ray.x)*eye.x)/max(.0001,abs(ray.x));
  float ty=(ray.y<0.?.578:.422)/max(.0001,abs(ray.y));
  float tz=(3.55-eye.z)/max(.0001,ray.z);
  vec3 hit=eye+ray*min(tx,min(ty,tz));
  vec2 st=vec2(.5,.578)+hit.xy/vec2(1.778,1.)/max(.001,hit.z);
  vec3 col=texture2D(roomTex,st).rgb;
  gl_FragColor=vec4(col*(1.-smoothstep(.36,1.3,a)*.7),1.);
 }`)
 gl.linkProgram(prog)
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return
 gl.useProgram(prog)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const xy=gl.getAttribLocation(prog,'xy'),cam=gl.getUniformLocation(prog,'cam')
 gl.enableVertexAttribArray(xy);gl.vertexAttribPointer(xy,2,gl.FLOAT,false,0,0)
 const img=new Image()
 let ready=false
 img.onload=()=>{
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
  document.getElementById('room').append(canvas);ready=true;render()
 }
 canvas.addEventListener('webglcontextlost',()=>{ready=false;canvas.remove();paintRoom=roomPlanes();render()})
 img.src='1d31.webp'
 return (p,travel,tilt)=>{
  if(!ready)return false
  if(p<=0||p>=1.95)return true
  const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,1.65,1920/Math.max(w,h))
  if(canvas.width!==Math.round(w*r)||canvas.height!==Math.round(h*r)){
   canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);gl.viewport(0,0,canvas.width,canvas.height)
  }
  gl.uniform4f(cam,w/h,tilt,.895*travel,.041*Math.sin(travel*Math.PI))
  gl.drawArrays(gl.TRIANGLES,0,3)
  return true
 }
}
let paintRoom
try{paintRoom=makeRoom()}catch(e){console.warn(e)}
// Planar, projective fallback for browsers without WebGL.
function roomPlanes(){
 const room=document.getElementById('room')
 const layers=[
 ['0 0,100% 0,64.1% 41.52%,35.9% 41.52%',0,-1/.578,0],
 ['0 100%,100% 100%,64.1% 69.69%,35.9% 69.69%',0,1/.422,0],
 ['0 0,36% 41.32%,36% 69.89%,0 100%',-1/.889,0,0],
 ['100% 0,64% 41.32%,64% 69.89%,100% 100%',1/.889,0,0],
 ['35.9% 41.52%,64% 41.32%,64% 69.89%,35.9% 69.69%',0,0,1/3.55]
 ].map(([poly,...k])=>{
 const el=document.createElement('div')
 el.style.cssText='position:absolute;top:0;left:0;transform-origin:0 0;background:url(1d31.webp) center/100% 100%;clip-path:polygon('+poly+');will-change:transform'
 room.append(el);return [el,...k]})
 let last=''
 return (p,travel,angle)=>{
 if(p<=0||p>=1.95)return true
 const W=room.clientWidth,H=room.clientHeight,F=Math.max(H,W/1.778),x=.041*Math.sin(travel*Math.PI),z=.895*travel,c=Math.cos(angle),s=Math.sin(angle)
 for(const [el,a,b,k] of layers){
 if(last!==F){el.style.width=F*1.778+'px';el.style.height=F+'px'}
 function project(u,v,w){
 const d=a*u+b*v+k*w, Z=w-z*d, depth=c*Z+s*v
 return [F*(u-x*d)+W*.5*depth,F*(v*c-Z*s)+H*.578*depth,0,depth]
 }
 el.style.transform='matrix3d('+[...project(1/F,0,0),...project(0,1/F,0),0,0,1,0,...project(-.889,-.578,1)].join(',')+')'
 }
 last=F;room.style.filter=angle>.15?'brightness('+Math.max(.32,1-(angle-.15)*.63)+')':'none'
 return true
 }
}
if(!paintRoom)paintRoom=roomPlanes()
