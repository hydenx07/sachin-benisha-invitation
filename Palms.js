// Curved trunks with arching fronds. The wind flexes each rib progressively
// from stem to tip, with individual leaflets trailing the main motion.
export function palms(c,v){
 const {sin,cos}=Math
 const wide=v.w>900
 function tree(x,y,h,side,t){
  c.save()
  c.translate(x,y)
  c.scale(h/100,h/100)
  const wind=sin(t*1.32-(x+v.w/2)*.013)+.45*sin(t*2.17-(x+v.w/2)*.018)
  const cx=side*12+wind*2.6
  c.lineCap='round'
  for(const [offset,color,width] of [[0,'#423935',4.7],[-.85,'#89694a',2],[-1.6,'#ceb181',.8]]){
   c.strokeStyle=color;c.lineWidth=width
   c.beginPath();c.moveTo(offset,0);c.quadraticCurveTo(offset+side*2,-45,cx+offset,-78);c.stroke()
  }
  c.translate(cx,-78)
  for(let j=0;j<16;j++){
   const dir=j%2?1:-1,seed=j*4.35+side
   const len=dir*(13+30*Math.abs(sin(seed*1.5)))
   const rise=11+26*(.5+.5*cos(seed)),fall=14+36*(.5+.5*sin(seed))
   const bend=wind*2.5+2*sin(t*1.9+seed)
   const tip=len+bend,base=fall-rise+dir*bend*.7
   c.strokeStyle=j%3?'#273d31':'#454b28';c.lineWidth=1.95
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.53*len,-rise,tip,base);c.stroke()
   for(let k=1;k<28;k++){
    const u=k/28,r=1-u
    const a=1.06*len*u*r+tip*u*u,b=-2*rise*u*r+base*u*u
    const size=sin(u*Math.PI)**.68*(6+4*sin(k*31.2+seed)**2)
    c.fillStyle=['#1e3531','#304731','#546138','#213b32','#69713e','#3e552e','#9a8b51'][(k+j)%7]
    c.beginPath();c.moveTo(a,b)
    c.quadraticCurveTo(a+dir*3,b+1,a+dir*size*.4+wind*1.5,b+size*(k%2?1:.6))
    c.lineTo(a-dir*2.7,b+.4);c.fill()
   }
  }
  c.restore()
 }
 return (t,advance)=>{
  c.clearRect(0,0,v.w,200)
  c.save()
  c.translate(v.w/2,180);c.scale(1+.16*advance,1+.16*advance)
  tree(wide?-115:-63,5,wide?127:78,-1,t)
  tree(wide?116:62,6,wide?111:68,1,t)
  c.restore()
 }
}
