import React,{useLayoutEffect,useRef,useState} from 'react'

const colors=['#ffd159','#e7f4ff','#ff79a4','#40fbe1','#ffc258','#e5edff']
const flight=.97
const rockets=colors.map((color,i)=>({
 color,right:i%2,start:.14+i*.47,
 x:[.12,.16,.17,.11,.135,.15][i],y:[.135,.18,.205,.115,.175,.19][i],
 sparks:Array.from({length:80},(_,j)=>{
  const a=(j+Math.random()*.75)*Math.PI/40
  const r=.09+Math.random()*.11
  return {dx:Math.cos(a)*r,dy:Math.sin(a)*r,life:1.08+Math.random()*.43}
 })
}))

export const duration=5000
export const fadeAt=duration/1000
export default function Fireworks(){
 const ref=useRef(null),[finished,finish]=useState(false)
 useLayoutEffect(()=>{
  const canvas=ref.current,ctx=canvas.getContext('2d')
  let frame,w,h,protectedAreas=[]
  const scene=canvas.parentElement
  const hero=scene.classList.contains('hero')
  function measure(){
   const box=canvas.getBoundingClientRect()
   const areas=[]
   function add(b){
    if(b.width&&b.height)areas.push([b.left-box.left,b.top-box.top,b.right-box.left,b.bottom-box.top])
   }
   if(hero){
    scene.querySelectorAll('text').forEach(el=>add(el.getBoundingClientRect()))
    document.querySelectorAll('nav button').forEach(el=>add(el.getBoundingClientRect()))
   }else{
    const range=document.createRange()
    const nodes=document.createTreeWalker(scene.querySelector('.sky'),NodeFilter.SHOW_TEXT)
    while(nodes.nextNode()){
     range.selectNodeContents(nodes.currentNode)
     for(const rect of range.getClientRects())add(rect)
    }
   }
   protectedAreas=areas
  }
  // Fade whole strokes before they approach lettering, including long guest names.
  function clearance(x,y,length,burst=true){
   let room=hero&&burst?h*.336-y:Infinity
   for(const [left,top,right,bottom] of protectedAreas){
    const dx=Math.max(left-x,x-right,0),dy=Math.max(top-y,y-bottom,0)
    room=Math.min(room,Math.sqrt(dx*dx+dy*dy))
   }
   return Math.max(0,Math.min(1,(room-length-4)/12))
  }
  function layout(){
   const box=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio,2,2600/box.height)
   w=box.width;h=box.height
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   ctx.setTransform(ratio,0,0,ratio,0,0)
   ctx.globalCompositeOperation='lighter'
   ctx.lineWidth=1
   ctx.lineCap='round'
   measure()
  }
  const start=performance.now()
  function draw(now){
   const t=(now-start)/1000
   if(t>=fadeAt){cleanup();finish(true);return}
   ctx.clearRect(0,0,w,h)
   for(const r of rockets){
    const age=t-r.start
    if(age<0||age>flight+1.51)continue
    const side=x=>w*(r.right?1-x:x)
    ctx.strokeStyle=r.color
    if(age<flight+.14){
     ctx.shadowColor=r.color;ctx.shadowBlur=3
     for(let j=0;j<16;j++){
      const a=(age-.01*j)/flight
      if(a<=0||a>1)continue
      let visibility=1
      ctx.beginPath()
      for(let k=0;k<2;k++){
       const u=1-(1-Math.max(0,a-k*.01/flight))**2
       const x=side(.009+(r.x-.009)*u**6),y=h*(.91-(.91-r.y)*u)
       visibility=Math.min(visibility,clearance(x,y,6,false))
       ctx.lineTo(x,y)
      }
      ctx.globalAlpha=visibility*(1-j/16)**2
      ctx.stroke()
     }
     ctx.shadowBlur=0
    }
    if(age<flight)continue
    for(const s of r.sparks){
     const q=(age-flight)/s.life
     if(q>=1)continue
     const x=side(r.x)+w*s.dx*(1-(1-q)**3)
     const y=r.y*h+w*s.dy*(1-(1-q)**3)+.105*w*q*q
     const strength=clearance(x,y,w*.025)*Math.min(1,Math.max(0,(.32-Math.min(x,w-x)/w)/.12))
     if(!strength)continue
     for(let k=0;k<3;k++){
      ctx.globalAlpha=(1-q*q)*strength*[1,.47,.18][k]*Math.min(1,q*10)
      ctx.beginPath()
      for(let j=k;j<=k+1;j++){
       const u=Math.max(0,q-j*(.013+.02*q)),d=w*(1-(1-u)**3)
       ctx.lineTo(side(r.x)+s.dx*d,r.y*h+s.dy*d+.105*w*u*u)
      }
      ctx.stroke()
     }
    }
   }
   frame=requestAnimationFrame(draw)
  }
  const observer=new ResizeObserver(layout)
  layout();observer.observe(canvas)
  frame=requestAnimationFrame(draw)
  const changes=new MutationObserver(measure)
  changes.observe(scene.querySelector(hero?'.inscription':'.sky'),{subtree:true,characterData:true,childList:true,attributes:true})
  document.fonts.addEventListener('loadingdone',measure)
  function cleanup(){
   changes.disconnect();observer.disconnect();cancelAnimationFrame(frame)
   document.fonts.removeEventListener('loadingdone',measure)
  }
  return cleanup
 },[])
 return finished?null:<canvas className="skybursts" aria-hidden="true" ref={ref}/>
}
