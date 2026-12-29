import React,{useLayoutEffect,useRef,useState} from 'react'

// The terrain, fronds and surf share the same camera. Displace each mesh
// independently, pinning the bases of the trees and the dark shoreline rocks.
// Measured left and right kerbs at 5% intervals in shore.webp.
const kerbs=[[411,432],[406,436],[401,440],[395,443],[388,448],[381,453],[374,458],[366,462],[359,469],[350,475],[342,481],[336,488],[324,496],[315,504],[305,513],[294,522],[284,531],[275,541],[267,551],[262,561],[254,570]]
// The top of the portrait plate is cropped. Widen only the lower half.
function extraWidth(t){return 22*Math.max(0,2*t-1)}
function coastalRoad(image){
 const plate=document.createElement('canvas')
 plate.width=841
 plate.height=1870
 const ctx=plate.getContext('2d')
 for(let y=0;y<plate.height;y++){
  const t=y*20/plate.height,i=Math.floor(t)
  const [l,r]=kerbs[i].map((x,k)=>x+(kerbs[i+1][k]-x)*(t-i))
  const trim=Math.min(12,(r-l)*.15)
  const expand=extraWidth(y/plate.height)/2
  const left=265-expand,right=551+expand
  ctx.drawImage(image,0,y,l-7,1,0,y,left,1)
  ctx.drawImage(image,r+7,y,834-r,1,right,y,841-right,1)
  ctx.drawImage(image,l+trim,y,r-l-2*trim,1,left-.5,y,right-left+1,1)
  for(const x of [left,right-4]){
   ctx.fillStyle='rgba(90,63,36,.32)'
   ctx.fillRect(x,y,4,1)
   ctx.fillStyle='rgba(255,238,192,.46)'
   ctx.fillRect(x+1,y,2,1)
  }
 }
 return plate
}
function landscape(canvas,img,wide){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false})
 if(!gl)return null // The still photograph remains visible without WebGL.
 const program=gl.createProgram()
 function shader(type,src){
  const part=gl.createShader(type)
  gl.shaderSource(part,src);gl.compileShader(part)
  if(!gl.getShaderParameter(part,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(part))
  gl.attachShader(program,part);gl.deleteShader(part)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec2 point;
 uniform float time,wide,layer;
 uniform vec2 look;
 varying vec2 tex;

 void main(){

  tex=wide<.5?point:vec2(.495+(point.x-.5)*.65/(1.+.077*point.y),point.y);
  gl_Position=vec4(point.x*2.-1.,1.-point.y*2.,0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform sampler2D photo;
 uniform float time,wide,layer;
 uniform vec2 look;
 varying vec2 tex;
 float frond(vec2 p,vec2 center,float radius){
   vec2 d=(p-center)/radius;
   float r=length(d);
   float angle=atan(d.y,d.x+.00001);
   // Lock the crown and the narrow, down-left trunk corridor.
   float twig=smoothstep(.14,.65,r)*(1.-smoothstep(.74,1.,r));
   float trunk=smoothstep(.04,.14,abs(d.x+d.y*.29));
   float phase=center.y*.03+angle*3.;
   return twig*mix(1.,trunk,smoothstep(.0,.16,d.y))*
    (sin(time*1.6+phase+r*2.)+.4*sin(time*2.3+angle*7.));
 }
 float liquid(vec3 c){
   float blue=smoothstep(.025,.17,min(c.b,c.g)-c.r);
   float white=smoothstep(.63,.92,min(c.b,min(c.g,c.r)));
   return max(blue,white);
 }
 void main(){
  vec2 size=wide<.5?vec2(841.,1870.):vec2(1672.,941.);
  vec2 p=tex*size;
  vec3 c=texture2D(photo,tex).rgb;
  if(wide<.5 && tex.x<.314){
   float f=frond(p,vec2(98.,953.),155.)+frond(p,vec2(118.,1311.),154.)+frond(p,vec2(58.,1650.),158.);
   c=texture2D(photo,tex+vec2(3.,1.4)*f*(1.-smoothstep(.28,.314,tex.x))/size).rgb;
  }else if(wide>.5 && tex.x<.43){
   float f=0.;
   {
    f=frond(p,vec2(535.,114.),128.)+frond(p,vec2(579.,435.),111.)+
      frond(p,vec2(581.,757.),112.)+frond(p,vec2(347.,397.),146.)+
      frond(p,vec2(388.,720.),124.)+frond(p,vec2(71.,324.),137.)+
      frond(p,vec2(38.,895.),155.)+frond(p,vec2(173.,134.),97.);
   }
   c=texture2D(photo,tex+vec2(2.6,1.05)*f/size).rgb;
  }else if(tex.x>.49){
   float sea=wide>.5?smoothstep(.603,.642,tex.x):smoothstep(.657,.69,tex.x);
   float wave=sin(time*1.7+tex.y*23.+sin(tex.y*48.)+tex.x*8.);
   float ripple=sin(p.x*.073+p.y*.047+time*2.4+sin(p.y*.08));
   vec2 delta=(vec2(5.*wave+1.6*ripple,1.8*sin(time*1.6+tex.x*34.+tex.y*16.))-look*2.)/size;
   vec3 next=texture2D(photo,tex+delta).rgb;
   // Both endpoints must be water or foam. Land is never advected.
   c=mix(c,next*(1.+.034*ripple+.02*wave),sea*liquid(c)*liquid(next));
  }
  gl_FragColor=vec4(c,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const buffer=gl.createBuffer(),data=[],ranges=[]
 // Adjacent strips meet where displacement is zero.
 for(const [a,b,n] of [[.40,.59,8],[0,.40,52],[.59,1,76]]){
  const first=data.length/2
  for(let j=0;j<112;j++){
   const y=j/112,z=(j+1)/112
   for(let i=0;i<=n;i++){
    const x=a+(b-a)*i/n
    if(i===0)data.push(x,y)
    data.push(x,y,x,z)
    if(i===n)data.push(x,z)
   }
  }
  ranges.push([first,data.length/2-first])
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
 const point=gl.getAttribLocation(program,'point')
 gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0)
 const texture=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,texture)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 const uniform=name=>gl.getUniformLocation(program,name)
 const time=uniform('time'),look=uniform('look'),layer=uniform('layer')
 gl.uniform1f(uniform('wide'),Number(wide))
 return {draw(t,x,y){
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.uniform1f(time,t);gl.uniform2f(look,x,y)
  ranges.forEach(([first,count],i)=>{
   gl.uniform1f(layer,i);gl.drawArrays(gl.TRIANGLE_STRIP,first,count)
  })
 },dispose(){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program)}}
}

function Veil({moving,reduce}){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  if(reduce)return
  const cloth=ref.current,body=cloth.previousElementSibling
  const ctx=cloth.getContext('2d')
  let id,last=-100
  function paint(now){
   id=requestAnimationFrame(paint)
   if(now-last<40||!body.naturalWidth)return
   last=now
   ctx.clearRect(0,0,552,794)
   ctx.drawImage(body,0,0,512,794,20,0,512,794)
   for(let y=0;y<182;y+=2){
    const z=1-y/182
    const edge=Math.floor(152+100*(1-z))
    const shift=(moving?12:6)*z*z*Math.sin(now*(moving?.009:.004)+z*6)
    ctx.clearRect(0,y,20+edge,2)
    ctx.drawImage(body,0,y,edge,2,20+shift,y,edge,2)
   }
   body.style.visibility='hidden'
  }
  id=requestAnimationFrame(paint)
  return ()=>{cancelAnimationFrame(id);body.style.visibility=''}
 },[reduce,moving])
 return <div className="motor" aria-hidden="true"><img src="/front.png" alt="" fetchPriority="high"/><canvas ref={ref} width="552" height="794"/></div>
}

export default function Island({opening,reduce}){
 const ref=useRef(null)
 const [permission,ask]=useState(()=>navigator.maxTouchPoints>0 && typeof window.DeviceOrientationEvent?.requestPermission==='function')
 const [tilt,enable]=useState(!permission)
 const [wide,change]=useState(()=>matchMedia('(min-aspect-ratio: 1/1)').matches)
 useLayoutEffect(()=>{
  const query=matchMedia('(min-aspect-ratio: 1/1)')
  const resize=()=>change(query.matches)
  query.addEventListener('change',resize)
  return ()=>query.removeEventListener('change',resize)
 },[])
 useLayoutEffect(()=>{
  const scene=ref.current,canvas=scene.querySelector('canvas'),image=scene.querySelector('img')
  let active=true,id,last=-100,surface,x=0,y=0,tx=0,ty=0,neutral
  const limit=n=>Math.max(-1,Math.min(1,n))
  function move(e){tx=limit(2*e.clientX/innerWidth-1);ty=limit(2*e.clientY/innerHeight-1)}
  function reset(){tx=ty=0}
  function orient(e){
   if(e.beta==null||e.gamma==null)return
   neutral??=[e.gamma,e.beta]
   tx=limit((e.gamma-neutral[0])/20);ty=limit((e.beta-neutral[1])/20)
  }
  function resize(){
   const ratio=Math.min(2,devicePixelRatio,1550/scene.clientWidth,2000/scene.clientHeight)
   canvas.width=Math.round(scene.clientWidth*ratio);canvas.height=Math.round(scene.clientHeight*ratio)
   surface?.draw(0,0,0)
  }
  const observer=new ResizeObserver(resize)
  observer.observe(scene)
  function frame(now){
   id=requestAnimationFrame(frame)
   if(now-last<32)return
   last=now
   x+=(tx-x)*.11;y+=(ty-y)*.11
   scene.style.setProperty('--dx',x+'px');scene.style.setProperty('--dy',y+'px')
   if(!surface?.still)surface?.draw(now/1000,x,y)
  }
  image.decode().then(()=>{
   if(!active)return
   const plate=wide?image:coastalRoad(image)
   surface=landscape(canvas,plate,wide)
   if(!surface&&!wide){
    const ctx=canvas.getContext('2d')
    if(ctx)surface={still:true,draw:()=>ctx.drawImage(plate,0,0,canvas.width,canvas.height),dispose(){}}
   }
   if(surface){resize();canvas.style.opacity=1}
  }).catch(()=>{})
  if(!reduce){
   id=requestAnimationFrame(frame)
   window.addEventListener('pointermove',move,{passive:true})
   window.addEventListener('pointerup',reset)
   if(tilt)window.addEventListener('deviceorientation',orient)
  }
  return ()=>{
   active=false;cancelAnimationFrame(id);observer.disconnect();surface?.dispose()
   window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',reset)
   window.removeEventListener('deviceorientation',orient)
  }
 },[wide,tilt,reduce])
 async function allow(){
  try{enable(await DeviceOrientationEvent.requestPermission()==='granted')}catch{enable(false)}
  ask(false)
 }
 return <>
  <div ref={ref} className="island" aria-hidden="true">
   <img className="landPhoto" src={wide?"/island-wide.webp":"/shore.webp"} fetchPriority="high" alt=""/>
   <canvas key={String(wide)} className="tideline"/>
   <Paving wide={wide}/>
   <Veil moving={opening===1} reduce={reduce}/>
  </div>
  {permission&&!reduce&&!opening&&<button className="tilt" onClick={allow} aria-label="Enable phone tilt" title="Enable phone tilt">
   <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="7" y="4" width="10" height="16" rx="2" transform="rotate(22 12 12)"/><path d="M3 13a9 9 0 0 1 5-9M21 11a9 9 0 0 1-5 9"/></svg>
  </button>}
 </>
}

// Project the original headland's paving onto the coastal road once per layout.
function Paving({wide}){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  const canvas=ref.current,ctx=canvas.getContext('2d')
  const stone=new Image()
  stone.onload=()=>{
   const {width:w,height:h}=canvas
   for(let y=0;y<h;y++){
    const t=y/h
    const center=wide?.5:408/841
    const span=wide?.18*(1+.077*t):(286+extraWidth(t))/841
    const v=t
    const row=75+v*643
    const sw=16+.79*row
    ctx.drawImage(stone,426-sw/2,row,sw,1,w*(center-span/2),y,w*span,1)
   }
   // Keep mortar and stone relief, discarding the backup scene's baked lighting.
   // A local luminance average prevents the old bright centre from glowing.
   const frame=ctx.getImageData(0,0,w,h), pixels=frame.data
   const lum=new Float32Array(w),prefix=new Float32Array(w+1)
   for(let y=0;y<h;y++){
    const t=y/h
    const mid=w*(wide?.5:408/841)
    const radius=w*(wide?.18*(1+.077*t):(286+extraWidth(t))/841)/2
    const lo=Math.ceil(mid-radius)+1, hi=Math.floor(mid+radius)-1
    const reach=Math.max(4,Math.round(radius*.18))
    prefix[lo]=0
    for(let x=lo;x<=hi;x++){
     const i=(y*w+x)*4
     lum[x]=pixels[i]*.299+pixels[i+1]*.587+pixels[i+2]*.114
     prefix[x+1]=prefix[x]+lum[x]
    }
    for(let x=Math.max(0,lo-3);x<=hi+3;x++){
     const i=(y*w+x)*4
     if(x<lo||x>hi){pixels[i+3]=0;continue}
     const a=Math.max(lo,x-reach),b=Math.min(hi+1,x+reach+1)
     const mean=(prefix[b]-prefix[a])/(b-a)
     const grain=mean-lum[x]
     const edge=Math.min(x-lo,hi-x)
     const irregular=Math.sin(y*.19+x*.07)+.65*Math.sin(y*.62)
     const fade=Math.min(1,Math.max(0,(edge+irregular)/(radius*.17+2)))
     const shade=Math.max(0,Math.min(124,12+grain*1.42+10*(1-fade)))
     pixels[i]=255-shade*.93
     pixels[i+1]=255-shade
     pixels[i+2]=255-shade*1.08
     pixels[i+3]=245*fade*fade*(3-2*fade)
    }
   }
   ctx.putImageData(frame,0,0)
  }
  stone.src='/stone.webp'
  return ()=>{stone.onload=null}
 },[wide])
 return <canvas className="paving" ref={ref} width={wide?1672:841} height={wide?941:1870}/>
}
