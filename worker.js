importScripts('./form.js')
const cache={}
onmessage=({data:[k,size,a,b,c,serial]})=>{
 const high=size>440,key=k+'-'+high
 const geo=cache[key]??=mesh(k,high?408:k===1?288:160,high?80:36)
 const image=render(geo,size,a,b,c)
 postMessage({image,size,serial},[image.buffer])
}
