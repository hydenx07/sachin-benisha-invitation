export function bankHeight(v,x,z){
  const edge=Math.abs(x)-(v.w===853 ? .45 : .71)
  const bank=Math.min(1,Math.max(0,edge*2.5))
  const coast=Math.min(1,Math.max(0,(z-1)/7))
  const taper=Math.min(1,Math.max(0,(z-.76)*5))
  return 1.65*taper*bank*(.034+.023*Math.sin(4*x+z)*Math.cos(3.2*z)+.008*Math.sin(13*x+9*z)+.004*Math.sin(24*x-11*z)-.012*coast)
 }

// Back-project the original road onto a level plane. Give the banks real
// elevation and use the same camera for texture projection and the car.
export function terrain(texture,v){
 const canvas=document.createElement('canvas')
 const w=canvas.width=texture.width,h=canvas.height=texture.height
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const program=gl.createProgram()
 function compile(type,src){
  const shader=gl.createShader(type)
  gl.shaderSource(shader,src);gl.compileShader(shader)
  gl.attachShader(program,shader);gl.deleteShader(shader)
 }
 compile(gl.VERTEX_SHADER,`
  attribute vec3 xyz;
  attribute vec2 uv;
  attribute float light;
  uniform vec3 lens;
  uniform float advance;
  uniform vec4 breeze;
  varying vec2 tex;
  varying float shade;
  void main(){
   float depth=xyz.z-advance;
   gl_Position=vec4(xyz.x*lens.x,depth*lens.y-(1.0-xyz.y)*lens.z,depth-.02,depth);
   // Protect the path and the rocks. Tall foreground stems move most.
   float meadow=smoothstep(.095,.23,uv.y)*(1.-smoothstep(.88,.99,uv.y));
   float border=.016+breeze.w*uv.y;
   float flex=meadow*smoothstep(border,border+.04,abs(uv.x-.5))*breeze.y;
   float px=uv.x*breeze.z;
   float gust=sin(breeze.x*1.32-px*.013)+.45*sin(breeze.x*2.17-px*.018);
   float stems=sin(uv.y*84.+px*.034+breeze.x*1.4);
   tex=uv-vec2((gust*3.4+stems*1.55)/breeze.z,stems*.0012)*flex;
   shade=light*(1.+.04*gust*flex);
  }`)
 compile(gl.FRAGMENT_SHADER,`
  precision mediump float;
  uniform sampler2D painting;
  varying vec2 tex;
  varying float shade;
  void main(){
   vec4 c=texture2D(painting,tex);
   gl_FragColor=vec4(c.rgb*shade*c.a,c.a);
  }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const nx=200,ny=168,f=h*.8,vanish=v.w===853?24:10
 const vertices=[],indices=[]
 const elevation=(x,z)=>bankHeight(v,x,z)
 for(let j=0;j<=ny;j++){
  const t=j/ny
  const z=f/(t*h+vanish)
  for(let i=0;i<=nx;i++){
   const u=i/nx,x=(u-.5)*w*z/f
   const height=elevation(x,z)
   const slope=(elevation(x+.02,z)-height)*50
   const facing=(elevation(x,z+.02)-height)*50
   const brightness=1+Math.max(-.30,Math.min(.24,.73*slope-.46*facing))
   vertices.push(x,height,z,u,t,brightness)
   if(i<nx&&j<ny){
    const a=j*(nx+1)+i,b=a+nx+1
    indices.push(a,b,a+1,b,b+1,a+1)
   }
  }
 }
 const vb=gl.createBuffer(),ib=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,vb)
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib)
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
 for(const [name,n,offset] of [['xyz',3,0],['uv',2,12],['light',1,20]]){
  const a=gl.getAttribLocation(program,name)
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,24,offset)
 }
 gl.uniform3f(gl.getUniformLocation(program,'lens'),2*f/w,1+2*vanish/h,2*f/h)
 const tex=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
 const breeze=gl.getUniformLocation(program,'breeze')
 const advance=gl.getUniformLocation(program,'advance')
 gl.enable(gl.DEPTH_TEST)
 return {canvas,draw(progress,time,animate){
  gl.uniform4f(breeze,time,animate?1:0,w,w===853?.28:.15)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform1f(advance,.29*progress)
  gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 },dispose(){
  gl.deleteTexture(tex);gl.deleteBuffer(vb);gl.deleteBuffer(ib);gl.deleteProgram(program)
 }}
}

// Narrow bands of foliage for browsers without a working WebGL context.
export function meadowFallback(ground,v){
 const {width:w,height:h}=ground
 const layer=document.createElement('canvas')
 layer.width=w;layer.height=h
 const c=layer.getContext('2d')
 return {canvas:layer,draw(t){
  c.drawImage(ground,0,0)
  for(let y=Math.floor(h*.15);y<h;y+=3){
   const depth=y/h
   const span=Math.floor(w*(.45-depth*(v.w===853?.28:.15)))
   const strength=Math.min(1,(depth-.15)*8,(1-depth)*16)
   for(const x of [0,w-span]){
    const gust=Math.sin(1.32*t-x*.013+depth*15)+.45*Math.sin(2.17*t-depth*32)
    const shift=gust*strength*2.8
    c.drawImage(ground,x,y,span,3,x+shift,y,span,3)
   }
  }
 }}
}
