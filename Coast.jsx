import React,{useRef,useLayoutEffect} from 'react'
import {birds,path,release,fall} from './flight'

export default function Birds({active}){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  const canvas=ref.current,ctx=canvas.getContext('2d')
  const scene=canvas.parentElement,sky=scene.closest('.frame').querySelector('.sky')
  const [image,petal]=scene.querySelectorAll("img.flight-asset")
  let id,origin=performance.now(),w,h,top,bottom,landing,drops
  function measure(){
   const rect=scene.getBoundingClientRect()
   w=rect.width;h=rect.height
   const d=Math.min(window.devicePixelRatio||1,2)
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
   ctx.setTransform(d,0,0,d,0,0)
   top=Math.max(.31*h,sky.getBoundingClientRect().bottom-rect.top+6)
   bottom=.45*h
   landing=h*parseFloat(getComputedStyle(scene).getPropertyValue("--couple"))
   drops=release(w,top,bottom)

  }
  function draw(ms){
   ctx.clearRect(0,0,w,h)
   if(!w||bottom<=top||!image.naturalWidth)return
   ctx.save()
   ctx.beginPath();ctx.rect(0,top,w,h-top);ctx.clip()
   ctx.globalAlpha=.83
   path(ms,w,top,bottom).forEach(({x,y,size,flap},i)=>{
    const {crop:[sx,sy,sw,sh],pivot:[px,py]}=birds[i]
    ctx.save()
    ctx.translate(x,y);ctx.scale(size/125,size/125)
    // Keep each torso stable and hinge both feathered wings at the shoulders.
    for(const side of [-1,1]){
     const hinge=px+side*10
     const start=side<0?sx:hinge,len=side<0?hinge-sx:sx+sw-hinge
     ctx.save();ctx.translate(side*10,0);ctx.rotate(side*(flap*.55+.12))
     ctx.drawImage(image,start,sy,len,sh,start-hinge,sy-py,len,sh)
     ctx.restore()
    }
    ctx.drawImage(image,px-12,sy,24,sh,-12,sy-py,24,sh)
    ctx.restore()
   })
   if(petal.naturalWidth)for(const p of drops){
    const state=fall(p,ms,landing)
    if(!state)continue
    ctx.save();ctx.globalAlpha=state.alpha*.88
    ctx.translate(state.x,state.y);ctx.rotate(state.rotation)
    ctx.drawImage(petal,-p.size/2,-p.size/2,p.size,p.size)
    ctx.restore()
   }
   ctx.restore()
  }
  function frame(now){
   const elapsed=Math.max(0,now-origin)
   draw(elapsed)
   if(elapsed<2250)id=requestAnimationFrame(frame)
  }
  if(!active){ctx.clearRect(0,0,canvas.width,canvas.height);return}
  measure()
  id=requestAnimationFrame(frame)
  const observer=new ResizeObserver(measure)
  observer.observe(scene);observer.observe(sky)
  window.addEventListener('resize',measure)
  return ()=>{cancelAnimationFrame(id);observer.disconnect();window.removeEventListener('resize',measure)}
 },[active])
 return <><img hidden className="flight-asset" src="/birds.webp" alt=""/><img hidden className="flight-asset" src="/drop1.webp" alt=""/><canvas ref={ref} className="flock" aria-hidden="true"/></>
}
