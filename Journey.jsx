import React,{useRef,useEffect,useState} from 'react'

const maxScroll=()=>Math.max(0,document.documentElement.scrollHeight-window.innerHeight)
export default function Journey({active,l}){
 const car=useRef(null),control=useRef(null),toggleAction=useRef(null)
 const [paused,setPaused]=useState(false)
 const [ended,setEnded]=useState(false)
 const [reduce,setReduce]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)

 useEffect(()=>{
  const query=matchMedia('(prefers-reduced-motion: reduce)')
  const change=()=>setReduce(query.matches)
  query.addEventListener('change',change)
  return ()=>query.removeEventListener('change',change)
 },[])

 useEffect(()=>{
  if(!active)return
  const el=car.current
  let max=0,space=0,start=0,top=0,height=0,bands=[]
  function sync(){
   const progress=Math.min(1,Math.max(0,(window.scrollY-start)/Math.max(1,max-start)))
   const center=window.scrollY+top+progress*space+height/2
   const distance=bands.reduce((d,[a,b])=>Math.min(d,Math.max(a-center,center-b,0)),Infinity)
   el.style.opacity=.16+.73*Math.min(1,Math.max(0,(distance-height*.25)/28))
   el.style.transform='translate3d(0,'+(progress*space)+'px,0)'
   setEnded(max>0&&window.scrollY>=max-1)
  }
  function measure(){
   max=maxScroll()
   space=Math.max(0,el.parentElement.clientHeight-el.offsetHeight)
   height=el.offsetHeight
   top=el.parentElement.getBoundingClientRect().top
   start=Math.min(max*.55,document.querySelector(".hero").offsetHeight*.68)
   bands=Array.from(document.querySelectorAll(".family-text>*,.save h2,.save [role=status],.untie,.events h2,article> :is(h3,small,strong,p,a),.action"),node=>{const r=node.getBoundingClientRect();return [r.top+window.scrollY,r.bottom+window.scrollY]})
   sync()
  }
  const observer=new ResizeObserver(measure)
  observer.observe(document.querySelector('main'))
  observer.observe(el.parentElement)
  measure()
  window.addEventListener('resize',measure)
  window.addEventListener('scroll',sync,{passive:true})
  return ()=>{
   observer.disconnect()
   window.removeEventListener('resize',measure)
   window.removeEventListener('scroll',sync)
  }
 },[active,l])

 useEffect(()=>{
  if(!active||reduce)return
  let raf,timer,previous,running=false,position=window.scrollY,manual=false
  const pointers=new Set()
  let touching=false
  function cancel(){
   running=false
   clearTimeout(timer)
   cancelAnimationFrame(raf)
  }
  const readingAreas=document.querySelectorAll('.families, .timeline')
  function speed(){
   // Ease as the text enters or leaves the centre of the viewport.
   const height=window.innerHeight
   const band=Math.min(140,height*.16)
   let weight=0
   for(const el of readingAreas){
    const {top,bottom}=el.getBoundingClientRect()
    const distance=Math.max(0,top-height*.54,height*.46-bottom)
    const t=Math.max(0,1-distance/band)
    weight=Math.max(weight,t*t*(3-2*t))
   }
   return 92-40*weight
  }
  function tick(now){
   if(!running)return
   const max=maxScroll()
   if(window.scrollY>=max-1){running=false;return}
   // Accumulate fractions so rounding on mobile cannot stall a slow scroll.
   position=Math.min(max,position+speed()*Math.min(80,Math.max(0,now-previous))/1000)
   previous=now
   window.scrollTo(0,position>=max-1?max:position)
   raf=requestAnimationFrame(tick)
  }
  function schedule(delay){
   cancel()
   if(manual||touching||pointers.size||document.hidden)return
   timer=setTimeout(()=>{
    running=true
    position=window.scrollY
    previous=performance.now()
    raf=requestAnimationFrame(tick)
   },delay)
  }
  function interrupt(e){
   if(e?.type==='blur'&&e.target!==window)return
   if(e?.target instanceof Element && control.current?.contains(e.target) && e.type==='click')return
   if(e?.type==='pointerdown')pointers.add(e.pointerId)
   if(e?.type==='pointerup'||e?.type==='pointercancel')pointers.delete(e.pointerId)
   if(e?.touches)touching=e.touches.length>0
   if(e?.type==='blur'&&e.target===window){pointers.clear();touching=false;cancel();return}
   schedule(4000)
  }
  function scrolled(){
   // Only extend a guest pause during momentum. Safari may report our own scroll a frame late.
   if(!running&&!manual&&window.scrollY<maxScroll()-1)schedule(4000)
  }
  function toggle(){
   if(window.scrollY>=maxScroll()-1){
    window.scrollTo(0,0)
    manual=false
   }else manual=!manual
   setPaused(manual)
   schedule(0)
  }
  toggleAction.current=toggle
  const events=['pointerdown','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','wheel','keydown','keyup','click','blur','focus']
  for(const name of events)window.addEventListener(name,interrupt,{passive:true,capture:true})
  document.addEventListener('visibilitychange',interrupt)
  window.addEventListener('scroll',scrolled,{passive:true})
  setPaused(false)
  schedule(5000)
  return ()=>{
   cancel()
   for(const name of events)window.removeEventListener(name,interrupt,true)
   document.removeEventListener('visibilitychange',interrupt)
   window.removeEventListener('scroll',scrolled)
  }
 },[active,reduce])

 const label=ended?(l?'மீண்டும் தொடங்கு':'Replay invitation'):paused?(l?'தொடரவும்':'Play auto-scroll'):(l?'நிறுத்தவும்':'Pause auto-scroll')
 return <aside className="lane" aria-label={l?'திருமணப் பயணம்':'Wedding journey'}>
  {active&&!reduce&&<button className="playback" ref={control} onClick={()=>toggleAction.current?.()} aria-label={label} title={label}>
   <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={paused||ended?'M4 2L14 8L4 14Z':'M3 2H6V14H3ZM10 2H13V14H10Z'}/></svg>
  </button>}
  <div className="route" aria-hidden="true">
   <img ref={car} width="28" height="78" src="/car.webp" alt=""/>
  </div>
 </aside>
}
