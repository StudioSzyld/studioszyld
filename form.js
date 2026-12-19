const {cos:C,sin:S,PI:P,hypot:H,min,max,pow}=Math, tau=P*2
function curve(t,k){
 const r=2.03+.94*C(3*t)
 if(k===0)return [r*S(2*t),r*C(2*t),1.2*S(3*t)]
 if(k===1)return [2.4*C(t),2.4*S(t),.88*S(4*t)]
 return [2.73*C(t),1.58*S(2*t),1.37*S(t)]
}
function mesh(k,n,m){
 const data=new Float32Array((n+1)*(m+1)*7),faces=new Uint16Array(n*m*6)
 let u=0,v=0
 for(let i=0;i<=n;i++){
  const t=tau*i/n,[x,y,z]=curve(t,k),b=curve(t+.0001,k),a=curve(t-.0001,k)
  let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=H(dx,dy,dz)
  dx/=len;dy/=len;dz/=len
  const p=H(dx,dy),ax=dy/p,ay=-dx/p,bx=-dz*ay,by=dz*ax,bz=-p
  for(let j=0;j<=m;j++){
   const h=j*tau/m,rad=k===0?.66:k===1?.79:.94
   let c=C(h),s=S(h),nx=c*ax+s*bx,ny=c*ay+s*by,nz=s*bz
   let rib=k===1?cosR(t):0,d=rad+rib
   const off=i*(m+1)+j
   data[u++]=x+d*nx;data[u++]=y+d*ny;data[u++]=z+d*nz
   if(k===1){const slope=.32*S(48*t);nx+=dx*slope;ny+=dy*slope;nz+=dz*slope}
   const l=H(nx,ny,nz)
   data[u++]=nx/l;data[u++]=ny/l;data[u++]=nz/l;data[u++]=t/tau
   if(i<n&&j<m){const q=off+m+1;faces[v++]=off;faces[v++]=q;faces[v++]=off+1;faces[v++]=off+1;faces[v++]=q;faces[v++]=q+1}
  }
 }
 return {data,faces,k}
}
function cosR(t){return .027*C(48*t)}
function rotate(x,y,z,a,b,c){
 const Y=y*C(a)-z*S(a),Z=z*C(a)+y*S(a),X=x*C(b)+Z*S(b)
 return [X*C(c)-Y*S(c),X*S(c)+Y*C(c),Z*C(b)-x*S(b)]
}
function clamp(x){return min(1,max(0,x))}
function studio(x,y,z){
 const h=y+.15*x+.07*S(3*z),w=x+.26*z
 const band=(d,width,soft)=>clamp((width-Math.abs(d))/soft+.5)
 return clamp(.08+.48*(h+1)*.52+.5*band(h-.58,.19,.14)+.38*band(h+.64,.29,.45)
 -.49*band(h+.13,.15,.046)+.7*band(w+.33,.155,.05)*band(y-.35,.65,.25)
 -.70*band(w-.63,.17,.08)*band(h-.42,.5,.18)+.6*band(h+.42,.033,.02)
 +.86*band(w+.86,.052,.025)+.65*band(h-.085,.027,.02)-.5*band(h+.91,.09,.07))
}
function render(model,size,A,B,G){
 const {data,faces,k}=model,frame=new Uint8ClampedArray(size*size*4),zbuf=new Float32Array(size*size),vs=new Float32Array(data.length)
 const origin=rotate(0,k===0?.29:0,0,A,B,G)
 const mat=[rotate(1,0,0,A,B,G),rotate(0,1,0,A,B,G),rotate(0,0,1,A,B,G)]
 for(let i=0;i<data.length;i+=7){
  for(let r=0;r<6;r+=3){
   const x=data[i+r],y=data[i+r+1],z=data[i+r+2]
   for(let j=0;j<3;j++)vs[i+r+j]=mat[0][j]*x+mat[1][j]*y+mat[2][j]*z
  }
  const scale=size/(k===1?7.4:7.88)*(1+.018*vs[i+2])
  vs[i]=size*.5+(vs[i]-origin[0])*scale;vs[i+1]=size*.5-(vs[i+1]-origin[1])*scale
  vs[i+2]+=5;vs[i+6]=data[i+6]
 }
 for(let f=0;f<faces.length;f+=3){
  const ia=faces[f]*7,ib=faces[f+1]*7,ic=faces[f+2]*7
  const x0=vs[ia],y0=vs[ia+1],x1=vs[ib],y1=vs[ib+1],x2=vs[ic],y2=vs[ic+1]
  const xlo=max(0,Math.ceil(min(x0,x1,x2))),xhi=min(size-1,Math.floor(max(x0,x1,x2))),ylo=max(0,Math.ceil(min(y0,y1,y2))),yhi=min(size-1,Math.floor(max(y0,y1,y2)))
  const D=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0)
  if(!D||vs[ia+5]<-.15&&vs[ib+5]<-.15&&vs[ic+5]<-.15)continue
  for(let y=ylo;y<=yhi;y++)for(let x=xlo;x<=xhi;x++){
   const b=((x-x0)*(y2-y0)-(y-y0)*(x2-x0))/D,c=((y-y0)*(x1-x0)-(x-x0)*(y1-y0))/D,a=1-b-c
   if(a<-.00001||b<-.00001||c<-.00001)continue
   const index=y*size+x,Z=vs[ia+2]*a+vs[ib+2]*b+vs[ic+2]*c
   if(zbuf[index]>=Z)continue
   zbuf[index]=Z
   const X=vs[ia+3]*a+vs[ib+3]*b+vs[ic+3]*c,Y=vs[ia+4]*a+vs[ib+4]*b+vs[ic+4]*c,N=vs[ia+5]*a+vs[ib+5]*b+vs[ic+5]*c
   const dot=2*N/(X*X+Y*Y+N*N),val=studio(X*dot,Y*dot,N*dot-1)
   const t=vs[ia+6]*a+vs[ib+6]*b+vs[ic+6]*c,dist=Math.abs(t-(k===0?.062:.32))
   const oc=clamp(.65+.084*(Z-3.1)),v=val*oc,px=index*4
   if(dist<.028||dist>.031&&dist<.034){
    const l=clamp(.66+.26*Y-.15*X+.18*N)
    frame[px]=255*l+45*v;frame[px+1]=55*l+95*v**5;frame[px+2]=9*l+75*v**5
   }else{
    frame[px]=7+247*v;frame[px+1]=8+248*v;frame[px+2]=10+249*v+12*v*(1-v)
   }
   frame[px+3]=255
  }
 }
 return frame
}
if(typeof module!=='undefined')module.exports={mesh,render}
