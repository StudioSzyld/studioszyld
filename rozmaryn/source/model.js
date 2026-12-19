import {WebGLRenderer,Scene,PerspectiveCamera,Mesh,MeshStandardMaterial,LatheGeometry,Vector2,TextureLoader,SRGBColorSpace,DirectionalLight,HemisphereLight} from 'three'
function plate(){
 const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!context)return
 const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new Scene(),camera=new PerspectiveCamera(24,1,.1,15)
 camera.position.z=4.88
 const profile=[[0,-.093],[.55,-.093],[.68,-.08],[.94,-.01],[.994,.048],[.994,.061],[.982,.076],[.94,.07],[.87,.046],[.78,0],[.7,.007],[.62,.052],[.51,.086],[.36,.129],[.18,.15],[0,.16]]
 const geo=new LatheGeometry(profile.map(p=>new Vector2(...p)),160)
 const uv=geo.attributes.uv,v=geo.attributes.position
 for(let i=0;i<v.count;i++)uv.setXY(i,.5+v.getX(i)*.499,.5-v.getZ(i)*.499)
 geo.rotateX(Math.PI/2)
 const mat=new MeshStandardMaterial({roughness:.72})
 const mesh=new Mesh(geo,mat)
 const key=new DirectionalLight(0xfff8ee,1.3);key.position.set(-2,3,5)
 scene.add(mesh,key,new HemisphereLight(0xffffff,0xfff6e8,2.1))
 let request=0,rx=0,ry=0,x=0,y=0,shown=0
 function paint(){
 request=0;rx+=(x-rx)*.15;ry+=(y-ry)*.15
 mesh.rotation.set(rx,ry,0)
 if(mat.map)renderer.render(scene,camera)
 if(Math.abs(x-rx)+Math.abs(y-ry)>.001)tick()
 }
 function tick(){if(!request)request=requestAnimationFrame(paint)}
 const parent=document.querySelector('#tilt'),image=document.querySelector('#meal')
 const resize=()=>{let n=Math.min(1280,Math.ceil(parent.offsetWidth*Math.min(devicePixelRatio,2)));renderer.setSize(n,n,false);tick()}
 resize();addEventListener('resize',resize)
 const maps=[]
 function refresh(){
 if(!maps[shown]){image.style.opacity=1;canvas.hidden=true;return}
 mat.map=maps[shown];mat.needsUpdate=true;paint();canvas.hidden=false;image.style.opacity=0
 }
 parent.append(canvas)
 canvas.addEventListener('webglcontextlost',()=>{canvas.remove();image.style.opacity=1;window.setDish=null;window.tiltModel=null})
 const loader=new TextureLoader()
 function load(i){loader.load(i+'.webp',texture=>{texture.colorSpace=SRGBColorSpace;maps[i]=texture;if(i===shown)refresh()})}
 window.setDish=i=>{shown=i;if(!maps[i])load(i);refresh()}
 window.tiltModel=(a,b)=>{x=a;y=b;tick()}
 window.setDish(Number(image.src.split("/").pop().split(".")[0]))
}
plate()
