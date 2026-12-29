import {approach} from './starPath.js'
import React,{useLayoutEffect,useRef} from 'react'

function sprite(gold){
 const dot=document.createElement('canvas')
 dot.width=dot.height=40
 const c=dot.getContext('2d'),g=c.createRadialGradient(20,20,0,20,20,20)
 g.addColorStop(0,'#fffef0')
 g.addColorStop(.17,gold?'#ffe699':'#fafaff')
 g.addColorStop(.26,gold?'#ffc355ad':'#c9e4ff99')
 g.addColorStop(.53,gold?'#efa32e39':'#97c2ff30')
 g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(0,0,40,40)
 return dot
}

// Range boxes preserve the actual tracking, centering and responsive scale.
// Rasterize at 4x so even the hairlines of Marcellus get sampled.
const counts=[218,24,158]
function targets(title,origin){
 const mask=document.createElement('canvas'),ctx=mask.getContext('2d',{willReadFrequently:true})
 const result=[],range=document.createRange()
 const scale=title.getBoundingClientRect().width/title.offsetWidth
 const rows=title.querySelectorAll('span')
 rows.forEach((row,i)=>{
  const size=parseFloat(getComputedStyle(row).fontSize)*scale
  const node=row.firstChild,word=node.textContent.toUpperCase()
  const base=row.querySelector('i').getBoundingClientRect().top-origin.top
  const points=[]
  mask.width=mask.height=Math.ceil(size*8)
  ctx.font='400 '+size*4+'px Marcellus'
  for(let j=0;j<word.length;j++){
   if(word[j]===' ')continue
   range.setStart(node,j);range.setEnd(node,j+1)
   const left=range.getBoundingClientRect().left-origin.left
   ctx.clearRect(0,0,mask.width,mask.height)
   ctx.fillText(word[j],size,5*size)
   const pixels=ctx.getImageData(0,0,mask.width,mask.height).data
   for(let k=3;k<pixels.length;k+=4){
    if(pixels[k]<108)continue
    const n=(k-3)/4
    points.push([left+((n%mask.width)+.5-size)/4,base+(Math.floor(n/mask.width)+.5-5*size)/4])
   }
  }
  if(!points.length)throw Error('No letter pixels')
  const count=counts[i]
  for(let j=0;j<count;j++){
   const [x,y]=points[Math.floor((j+Math.random())*points.length/count)]
   result.push({x,y,gold:i===1})
  }
 })
 return result
}

const ease=n=>{const t=Math.min(1,Math.max(0,n));return t*t*(3-2*t)}

export default function Constellation(){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  const canvas=ref.current,frame=canvas.parentElement,sky=frame.querySelector('.sky')
  const ctx=canvas.getContext('2d')
  if(!ctx||!document.fonts)return
  const dots=[sprite(false),sprite(true)]
  let raf,observer,stopped=false,stars=[],meteors=[],flashes=[],width,height,last=-100
  sky.classList.add('forming')
  function stop(){
   stopped=true
   clearTimeout(timeout)
   observer?.disconnect()
   cancelAnimationFrame(raf)
   sky.classList.remove('forming')
   sky.style.removeProperty('--names')
   sky.style.removeProperty('--copy')
   ctx.clearRect(0,0,width||canvas.width,height||canvas.height)
  }
  const timeout=setTimeout(stop,4000)
  function measure(){
   const rect=frame.getBoundingClientRect()
   width=rect.width;height=rect.height*.56
   const ratio=Math.min(2,devicePixelRatio||1)
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
   ctx.setTransform(ratio,0,0,ratio,0,0)
   ctx.globalCompositeOperation='lighter'
   try{
    const marks=targets(sky.querySelector('h1'),rect)
    // A sparse shower lights the strokes in small groups on contact.
    // Order each line from left to right, giving the ampersand its own pass.
    stars=[]
    meteors=[]
    const lines=counts.map(n=>marks.splice(0,n))
    lines.forEach((line,r)=>{
     line.sort((a,b)=>a.x-b.x)
     const count=[6,1,5][r]
     for(let j=0;j<count;j++){
      const group=line.slice(Math.floor(j*line.length/count),Math.floor((j+1)*line.length/count))
      const target=group[Math.floor(group.length/2)]
      const i=meteors.length
      const {fromX,fromY,duration}=approach(target,width)
      const delay=i*141
      meteors.push({...target,fromX,fromY,delay,duration})
      for(const mark of group){
       const distance=Math.hypot(mark.x-target.x,mark.y-target.y)
       stars.push({...mark,at:delay+duration-34+distance*2.4,
        phase:Math.random()*6.28,size:2.6+Math.random()*1.4})
      }
     }
    })
    flashes=[21,91,164,226,257,330,383].map(i=>stars[i])
   }catch{stop()}
  }
  function begin(){
   if(stopped)return
   clearTimeout(timeout)
   measure()
   if(stopped)return
   observer=new ResizeObserver(measure)
   observer.observe(frame);observer.observe(sky)
   let arrival
   function draw(now){
    if(stopped)return
    raf=requestAnimationFrame(draw)
    arrival??=now+500
    const t=now-arrival
    if(t>3350&&now-last<60)return
    last=now
    const solid=ease((t-2190)/420)
    if(t<3400||sky.classList.contains('forming')){
     sky.style.setProperty('--names',solid)
     sky.style.setProperty('--copy',ease((t-2610)/730))
     if(t>=3340)sky.classList.remove('forming')
    }
    ctx.clearRect(0,0,width,height)
    for(const m of meteors){
     const u=(t-m.delay)/m.duration
     if(u<=0||u>=1)continue
     const p=u
     const dx=m.x-m.fromX,dy=m.y-m.fromY
     const x=m.fromX+dx*p,y=m.fromY+dy*p
     const tail=Math.min(p,18/Math.hypot(dx,dy))*(1-u**4)
     const a=x-dx*tail,b=y-dy*tail
     const trail=ctx.createLinearGradient(a,b,x,y)
     trail.addColorStop(0,'#fff8e000')
     trail.addColorStop(1,m.gold?'#ffd584d9':'#dfedffc9')
     ctx.globalAlpha=.88*(1-ease((u-.84)/.16))
     ctx.strokeStyle=trail
     ctx.lineWidth=.7
     ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()
     ctx.drawImage(dots[+m.gold],x-2.4,y-2.4,4.8,4.8)
    }
    if(solid<1)for(const s of stars){
     if(t<s.at)continue
     const flicker=.5+.5*Math.sin(now*.0035+s.phase)
     ctx.globalAlpha=(1-solid)*ease((t-s.at)/125)*(.62+.33*flicker)
     ctx.drawImage(dots[+s.gold],s.x-s.size/2,s.y-s.size/2,s.size,s.size)
    }
    if(t>2120)for(const s of flashes){
     const pulse=Math.max(0,Math.cos(t*.0019+s.phase))**18*ease((t-2120)/420)
     if(pulse<.02)continue
     ctx.globalAlpha=pulse*.83
     ctx.drawImage(dots[+s.gold],s.x-4,s.y-4,8,8)
     ctx.fillStyle=s.gold?'#ffe4a0':'#fff8e7'
     ctx.fillRect(s.x-.32,s.y-2.5*pulse,.64,5*pulse)
     ctx.fillRect(s.x-2*pulse,s.y-.32,4*pulse,.64)
    }
   }
   raf=requestAnimationFrame(draw)
  }
  document.fonts.load('400 28px Marcellus','RICKY SACHIN & BENISHA').then(begin).catch(stop)
  return stop
 },[])
 return <canvas ref={ref} className="constellation" aria-hidden="true"/>
}
