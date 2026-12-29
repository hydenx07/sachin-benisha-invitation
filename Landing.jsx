import {gather} from "./LeafText"
import Island from "./Island"
import React,{useLayoutEffect,useRef} from 'react'
import {wedding as w} from './config'
import '@fontsource/marcellus/latin-400.css'
import './landing.css'

export default function Landing({opening,open,reduce,arrive}){
 const guest=new URLSearchParams(location.search).get('to')?.trim()
 useLayoutEffect(()=>{
  document.documentElement.classList.add("sealed")
  return ()=>document.documentElement.classList.remove("sealed")
 },[])
 const header=useRef(null)
 useLayoutEffect(()=>{
  if(!opening)return
  const page=header.current, stack=page.parentElement
  const car=page.querySelector('.motor'), copy=page.querySelector('.sky')
  const story=stack.querySelector('main')
  story.inert=true
  let stop,frame,entered=false,start
  function follow(now){
   if(!entered&&(reduce||car.getBoundingClientRect().top>=copy.getBoundingClientRect().bottom)){
    page.classList.add('crossed')
    if(!reduce){
     const name=copy.querySelector('h1')
     const show=()=>name.style.removeProperty('opacity')
     name.style.opacity=0
     try{stop=gather(name,page,show,true)}catch{show()}
    }
    entered=true
   }
   if(!reduce&&car.getBoundingClientRect().top<page.getBoundingClientRect().bottom){
    frame=requestAnimationFrame(follow)
    return
   }
   start=now
   frame=requestAnimationFrame(reveal)
  }
  function reveal(now){
   if(reduce){
    if(now-start>=3050)return arrive()
   }else{
    // Scroll the two adjoining sections as one strip until the portrait reaches the top.
    const p=Math.min(1,Math.max(0,now-start-2000)/2200)
    if(p>.24)story.classList.add("entering")
    stack.scrollTop=page.offsetHeight*p*p*(3-2*p)
    if(p===1)return arrive()
   }
   frame=requestAnimationFrame(reveal)
  }
  frame=requestAnimationFrame(follow)
  return ()=>{stop?.();cancelAnimationFrame(frame);story.inert=false}
 },[opening,reduce])
 return <header ref={header} className={'dawn coastRide'+(opening?' opening':'')}>
  <div className="frame">
   <Island opening={opening} arrive={arrive} reduce={reduce}/>
   <div className="sky">
    {guest&&<div className="guest">Dear <bdi>{guest}</bdi>,</div>}
    <small>You're invited</small>
    <div className="intro">to the wedding of</div>
    <h1 aria-label={w.couple[0][0]+' & '+w.couple[1][0]}>
     <span>{w.couple[0][0]}</span><span className="amp">&amp;</span><span>{w.couple[1][0]}</span>
    </h1>
   </div>
   <button className="unseal" onClick={open} disabled={!!opening}>
    <span className="wax" aria-hidden="true">{[0,1].map(i=><i key={i}>{w.couple[0][0][0]}<span className="amp">&amp;</span>{w.couple[1][0][0]}</i>)}</span>
    <small>Tap to open</small>
   </button>
  </div>
 </header>
}
