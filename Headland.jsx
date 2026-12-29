import {palms} from './Palms'
import {ocean,surf} from './Ocean'
import React,{useLayoutEffect,useRef} from 'react'
import {terrain,meadowFallback} from './terrain'

export const driveMs=2300
const views=[
 {w:853,h:1844,horizon:1114,moon:93,anchor:.65,src:'/straight.webp',base:1126,
 church:'M388 1127V1090L386 1087L414 1071V1046L419 1040L425 1035L430 1037L436 1044V1071L461 1087L458 1090V1127Z M425 1038V1025H427V1038Z M422 1029H430V1031H422Z',
 boat:'M560 1121L570 1122V1111H572V1122L595 1119L591 1129L580 1132L562 1130Z',
 shore:[[0,1195],[24,1186],[74,1220],[128,1199],[161,1207],[216,1184],[264,1175],[218,1171],[275,1153],[346,1130],[385,1125],[481,1124],[516,1136],[610,1165],[698,1181],[732,1197],[661,1196],[736,1211],[810,1181],[853,1192]]},
 {w:1672,h:941,horizon:591,moon:170,anchor:1,src:'/straight-wide.webp',base:613,
 church:'M760 615V544L756 541L811 508V454L820 445L830 437V427H823V424H830V412H834V424H841V427H834V437L845 443L854 454V508L901 535L896 541V613Z',
 boat:'M1098 603L1117 606V581H1120V606L1164 598L1159 615L1143 620L1104 617Z',
 shore:[[0,743],[73,734],[160,784],[274,755],[328,768],[408,735],[514,720],[416,701],[511,674],[555,662],[668,626],[699,609],[903,607],[980,613],[997,636],[1067,651],[1143,686],[1260,699],[1400,749],[1305,751],[1448,774],[1589,716],[1672,734]]}
]
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
function seeded(){
 let n=9178
 return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
}
function glow(c,x,y,r,colors){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 colors.forEach(([at,color])=>g.addColorStop(at,color))
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function sky(c,{w,horizon:H,moon:x}){
 const rand=seeded(),g=c.createLinearGradient(0,0,0,H)
 ;['#030f38','#06194f','#092977','#15429c','#486fbb'].forEach((v,i)=>g.addColorStop(i/4,v))
 c.fillStyle=g;c.fillRect(0,0,w,H)
 // Layer smooth, wind-sheared noise at several spatial scales.
 const noise=canvas(512,512),n=noise.getContext('2d'),pixels=n.createImageData(512,512)
 for(let i=0;i<pixels.data.length;i+=4){
  pixels.data[i]=166;pixels.data[i+1]=194;pixels.data[i+2]=244
  pixels.data[i+3]=rand()**7*255
 }
 n.putImageData(pixels,0,0)
 const haze=c.createLinearGradient(0,0,0,H)
 haze.addColorStop(0,'#0001');haze.addColorStop(.5,'#0007');haze.addColorStop(1,'#000e')
 const cloud=canvas(w,H),p=cloud.getContext('2d')
 p.save()
 p.transform(1,-.28,0,1,0,0)
 for(let j=0;j<6;j++){
  p.globalAlpha=.32/(1+j*.6)
  p.drawImage(noise,0,0,10*2**j,15*2**j,0,0,w,H+w*.28)
 }
 p.restore();p.globalCompositeOperation='destination-in';p.fillStyle=haze;p.fillRect(0,0,w,H)
 // The cloud layer moves independently of the stars and moon.
 for(let i=0;i<w*H/2700;i++){
  const y=rand()*H,r=.28+rand()**4*1.45
  c.globalAlpha=(.2+.75*rand())*(1-y/H)**.6
  c.fillStyle='#fff9df';c.beginPath();c.arc(rand()*w,y,r,0,Math.PI*2);c.fill()
 }
 c.globalAlpha=1
 const y=H-42
 glow(c,x,y,109,[[0,'#ffdfb090'],[.27,'#ffc68c37'],[1,'#ffb87800']])
 glow(c,x,y,13,[[0,'#fffce3'],[.72,'#ffe6b5'],[.83,'#fff7de'],[1,'#ffddaa00']])
 return cloud
}
function cut(image,v,path,top,height){
 const el=canvas(v.w,height),c=el.getContext('2d')
 c.translate(0,-top);c.clip(path);c.drawImage(image,0,0)
 return el
}
export default function Headland({opening,reduce}){
 const host=useRef(null),start=useRef(null)
 useLayoutEffect(()=>{if(opening===1)start.current=performance.now()},[opening])
 useLayoutEffect(()=>{
  const box=host.current
  const title=box.closest('.frame').querySelector('.sky')
  const portrait=new Image()
  portrait.src='/welcome.webp'
  portrait.alt=''
  let current,release,revision=0
  function resize(){
   const w=box.clientWidth,h=box.clientHeight
   if(!w||!h)return
   const v=views[Number(w/h>=.75)]
   const fit=world=>{
    const s=Math.max(w/v.w,h/v.h)
    const offset=(h-s*v.h)*v.anchor
    const cross=offset+s*(v.w===853?1025:412)
    const label=title.getBoundingClientRect().bottom-box.getBoundingClientRect().top+7
    const size=Math.min(.30*h,.625*w,Math.max(.125*h,(cross-label)/.65))
    const top=Math.max(label,Math.min(.5*h-size/2,cross-.68*size))
    const light=world.querySelector(".welcome")
    light.style.width=1.5*size/s+"px"
    light.style.top=(top-offset)/s+"px"
    light.style.setProperty("--dissolve",Math.min(100,100*(offset+s*v.horizon-top-6)/size)+"%")
    world.style.transform='translate('+((w-s*v.w)/2)+'px,'+((h-s*v.h)*v.anchor)+'px) scale('+s+')'
   }
   if(current===v){if(box.firstChild)fit(box.firstChild);return}
   current=v
   const version=++revision,img=new Image()
   img.onload=()=>{
    if(version!==revision)return
    release?.()
    const world=document.createElement('div')
    world.className='world';world.style.width=v.w+'px'
    const add=(el,y)=>{el.style.top=y+'px';world.append(el);return el}
    const H=v.horizon
    const cloud=sky(add(canvas(v.w,H+1),0).getContext('2d'),v)
    const layer=add(cloud,0)
    if(!reduce)layer.className="drift"
    const welcome=document.createElement('div')
    welcome.className='welcome'+(reduce?' still':'')
    const figure=document.createElement('div')
    figure.className='benediction'
    figure.append(portrait)
    welcome.append(figure)
    world.append(welcome)
    const reveal=()=>welcome.classList.add('ready')
    if(portrait.complete)reveal()
    else portrait.onload=reveal
    const boat=cut(img,v,new Path2D(v.boat),H-24,24)
    const water=add(canvas(v.w,v.w===853?145:292),H)
    const drawSea=ocean(water.getContext('2d'),v,img)
    add(boat,H-24)
    const land=new Path2D(),rand=seeded()
    v.shore.forEach(([x,y],i)=>{
     if(!i){land.moveTo(x,y);return}
     const [a,b]=v.shore[i-1],n=Math.ceil(Math.hypot(x-a,y-b)/2)
     for(let j=1;j<=n;j++)land.lineTo(a+(x-a)*j/n,b+(y-b)*j/n+rand()*3-1.5)
    })
    land.lineTo(v.w,v.h);land.lineTo(0,v.h);land.closePath()
    const top=v.base-10
    const ground=cut(img,v,land,top,v.h-top)
    const mesh=terrain(ground,v)
    const meadow=mesh||reduce?null:meadowFallback(ground,v)
    const bank=add(mesh?.canvas||meadow?.canvas||ground,top)
    bank.style.transformOrigin="50% 10px"
    const wash=add(canvas(v.w,water.height+80),H)
    const foam=surf(wash.getContext("2d"),v)
    const drawPalms=palms(add(canvas(v.w,200),v.base-180).getContext('2d'),v)
    const church=add(cut(img,v,new Path2D(v.church),H-200,250),H-200)
    church.style.transformOrigin='50% '+(v.base-H+200)+'px'
    let id,last=-100,grassTime=-100,waterTime=-100,previous=-1
    function tick(now){
     if(!reduce)id=requestAnimationFrame(tick)
     if(now-last<40&&(start.current===null||previous===1))return
     last=now
     const p=reduce||start.current===null?0:Math.min(1,Math.max(0,(now-start.current)/driveMs))
     if(previous!==p){
      const advance=p*p*(3-2*p)

      welcome.style.setProperty('--travel',advance)
      bank.style.transform="scale("+(1+(mesh ? .12 : .28)*advance)+")"
      church.style.transform="scale("+(1+.16*advance)+")"
      previous=p
     }
     if(now-waterTime>=40){
      waterTime=now
      const time=reduce?0:now/1000
      const travel=p*p*(3-2*p)
      if(now-grassTime>=65||travel>0){
       grassTime=now
       mesh?.draw(travel,time,!reduce)
       meadow?.draw(time)
      }
      drawPalms(time,travel)
      drawSea(time)

      foam(time,travel,mesh)
     }
    }
    tick(performance.now());box.replaceChildren(world);fit(world)
    release=()=>{cancelAnimationFrame(id);mesh?.dispose()}
   }
   img.src=v.src
  }
  const observer=new ResizeObserver(resize)
  observer.observe(box);observer.observe(title);resize()
  return ()=>{revision++;observer.disconnect();release?.();box.replaceChildren()}
 },[reduce])
 return <div className="coastal-view" ref={host}/>
}
