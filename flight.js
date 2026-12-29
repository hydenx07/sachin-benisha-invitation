// Source rectangles and shoulder pivots in the original birds.webp.
export const birds=[
 {crop:[15,89,126,40],pivot:[79,111],offset:-1.65,lift:0},
 {crop:[169,177,99,36],pivot:[220,194],offset:0,lift:.72},
 {crop:[253,8,131,48],pivot:[319,35],offset:1.68,lift:-.5}
]
export const period=1800
export function path(ms,width,top,bottom){
 const size=Math.min(24,width*.043,(bottom-top)/4)
 const span=width+size*5
 return birds.map(({offset,lift},i)=>{
  const x=ms/period*span-size*2.5+offset*size
  const arc=Math.sin(Math.PI*x/width)
  const y=top+(bottom-top)*(.38+.24*arc)+size*lift
  const flap=Math.sin(ms*.014+i*2.1)
  return {x,y,size,flap}
 })
}
// Each bird releases four petals during its own crossing of the centre.
export function release(width,top,bottom){
 const size=path(0,width,top,bottom)[0].size
 return Array.from({length:12},(_,k)=>{
  const i=k%3,delta=(Math.floor(k/3)-1.5)*Math.min(6,size*.42)
  const time=period*(.5+(delta-birds[i].offset*size)/(width+size*5))
  const bird=path(time,width,top,bottom)[i]
  return {time,x:bird.x,y:bird.y+size*.09,life:780+((k*73)%180),
   end:width/2+((k*13)%31)-15,size:3+k%2,angle:k*2.39}
 })
}
export function fall(p,ms,landing){
 const u=(ms-p.time)/p.life
 if(u<0||u>1)return null
 return {x:p.x+(p.end-p.x)*u+Math.sin(u*10+p.angle)*Math.sin(u*Math.PI)*4,
  y:p.y+(landing-p.y)*(.65*u+.35*u*u),alpha:Math.min(1,u*12,(1-u)*7),
  rotation:p.angle+u*4}
}
