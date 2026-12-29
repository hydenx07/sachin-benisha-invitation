import "@fontsource/eb-garamond/latin-500.css"
import "@fontsource/eb-garamond/latin-600.css"
import useGarden from "./LeafText"
import Journey from "./Journey"
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,useReducedMotion,MotionConfig} from 'framer-motion'
import {wedding as w,date,time} from './config'

import '@fontsource/noto-serif-tamil/tamil-400.css'
import './style.css'

const ceremony=w.events[1]
function Countdown({l}){
 const [now,set]=useState(Date.now)
 useEffect(()=>{const timer=setInterval(()=>set(Date.now()),1000);return ()=>clearInterval(timer)},[])
 const s=Math.max(0,Math.floor((Date.parse(ceremony.start)-now)/1000))
 return <div className="clock" role="timer">{[86400,3600,60,1].map((div,i)=><div key={div}>{String(Math.floor(s/div)%[Infinity,24,60,60][i]).padStart(2,'0')}<small>{(l?['நாட்கள்','மணி','நிமிடம்','நொடி']:['Days','Hours','Minutes','Seconds'])[i]}</small></div>)}</div>
}
function Story({l,active}){
 const [untied,set]=useState(false),[pull,pulling]=useState(false)
 const t=(a,b)=>l?b:a
 const reduced=useReducedMotion()
 const garden=useGarden(l,reduced,untied)
 return <main ref={garden}>
 {active&&<Journey active l={l}/>}
 <section className="hero">
 <div className="garden-depth" aria-hidden="true"/>
 <div className="portrait-depth"><img className="painting" src="/sunlit-portrait.webp" alt={t("A cord of three strands is not quickly broken. Ecclesiastes 4:12. ","முப்புரி நூல் எளிதில் அறாது. சபை உரையாளர் 4:12. ")+w.couple.map(n=>n[l]).join(" & ")+t(" are getting married."," திருமணம்.")} width="1060" height="1484"/></div>
 <svg className="inscription" viewBox="0 0 390 240" aria-hidden="true" textAnchor="middle" fill="currentColor">
  <defs>
   <linearGradient id="gilded" x1="0" y1="0" x2="0" y2="1">
    <stop stopColor="#b08334"/><stop offset=".52" stopColor="#946520"/><stop offset="1" stopColor="#784811"/>
   </linearGradient>
   <g id="sprig">
    <path d="M0 0 Q23 4 56 -2" fill="none" stroke="#946520" strokeWidth=".75"/>
    <path d="M18 1Q8 1 5 -5Q13 -5 18 1 M27 1Q20 8 13 6Q18 1 27 1 M35 1Q27 1 23 -5Q31 -5 35 1 M48 -1Q42 5 36 5Q39 0 48 -1" fill="url(#gilded)"/>
    <path className="glint" d="M58 -7L59 -3L63 -2L59 -1L58 3L57 -1L53 -2L57 -3Z" fill="#fffadf"/>
   </g>
  </defs>
  <g className="verse" fontSize="14">
   <text x="195" y="70">{t('“A cord of three strands','“முப்புரி நூல்')}</text>
   <text x="195" y="88">{t('is not quickly broken.”','எளிதில் அறாது.”')}</text>
  </g>
  <text x="195" y="105" className="citation" fontSize="10" letterSpacing={l?0:1.6}>{t('ECCLESIASTES 4:12','சபை உரையாளர் 4:12')}</text>
  <g fontSize={l?22:28} letterSpacing={l?0:2.52}>
   <text x="195" y="143" className="first-name">{w.couple[0][l].toUpperCase()}</text>
   <text x="195" y="202" className="second-name">{w.couple[1][l].toUpperCase()}</text>
  </g>
  <g className="flourish">
   <use href="#sprig" transform="translate(214 166)"/>
   <use href="#sprig" transform="translate(176 166) scale(-1 1)"/>
  </g>
  <text x="195" y="172" fontSize="20" className="ampersand">&amp;</text>
  <text x="195" y="223" className="announcement" fontSize="11" letterSpacing={l?0:2.45}>{t('ARE GETTING MARRIED','திருமணம்')}</text>
 </svg>
 </section>
 <div className="garden-seam" aria-hidden="true"><div className="rose-bank"><img src="/garland.png" alt=""/><i className="rose-left"/><i className="rose-right"/></div></div>
 <div className="garden-journey">
 <div className="meadow" aria-hidden="true"><i/><i/><i/></div>
 <div className="garden-path" aria-hidden="true"/>
 <div className="jasmine-trails" aria-hidden="true"><i/><i/></div>
 <section className="paper">
 <div className="families">
  <div className="family-arch">
   <div className="family-text">
    <div className="family-label">{t('Together with their families','இரு குடும்பங்களும் இணைந்து')}</div>
    <p>{t('request the honour of your presence at the marriage of','தங்கள் வருகையை அன்புடன் வேண்டுகிறோம்')}</p>
    {w.couple.map((n,i)=><React.Fragment key={i}>
     {!!i&&<span className="family-amp">&amp;</span>}
     <div className="family-person">
      <h2>{n[l]}</h2>
      <div className="relation">{i?t('Daughter of','மகள்'):t('Son of','மகன்')}</div>
      {w.parents[i][l].split(l?' மற்றும் ':' & ').map(parent=><div key={parent}>{parent}</div>)}
     </div>
    </React.Fragment>)}
   </div>
  </div>
 </div>
 <div className="save">
 <h2>{t('Save the date','திருமண நாள்')}</h2>
 {untied?<motion.div role="status" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.8}}>
 <small>{date(ceremony,l,{weekday:'long'})}</small>
 <div className="date"><small>{date(ceremony,l,{month:'long'})}</small>{date(ceremony,l,{day:'numeric'})}<small>{date(ceremony,l,{year:'numeric'})}</small></div>
 <div className="ceremony-time">{time(ceremony,l)} IST</div><Countdown l={l}/></motion.div>:
 <button className={pull?"untie pull":"untie"} onClick={()=>{pulling(true);setTimeout(()=>set(true),reduced?0:570)}}><span><img loading="lazy" src="/bow.png" alt=""/></span><small>{t('Tap to untie the ribbon','ரிப்பனை அவிழ்க்கத் தொடவும்')}</small></button>}
 </div></section>
 <section className="events"><h2>{t('Order of events','நிகழ்ச்சி நிரல்')}</h2>
 <div className="timeline">{w.events.map((e,i)=><article key={i} className={i===1?'vows':''}>
 {i===1&&<span className="stone" aria-hidden="true"/>}
 <Mark kind={i===1?'church':'glasses'}/><h3>{e.title[l]}</h3>
 <small>{date(e,l)}</small><strong>{time(e,l)}</strong>
 <p>{e.venue[l]}<br/>{w.place[l]}</p>
 <a className="directions" target="_blank" rel="noopener noreferrer" href={w.maps+encodeURIComponent(e.venue[0]+', '+w.place[0]+', Tamil Nadu, India')}><Mark kind="pin"/>{t('Directions','வழிகாட்டி')}</a></article>)}</div>
 <a className="action" download href="/Wedding.ics">{t('Add to calendar','நாள்காட்டியில் சேர்க்க')}</a>
 <img className="closing-spray" src="/roses.png" width="120" height="40" alt=""/>
 </section>
 <div className="chapel-stop" aria-hidden="true"><img src="/garden-chapel.webp" alt=""/></div>
 <footer className="farewell">{t("We can’t wait to celebrate with you","உங்களுடன் இணைந்து கொண்டாட ஆவலுடன் காத்திருக்கிறோம்")}</footer>
 </div>
 </main>
}
import Landing from "./Landing"
import song from "./audio/perfect.mp3?url"
const songOffset=101

function App(){
 const music=useRef(null)
 const [l,lang]=useState(0),[stage,change]=useState(0),[sound,toggle]=useState(false)
 const reduce=useReducedMotion()
 useEffect(()=>{document.documentElement.lang=l?'ta':'en'},[l])
 useEffect(()=>{
  if(stage!==2)return
  if(!music.current)return
  const audio=music.current
  let live=true
  audio.ready.then(buffer=>{
   if(!live||!buffer)return
   const source=audio.context.createBufferSource()
   source.buffer=buffer
   source.connect(audio.gain)
   audio.source=source
   source.onended=()=>{audio.ended=true;toggle(false)}
   source.start(0,songOffset)
   toggle(audio.context.state==="running" && audio.gain.gain.value>0)
  })
  return ()=>{live=false}
 },[stage])
 useEffect(()=>()=>{music.current?.context.close()},[])
 function speaker(){
  const audio=music.current
  if(!audio)return
  if(audio.ended){
   const replay=audio.context.createBufferSource()
   replay.buffer=audio.source.buffer
   replay.connect(audio.gain)
   replay.onended=audio.source.onended
   audio.ended=false
   replay.start(0,songOffset)
  }
  audio.context.resume().then(()=>{
   audio.gain.gain.value=sound?0:1
   toggle(!sound)
  }).catch(()=>toggle(false))
 }
 function playAudio(){
  if(song){
   const context=new (window.AudioContext||window.webkitAudioContext)()
   const gain=context.createGain()
   gain.connect(context.destination)
   context.resume().catch(()=>{})
   const silent=context.createBufferSource()
   silent.buffer=context.createBuffer(1,1,context.sampleRate)
   silent.connect(gain)
   silent.start()
   const ready=fetch(song).then(r=>r.arrayBuffer()).then(data=>context.decodeAudioData(data)).catch(()=>null)
   music.current={context,gain,ready}
  }
 }
 function open(){
 if(stage)return
 playAudio()
 change(1)
 }
 function arrive(){change(2)}
 return <MotionConfig reducedMotion="user">
 {stage===2&&<nav>
 {song&&<button aria-label={l?'பின்னணி இசை':'Background audio'} aria-pressed={sound} onClick={speaker}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9h4l5-5v16l-5-5H3z"/><path d={sound?'M16 8q4 4 0 8 M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6'}/></svg></button>}
 <button className="lang" onClick={()=>lang(1-l)} aria-label="English / தமிழ்"><b aria-current={!l}>EN</b><i/><b aria-current={!!l}>தமிழ்</b></button></nav>}
 {stage!==2&&<Landing arrive={arrive} opening={stage} open={open} reduce={reduce}/>}
 {!!stage&&<Story l={l} active={stage===2}/>}
 </MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>)

function Mark({kind}){
 const paths={
  pin:"M16 30S6 19 6 12a10 10 0 0 1 20 0C26 19 16 30 16 30ZM20 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  church:"M16 1v7m-3-4h6M10 18v-5l6-5 6 5v5M2 22l14-10 14 10M5 20v10h22V20M13 30v-6a3 3 0 0 1 6 0v6M16 16v2",
  glasses:"M9 4l7 3-4 9a3.8 3.8 0 0 1-7-3ZM7 10h7M7 18l-4 9M.8 26l6 2.6M23 4l-7 3 4 9a3.8 3.8 0 0 0 7-3ZM25 10h-7M25 18l4 9M31.2 26l-6 2.6M16 1v2"
 }
 return <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={kind==='pin'?2:1.3} strokeLinecap="round" strokeLinejoin="round"><path d={paths[kind]}/></svg>
}
