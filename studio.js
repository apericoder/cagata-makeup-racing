
// Texture ripetibili: colore lineare e normale tangente RG + rugosità B + metallo A.
function surfaceMaps(stage){
  const n=256,base=new Uint8Array(n*n*4),pbr=new Uint8Array(base.length)
  const rand=randomSource(253+stage)
  const height=new Float32Array(n*n)
  const colors=[[174,28,44],[44,23,55],[198,62,47],[98,34,27]]
  const tau=Math.PI*2/n
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x*tau,v=y*tau
    const wrinkle=Math.sin(30*u+3*Math.sin(2*v+u)+.6*Math.cos(21*v))
    height[y*n+x]=.28*wrinkle+.19*Math.cos(49*u+Math.sin(7*v))+(rand()-.5)*(stage===2?1.5:.45)
  }
  const sample=(x,y)=>height[(y&255)*n+(x&255)]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=4*(y*n+x),v=sample(x,y),spark=rand()>.987
    for(let k=0;k<3;k++)base[i+k]=Math.min(255,colors[stage][k]*(.86+.22*v)+(spark?45:0))
    base[i+3]=255
    pbr[i]=128+48*(sample(x-1,y)-sample(x+1,y))
    pbr[i+1]=128+48*(sample(x,y-1)-sample(x,y+1))
    pbr[i+2]=[60,86,127,98][stage]+v*24
    pbr[i+3]=spark?204:stage===1?98:24
  }
  return [base,pbr]
}

function createStudio(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
  if(!gl)return null
  const shaders=studioShaders
  function program(vertex,fragment){
    const handle=gl.createProgram()
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src);gl.compileShader(shader)
      gl.attachShader(handle,shader);gl.deleteShader(shader)
    }
    gl.linkProgram(handle)
    if(!gl.getProgramParameter(handle,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(handle))
    const uniforms={}
    for(let i=0;i<gl.getProgramParameter(handle,gl.ACTIVE_UNIFORMS);i++){
      const name=gl.getActiveUniform(handle,i).name
      uniforms[name]=gl.getUniformLocation(handle,name)
    }
    return {handle,uniforms}
  }
  const objects=program(shaders.vertex,shaders.object)
  const shade=program(shaders.shadeVert,shaders.shadeFrag)
  const road=program(shaders.floorVert,shaders.floorFrag)
  const fullscreen=name=>program(shaders.screen,shaders[name])
  const scatter=fullscreen('scatter'),blur=fullscreen('blur'),grade=fullscreen('grade')
  function buffer(data,layout,first=0,instances=false){
    const vbo=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
    const stride=layout.reduce((a,b)=>a+b)*4
    let offset=0
    layout.forEach((size,i)=>{
      const loc=first+i
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride,offset)
      gl.vertexAttribDivisor(loc,instances?1:0)
      offset+=size*4
    })
    if(data)gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
    return vbo
  }
  const meshes=studioMeshes(),model=studioInstances(meshes)
  for(const geo of Object.values(meshes)){
    geo.vao=gl.createVertexArray()
    gl.bindVertexArray(geo.vao)
    buffer(geo.vertices,[3,3])
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(geo.indices),gl.STATIC_DRAW)
    geo.data=new Float32Array(18*100)
    geo.buffer=buffer(null,[3,3,3,3,3,3],2,true)
  }
  const ribbon=gl.createVertexArray()
  gl.bindVertexArray(ribbon)
  const pathBuffer=buffer(null,[3,4])
  gl.bindVertexArray(null)
  const tex=gl.TEXTURE_2D
  function texture(depth=false,tile=false){
    const id=gl.createTexture()
    gl.bindTexture(tex,id)
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,depth?gl.NEAREST:tile?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
    gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,depth?gl.NEAREST:gl.LINEAR)
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,axis,tile?gl.REPEAT:gl.CLAMP_TO_EDGE)
    return id
  }
  function upload(id,image){
    gl.bindTexture(tex,id)
    gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
    return id
  }
  const portraits=[faces.normal,faces.blink].map(image=>upload(texture(),image))
  const maps=[texture(false,true),texture(false,true)]
  const makeupMap=texture(),inkLayer=surface(420),paint=inkLayer.getContext('2d')
  paint.scale(420/240,420/240)
  const fb=gl.FRAMEBUFFER
  function target(factor,depth){
    return {factor,id:gl.createFramebuffer(),color:texture(),depth:depth?texture(true):null}
  }
  const mirror=target(.5,true),scene=target(1,true),glowA=target(.25),glowB=target(.25)
  let W=0,H=0,scale=1,lastPaint=-1,previous=null
  function resize(w,h){
    if(w===W&&h===H)return
    W=w;H=h
    for(const t of [mirror,scene,glowA,glowB]){
      t.w=Math.ceil(w*t.factor);t.h=Math.ceil(h*t.factor)
      gl.bindFramebuffer(fb,t.id)
      gl.bindTexture(tex,t.color)
      gl.texImage2D(tex,0,gl.RGBA8,t.w,t.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.framebufferTexture2D(fb,gl.COLOR_ATTACHMENT0,tex,t.color,0)
      if(t.depth){
        gl.bindTexture(tex,t.depth)
        gl.texImage2D(tex,0,gl.DEPTH_COMPONENT24,t.w,t.h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
        gl.framebufferTexture2D(fb,gl.DEPTH_ATTACHMENT,tex,t.depth,0)
      }
      if(gl.checkFramebufferStatus(fb)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer incompleto')
    }
  }
  function pass(t){
    gl.bindFramebuffer(fb,t?.id||null)
    gl.viewport(0,0,t?t.w:canvas.width,t?t.h:canvas.height)
    if(t?.depth)gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  }
  const camera=new Float32Array(4)
  function use(shader,textures={},flip=1){
    const {handle,uniforms:u}=shader
    gl.useProgram(handle)
    if(u.camera)gl.uniform4fv(u.camera,camera)
    if(u.flip)gl.uniform1f(u.flip,flip)
    if(u.resolution)gl.uniform2f(u.resolution,W,H)
    let i=0
    for(const [name,id] of Object.entries(textures)){
      gl.activeTexture(gl.TEXTURE0+i)
      gl.bindTexture(tex,id)
      gl.uniform1i(u[name],i++)
    }
    return u
  }
  function quad(){
    gl.bindVertexArray(null)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  function drawBatches(flip){
    use(objects,{},flip)
    for(const geo of Object.values(meshes)){
      if(geo===meshes.shade||!geo.count)continue
      gl.bindVertexArray(geo.vao)
      gl.drawElementsInstanced(gl.TRIANGLES,geo.indices.length,gl.UNSIGNED_SHORT,0,geo.count)
    }
  }
  function draw(r,frame,drift){
    if(gl.isContextLost())return false
    const {w,h,horizon,eye,span,depth,project}=frame
    const fresh=previous!==r
    if(fresh){
      previous=r;lastPaint=-1
      surfaceMaps(r.n).forEach((data,i)=>{
        gl.bindTexture(tex,maps[i])
        gl.texImage2D(tex,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
        gl.generateMipmap(tex)
      })
    }
    if(r.time-lastPaint>(scale<.7?.075:.04)||r.finish&&lastPaint!==r.time){
      paint.clearRect(0,0,240,240)
      makeup(paint,r.driver,true)
      upload(makeupMap,inkLayer);lastPaint=r.time
    }
    const native=Math.min(1,1050/h,780/w)
    if(canvas.width!==Math.round(w*native))canvas.width=Math.round(w*native)
    if(canvas.height!==Math.round(h*native))canvas.height=Math.round(h*native)
    const ratio=native*scale
    resize(Math.max(2,Math.round(w*ratio)),Math.max(2,Math.round(h*ratio)))
    const focal=span*.8
    camera.set([2*focal/w,2*focal/h,eye*8/focal,1-2*horizon/h])
    for(const geo of Object.values(meshes))geo.count=0
    const data=populateStudio(r,frame,model,drift,scale<.7)
    for(const geo of Object.values(meshes)){
      if(!geo.count)continue
      gl.bindBuffer(gl.ARRAY_BUFFER,geo.buffer)
      gl.bufferData(gl.ARRAY_BUFFER,geo.data.subarray(0,geo.count*18),gl.DYNAMIC_DRAW)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,pathBuffer)
    gl.bufferData(gl.ARRAY_BUFFER,data.strip,gl.DYNAMIC_DRAW)

    // Camera virtuale sotto il piano, poi scena con texture speculare.
    gl.enable(gl.DEPTH_TEST)
    pass(mirror);drawBatches(-1)
    pass(scene)
    const u=use(road,{planar:mirror.color,paintMap:maps[0],detailMap:maps[1]})
    gl.uniform3fv(u.car,data.car);gl.uniform3fv(u.cpu,data.cpu)
    gl.uniform3fv(u.paintColor,model.linear(r.tint))
    gl.uniform1f(u.finishLine,data.finish)
    gl.bindVertexArray(ribbon)
    gl.drawArrays(gl.TRIANGLE_STRIP,0,data.strip.length/7)
    // Ombre di contatto degli oggetti a bordo pista.
    if(meshes.shade.count){
      use(shade)
      gl.enable(gl.BLEND)
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
      gl.depthMask(false)
      gl.bindVertexArray(meshes.shade.vao)
      gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0,meshes.shade.count)
      gl.depthMask(true)
      gl.disable(gl.BLEND)
    }
    drawBatches(1)
    gl.disable(gl.DEPTH_TEST)
    pass(glowA);use(scatter,{scene:scene.color,depth:scene.depth});quad()
    for(const horizontal of [true,false]){
      pass(horizontal?glowB:glowA)
      const u=use(blur,{source:horizontal?glowA.color:glowB.color})
      gl.uniform2f(u.stepUV,horizontal?1.25/glowA.w:0,horizontal?0:1.25/glowA.h)
      quad()
    }
    pass(null)
    const bg=use(grade,{scene:scene.color,bloom:glowA.color,face:portraits[+!!r.blink],makeup:makeupMap})
    const {x,y,size}=faceCrop(w,h,r,horizon)
    gl.uniform4f(bg.crop,x/w,y/h,size/w,size/h)
    quad()
    return true
  }
  return {draw,reduce(){scale=Math.max(.64,scale*.8)}}
}

// Simboli e cartelli restano leggibili alla risoluzione dei controlli.
function studioLabels(g,r,{w,h,span,depth,project}){
  const {box:b,path:p,star}=kit(g.canvas)
  const unit=w/390,px=span/10
  function marker(s,side,lift,draw){
    const q=project(s,side)
    if(q.k<.15||q.k>1.34)return
    g.save()
    g.translate(q.x,q.y-px*lift*q.k)
    g.scale(unit*q.k,unit*q.k)
    draw()
    g.restore()
  }
  for(const a of r.objects){
    if(a.used||a.s<r.s-depth*.19)continue
    if(a.type==='bonus')marker(a.s,a.side,1.04+.11*Math.sin(r.time*4),()=>{
      g.scale(10,10);drawObject(g,{...a,x:0,y:0})
    })
    if(['ramp','bridge'].includes(a.type))marker(a.s,a.side,.75,()=>{
      for(let y of [0,10])p('M-16 '+y+'l16 -9 16 9',null,ink,5)
    })
  }
  const spacing=depth*.86
  for(let i=0;i*spacing<r.tr.length;i++){
    const s=i*spacing
    if(s<r.s||s>r.s+depth*4)continue
    const turn=angleDiff(r.tr.pose(s+4).rot,r.tr.pose(s-3).rot)
    if(Math.abs(turn)>.3)marker(s,-Math.sign(turn)*r.tr.width*.59,1.42,()=>{
      rounded(g,-24,-18,48,36,5,ink);g.scale(Math.sign(turn),1)
      for(let x of [-14,3])p(`M${x} -12l10 12 -10 12`,null,'#ffec77',6)
    })
  }
  marker(r.tr.length,0,5.42,()=>{
    g.fillStyle='white';g.font='italic 900 23px sans-serif';g.textAlign='center'
    g.fillText('ARRIVO',0,8)
    for(let d of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)b(d*(88-i*7),-14+j*7,7,7,'white')
  })
  if(r.rival&&!r.cpuTime)marker(r.ai,r.aiSide,3.55,()=>{
    rounded(g,-28,-14,56,24,8,'#251637e8')
    g.font='900 16px sans-serif';g.fillStyle='#ccff52';g.textAlign='center'
    g.fillText('CPU',0,4)
    p('M-6 13L6 13L0 20Z','#baff39')
  })
  for(const a of r.particles){
    const q=project(a.s,a.side+a.vx*(.46-a.life))
    star(q.x,q.y-8*unit,a.life*14*unit,a.color)
  }
  if(r.power===0)b(0,0,w,h,'#73deff24')
  if(r.flash>0)b(0,0,w,h,'#ffffee28')
}
