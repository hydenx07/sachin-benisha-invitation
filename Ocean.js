import {bankHeight} from './terrain.js'

// Use the actual moonlit brushwork for the water. Extend only submerged
// pixels under the banks so the camera can move without exposing a second shore.
export function ocean(c,v,img){
 const w=v.w,h=c.canvas.height,H=v.horizon
 const plate=document.createElement('canvas')
 plate.width=w;plate.height=h
 const p=plate.getContext('2d')
 p.drawImage(img,0,-H)
 const limit=new Int32Array(w).fill(h)
 for(let i=1;i<v.shore.length;i++){
  const [a,b]=v.shore[i-1],[x,y]=v.shore[i]
  for(let k=Math.min(a,x);k<Math.max(a,x);k++)
   limit[k]=Math.max(1,Math.min(limit[k],Math.floor(b-H+(y-b)*(k-a)/(x-a))-3))
 }
 // Soften the join at projecting rocks, including shoreline switchbacks.
 for(let x=1;x<w;x++)limit[x]=Math.min(limit[x],limit[x-1]+1)
 for(let x=w-2;x>=0;x--)limit[x]=Math.min(limit[x],limit[x+1]+1)
 // Extrapolate nearby water colours below the visible shoreline.
 const pixels=p.getImageData(0,0,w,h),data=pixels.data
 for(let x=0;x<w;x++){
  const end=limit[x],range=Math.max(1,Math.min(end,Math.round(h*.23)))
  for(let y=end;y<h;y++){
   const from=4*(x+w*(end-1-(y-end)%range)),to=4*(x+w*y)
   const a=Math.min(.76,(y-end)/22)
   data[to]=data[from]*(1-a)+23*a
   data[to+1]=data[from+1]*(1-a)+57*a
   data[to+2]=data[from+2]*(1-a)+107*a
   data[to+3]=255
  }
 }
 p.putImageData(pixels,0,0)
 const {sin,cos}=Math
 const glints=Array.from({length:115},(_,i)=>{
  const d=(i+.5)/115
  return {x:v.moon+sin(i*378.35)*(12+48*d)*cos(i*184.3),y:d*h*.56,k:i*4.7}
 })
 return time=>{
  // Two long and one short travelling wave. Foreshorten the ripples
  // towards the horizon and keep the waterline level.
  c.drawImage(plate,0,0)
  for(let y=1;y<h;y++){
   const d=y/h,phase=19*Math.log(1+6*d)
   const lift=d*(2.1*sin(phase-time*1.7)+1.25*sin(phase*1.76-time*2.3))
   const drift=d*(4*sin(phase*.48-time*1.2)+2*cos(phase*2.7-time*2.2))
   const sy=Math.min(h-1,y+lift)
   c.drawImage(plate,0,sy,w,1,drift-5,y,w+10,1)
  }
  c.fillStyle='#ffefca'
  for(const {x,y,k} of glints){
   const a=Math.max(0,sin(k+time*(1.9+.75*cos(k))))**3
   c.globalAlpha=a*.42
   c.fillRect(x+sin(k+time)*3,y+sin(k*.5+time)*1.4,2+a*6,.85)
  }
  c.globalAlpha=1
 }
}
// Follow the two rocky margins in the same coordinate space as the terrain.
// The foam separates into smaller eddies as the wash recedes.
export function surf(c,v){
 const h=c.canvas.height,w=v.w,H=v.horizon
 const shore=v.shore
 const lanes=[]
 for(let i=1;i<shore.length;i++){
  const [a,b]=shore[i-1],[x,y]=shore[i]
  const n=Math.ceil(Math.hypot(x-a,y-b)/1.6)
  for(let j=0;j<n;j++){
   const u=j/n,px=a+(x-a)*u,py=b+(y-b)*u-H
   if(Math.abs(px-w/2)<(w===853?48:82))continue
   const distance=Math.abs(px-w/2)/(w/2)
   const intensity=Math.min(1,(distance-.08)*1.9,(1-distance)*6)
   if(intensity<=0)continue
   const seed=Math.sin(px*13.71+py*93)*7534
   const origin=(w===853?24:10)+10,f=.8*(v.h-v.base+10)
   const offset=py+H-v.base
   const depth=f/(offset+origin)
   const height=bankHeight(v,(px-w/2)*depth/f,depth)
   lanes.push({px,offset,depth,height,origin,intensity,phase:px*.016+py*.027,seed:seed-Math.floor(seed)})
  }
 }
 return (time,advance,mesh)=>{
  c.clearRect(0,0,w,h)
  const zoom=1+advance*(mesh ? .12 : .28)
  for(const {px,offset,depth,height,origin,intensity,phase,seed} of lanes){
   const scale=mesh?depth/(depth-.29*advance):1
   const x=w/2+(px-w/2)*zoom*scale
   const y=v.base-H+zoom*(mesh?(offset+origin)*(1-height)*scale-origin:offset)
   const wave=.5+.5*Math.sin(time*1.66+phase*.83+Math.sin(phase*2))
   const run=(v.w===853?8:15)*intensity
   const rim=y-run*(1-wave)-1.3+Math.sin(time*2+phase*6)*1.7+seed*3
   c.fillStyle='#d2e3eb'
   c.globalAlpha=(.11+.34*wave)*intensity*(.25+seed)
   c.fillRect(x-1.7,rim-1,3.4,.6+seed*1.65)
   c.globalAlpha=.24*seed*intensity*wave
   c.fillRect(x-1,rim-1-seed*5,3.1,1)
   c.fillRect(x-1,rim+seed*2,1.2,1.2)
  }
  c.globalAlpha=1
 }
}
