import {useLayoutEffect,useRef} from 'react'

// Sample the live layout, including wrapped venues, inline icons and Tamil words.
function targets(el,box){
 const ctx=document.createElement('canvas').getContext('2d')
 const w=ctx.canvas.width=Math.ceil(box.width*2),h=ctx.canvas.height=Math.ceil(box.height*2)
 ctx.scale(2,2)
 const nodes=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),range=document.createRange()
 for(let node=nodes.nextNode();node;node=nodes.nextNode()){
  const s=getComputedStyle(node.parentElement)
  const scale=el.offsetWidth?box.width/el.offsetWidth:1
  ctx.font=s.fontWeight+' '+parseFloat(s.fontSize)*scale+'px'+' '+s.fontFamily
  ctx.letterSpacing=s.letterSpacing==='normal'?'0px':parseFloat(s.letterSpacing)*scale+'px'
  ctx.textBaseline='middle'
  for(const m of node.data.matchAll(/\S+/gu)){
   range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length)
   const r=range.getBoundingClientRect()
   ctx.fillText(s.textTransform==='uppercase'?m[0].toUpperCase():m[0],r.left-box.left,r.top-box.top+r.height/2)
  }
 }
 const pixels=ctx.getImageData(0,0,w,h).data,points=[]
 for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3){
  if(pixels[(y*w+x)*4+3]>65)points.push([x/2,y/2])
 }
 return points
}

export function gather(el,root,finish,landing=false){
 const r=el.getBoundingClientRect(),base=root.getBoundingClientRect()
 if(!r.width||!r.height)return finish()
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 const width=base.width,height=r.height+122
 // Start level with the destination's anticipated screen position during the drive.
 const origin=scrollY
 canvas.className='leaf-stream'
 canvas.setAttribute('aria-hidden','true')
 canvas.width=width*2;canvas.height=height*2
 Object.assign(canvas.style,{width:width+'px',height:height+'px',top:r.top-base.top-102+'px'})
 const points=targets(el,r)
 const stride=Math.max(1,Math.ceil(points.length/(landing?850:200)))
 const leaves=points.filter((_,i)=>i%stride===0).map(([x,y],i)=>{
  const right=landing?x>=r.width/2:i%2===0
  return {x:x+r.left-base.left,y:y+102,from:right?width+6:-6,a:Math.random()*6,water:landing&&right}
 })
 const drop=new Path2D('M-3 0 Q-3 -3 0 -2 L6 0 L0 2 Q-3 3 -3 0')
 const aqua=['#e5ffff','#79e7e7','#1497aa','#00b8c8','#c6ffff']
 const leaf=new Path2D('M-4 0 Q-1 -4 4 0 Q1 3 -4 0')
 const colors=['#91552b','#b47a32','#805329','#c39847','#78502f']
 root.append(canvas)
 const start=performance.now()
 let frame,lead=0
 function draw(now){
  const t=Math.min(1,(now-start)/(landing?1500:1020)),fade=Math.max(0,(t-.66)/.34)
  el.style.opacity=fade
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height)
  c.globalAlpha=1-fade
  if(!landing&&t<.24&&now>start+12)lead=Math.min(85,Math.max(0,(scrollY-origin)*760/(now-start)))
  const lift=lead*Math.max(0,1-t/.76)
  for(const {x,y,from,a,water} of leaves){
   const p=Math.max(0,1-Math.max(0,t-a*.025)*1.45)**2
   const angle=water ? 0.16*Math.sin(a+p*7):a+p*6,k=1+1.6*p,u=Math.cos(angle)*k,v=Math.sin(angle)*k
   c.setTransform(u,v,-v,u,2*(x+p*(from-x)),2*(y-lift+(landing?16:4)*Math.sin(p*6+a)*p))
   c.fillStyle=(water?aqua:colors)[Math.floor(a*5/6)];c.fill(water?drop:leaf)
  }
  if(t<1)frame=requestAnimationFrame(draw)
  else{canvas.remove();finish()}
 }
 frame=requestAnimationFrame(draw)
 return ()=>{cancelAnimationFrame(frame);canvas.remove()}
}

function watch(root,selector){
 const items=root.querySelectorAll(selector),stops=[]
 let disposed=false
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
   observer.unobserve(target)
   const show=()=>target.style.removeProperty('opacity')
   try{stops.push(gather(target,root,show))}catch{show()}
  }
 },{rootMargin:'0px 0px -'+(selector.startsWith('.action')?25:Math.round(innerHeight*.26))+'px 0px'})
 items.forEach(el=>el.style.opacity=0)
 document.fonts.ready.then(()=>{if(!disposed)items.forEach(el=>observer.observe(el))})
 return ()=>{disposed=true;observer.disconnect();stops.forEach(stop=>stop?.());items.forEach(el=>el.style.removeProperty('opacity'))}
}

export default function useGarden(language,reduced,untied){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  if(reduced||!window.IntersectionObserver)return
  const stop=watch(ref.current,'.family-label,.family-text p,.family-amp,.family-person>*,.save h2,.events h2,article:not(:last-child) h3,article:not(:last-child) small,article:not(:last-child) strong,article:not(:last-child) p,article:not(:last-child) .directions')
  const last=watch(ref.current,'.action,article:last-child :is(h3,small,strong,p,.directions)')
  return ()=>{stop();last()}
 },[language,reduced])
 useLayoutEffect(()=>{
  if(reduced||!window.IntersectionObserver)return
  return watch(ref.current,'.untie small,.save [role=status]>*')
 },[language,reduced,untied])
 useLayoutEffect(()=>{
  if(reduced)return
  const root=ref.current,hero=root.querySelector('.hero')
  let frame=0,x=0
  function update(){
   frame=0
   const r=hero.getBoundingClientRect()
   const progress=Math.max(0,Math.min(1,-r.top/r.height))
   root.style.setProperty('--depth-y',progress*22+'px')
   root.style.setProperty('--depth-x',x*5+'px')
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update)}
  function move(e){x=e.clientX/innerWidth*2-1;queue()}
  function reset(){x=0;queue()}
  window.addEventListener('scroll',queue,{passive:true})
  hero.addEventListener('pointermove',move)
  hero.addEventListener('pointerleave',reset)
  hero.addEventListener('pointercancel',reset)
  update()
  return ()=>{
   cancelAnimationFrame(frame)
   window.removeEventListener('scroll',queue)
   hero.removeEventListener('pointermove',move)
   hero.removeEventListener('pointerleave',reset)
   hero.removeEventListener('pointercancel',reset)
  }
 },[reduced])
 return ref
}
