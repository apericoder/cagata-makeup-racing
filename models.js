// Geometrie in coordinate locali [-1,1]. I profili di rivoluzione
// condividono i vertici tra gli spicchi; ogni riga è [altezza,raggio].
function studioMeshes(){
  function turn(profile,segments=16,slant=0){
    const vertices=[],indices=[]
    for(let i=0;i<profile.length;i++){
      const [y,r]=profile[i],a=profile[Math.max(0,i-1)],b=profile[Math.min(profile.length-1,i+1)]
      const up=a[1]-b[1],out=b[0]-a[0]
      for(let j=0;j<segments;j++){
        const t=j*Math.PI*2/segments,x=Math.cos(t),z=Math.sin(t)
        const tilt=slant*(y>0?1:0)
        vertices.push(x*r,y+x*r*tilt,z*r,x*out-up*tilt,up,z*out)
        if(i){
          const k=(i-1)*segments+j,l=(i-1)*segments+(j+1)%segments
          indices.push(k,l,k+segments,l,l+segments,k+segments)
        }
      }
    }
    return {vertices,indices}
  }
  const box={vertices:[],indices:[]}
  for(let d=0;d<3;d++)for(let sign of [-1,1]){
    let start=box.vertices.length/6
    for(let i=0;i<4;i++){
      const v=[0,0,0],n=[0,0,0]
      v[d]=n[d]=sign;v[(d+1)%3]=i&1?1:-1;v[(d+2)%3]=i&2?1:-1
      box.vertices.push(...v,...n)
    }
    for(let k of [0,1,2,2,1,3])box.indices.push(start+k)
  }
  const cylinder=[[-1,0],[-1,.94],[-.96,1],[.96,1],[1,.94],[1,0]]
  const sphere=Array.from({length:10},(_,i)=>[-Math.cos(i*Math.PI/9),Math.sin(i*Math.PI/9)])
  const shade={vertices:[-1,0,-1,0,1,0, 1,0,-1,0,1,0, -1,0,1,0,1,0, 1,0,1,0,1,0],indices:[0,1,2,2,1,3]}
  return {shade,box,tube:turn(cylinder),ball:turn(sphere),dot:turn(sphere.filter((_,i)=>i%2===0||i===9),8),
    lipstick:turn([[-1,0],[-1,.96],[-.95,1],[.83,1],[.98,.93],[1,0]],28,.25),
    brush:turn([[-1,0],[-1,.54],[.48,1],[.72,.87],[1,0]],20),
    tire:turn([[-1,0],[-1,.8],[-.94,.97],[-.73,1],[.73,1],[.94,.97],[1,.8],[1,0]],24)}
}

// Semilarghezze e semiassi. Le trasformazioni sono raggruppate per mesh
// e caricate con un solo buffer per gruppo in ogni fotogramma.
function studioInstances(meshes){
  const colors=new Map()
  function linear(hex){
    if(!colors.has(hex))colors.set(hex,[1,3,5].map(i=>(parseInt(hex.slice(i,i+2),16)/255)**2.2))
    return colors.get(hex)
  }
  function put(shape,x,y,z,w,h,d,color,rough=.37,metal=.08,glow=0,yaw=0,axis=0){
    let batch=meshes[shape],i=batch.count++*18
    if(i+18>batch.data.length){
      let next=new Float32Array(batch.data.length*2)
      next.set(batch.data);batch.data=next
    }
    const a=Math.cos(yaw),b=Math.sin(yaw)
    const basis=axis===1?[0,w,0,a*h,0,b*h,-b*d,0,a*d]:
      axis===2?[a*w,0,b*w,-b*h,0,a*h,0,d,0]:
      [a*w,0,b*w,0,h,0,-b*d,0,a*d]
    batch.data.set([...basis,x,y,z,...linear(color),rough,metal,glow],i)
  }
  const brass='#ffc372',black='#24192a',rubber='#24212a',silk='#fff2d6'
  function kart(x,y,z,n,cpu,r,drift){
    const body=cpu?'#a9fa1c':'#f51a54',trim=cpu?'#a93dff':brass
    const light=cpu?'#cf49ff':'#ff1631'
    const yaw=cpu?0:-clamp(r.v/r.tr.width,-1,1)*(drift?.43:.19)
    const a=Math.cos(yaw),b=Math.sin(yaw)
    function add(shape,u,v,f,w,h,d,col,rough=.32,metal=.18,emission=0,axis=0){
      put(shape,x+a*u-b*f,y+v,z+b*u+a*f,w,h,d,col,rough,metal,emission,yaw,axis)
    }
    add('box',0,.38,0,1.14,.16,1.28,black)
    add('ball',0,.73,.02,1.21,.48,1.63,body,.2,.39)
    add('ball',0,1.02,.66,.82,.39,.78,'#394760',.12,.76)
    add('box',0,.63,-1.16,.93,.26,.24,body,.24,.31)
    add('box',0,.59,-1.43,.87,.17,.025,black)
    for(const sign of [-1,1]){
      for(let f of [-.86,.94]){
        const u=sign*1.14
        add('tire',u,.49,f,.5,.31,.5,rubber,.74,0,0,1)
        for(let i of [-1,1])add('tube',u+i*.14,.49,f,.503,.023,.503,'#0e0a17',.9,0,0,1)
        add('tube',u+sign*.316,.49,f,.327,.04,.327,trim,.24,.82,0,1)
        add('tube',u+sign*.357,.49,f,.21,.03,.21,black,.3,.5,0,1)
        add('ball',u,.96,f,.37,.11,.52,body,.23,.3)
      }
      add('box',sign*.54,.76,-1.458,.29,.066,.028,light,.21,.1,5)
      add('box',sign*.54,.765,-1.493,.235,.018,.01,'#ffd9a8',.22,.14,4)
      add('tube',sign*.48,.37,-1.4,.15,.18,.15,brass,.2,.93,0,2)
      add('tube',sign*.48,.37,-1.59,.111,.01,.111,'#170f18',.6,0,0,2)
      add('box',sign*.58,1.03,-1.15,.048,.29,.11,black)
      add('box',sign*1.29,1.33,-1.12,.045,.15,.36,trim,.24,.65)
      if(!cpu&&(r.power===2||r.boost>0&&!drift))add('ball',sign*.48,.36,-1.79,.075,.08,.28,'#ff9943',.4,0,5)
    }
    add('box',0,1.28,-1.14,1.28,.062,.28,body,.2,.32)
    add('box',0,1.3,-1.428,1.24,.024,.016,trim,.18,.9)
    for(const sign of [-1,1])add('box',sign*.82,1.345,-1.14,.056,.005,.28,trim,.2,.79)
    add('tube',0,1.28,-.16,.57,.26,.57,black,.18,.45)
    add('tube',0,1.52,-.16,.56,.05,.56,trim,.19,.91)
    add('tube',0,1.69,-.16,.43,.16,.43,brass,.16,.95)
    if(cpu||n===0)add('lipstick',0,2.24,-.16,.36,.44,.36,cpu?'#9921ff':r.tint,.23,.15)
    else if(n===2)add('brush',0,2.19,-.16,.66,.45,.66,'#ff837a',.75)
    else if(n===1)add('ball',0,2.23,-.16,.22,.85,.22,black,.45)
    else add('lipstick',0,2.18,-.16,.37,.39,.16,r.tint,.58)
    if(!cpu&&r.power===1)add('box',0,.32,1.81,1.93,.3,.1,'#caffff',.26,.2,.6)
  }
  function cosmetic(x,z,seed){
    const scale=.8+.42*((seed*71)%19)/19
    const tube=(y,w,h,color,metal)=>put('tube',x,y*scale,z,w,h*scale,w,color,.22,metal)
    put('shade',x+.37,.011,z+.1,2.4,1,1.73,black)
    tube(1.7,.98,1.69,black,.58)
    tube(.2,1,.08,brass,.92)
    tube(3.2,1,.12,brass,.91)
    tube(4.5,.74,1.15,brass,.94)
    tube(5.51,.76,.045,black,.35)
    if(seed%2)put('lipstick',x,6.94*scale,z,.62,1.36*scale,.62,seed%3?'#e11d42':'#fa5a92',.28,.12)
    else put('brush',x,7.36*scale,z,1.29,1.89*scale,1.29,'#d96f64',.64)
  }
  return {linear,put,kart,cosmetic}
}

// Proietta nella stessa curva che usa il Canvas di riserva e ne ricava le
// coordinate 3D. La profondità di un kart sulla linea del giocatore è 8.
function populateStudio(r,{project,w,span,depth},model,drift,compact){
  const {tr,chase}=r,{put,kart,cosmetic}=model
  function world(s,side=0){
    const q=project(s,side)
    return [(q.x-w/2)*10/(span*q.k),8*(1+(s-r.s)/depth)]
  }
  const strip=[]
  let cursor=0
  for(let i=-40;i<=64;i++){
    const s=r.s+depth*(i<0?i*.014:i*.1)
    const [x,z]=world(s)
    while(cursor+1<chase.marks.length&&chase.marks[cursor+1].s<=s)cursor++
    const mark=chase.marks[cursor]
    for(const lane of [-100,100])strip.push(x+lane,0,z,lane,s*8/depth,mark?10*mark.x/tr.width:0,mark&&i<=0&&s>=mark.s?mark.w*5:0)
  }
  function racer(cpu){
    const [x,z]=world(cpu?r.ai:r.s,cpu?r.aiSide:r.side)
    const jump=cpu?0:r.height*2.35
    if(z>5.85)kart(x,jump,z,r.n,cpu,r,drift)
    return [x,jump,z]
  }
  const car=racer(false),cpu=r.rival&&!r.cpuTime?racer(true):[300,0,0]
  const last=Math.min(tr.length+3,r.s+depth*6)
  const spacing=depth*.43
  for(let i=Math.max(0,Math.floor(r.s/spacing)-1);i*spacing<last;i++){
    const [center,z]=world(i*spacing)
    for(const sign of [-1,1]){
      const x=center+sign*5.38
      if(Math.abs(x)>z*.98+2)continue
      // Le luci si abbassano al passaggio di un kart sul bordo.
      const distance=p=>Math.hypot((p[0]-x)*1.5,p[2]-z)
      const lift=clamp((Math.min(distance(car),distance(cpu))-1.6)*.8,.08,1)
      put('tube',x,.48*lift,z,.055,.48*lift,.055,'#b5762b',.23,.86)
      put('dot',x,1.02*lift,z,.16,.16*lift,.16,'#ffe286',.24,.15,5.6*lift)
      const seed=i*11+(sign>0?5:0)
      if(i%2===0&&z>8.6&&(!compact||z<34)){
        const edge=center+sign*(8.4+seed%3)
        if(Math.abs(edge)>4.1||z>19)cosmetic(edge,z,seed)
      }
    }
  }
  for(const a of [...r.objects,...r.drops]){
    if(a.used||a.s>last||a.s<r.s-depth*.32)continue
    const [x,z]=world(a.s,a.side)
    if(a.type!=='rough')put('shade',x+.1,.012,z,1.68,1,1.42,'#210f23')
    switch(a.type){
      case 'bonus':{
        const tint=['#31ecff','#a2ff56','#ffbf22'][a.kind]
        const y=1.04+.11*Math.sin(r.time*4)
        put('tube',x,y,z,.88,.18,.88,tint,.21,.6,2.1,0,2)
        break
      }
      case 'ice':put('ball',x,.12,z,1.32,.29,1.46,'#bceeff',.13,.14,.24);break
      case 'mole':put('ball',x,0,z,.92,.82,.9,'#51192a',.26);break
      case 'rough':
        for(let i=0;i<16;i++)put('dot',x+2.6*Math.sin(i*24),.03,z+2*Math.cos(i*3),.15,.09,.16,'#802c22')
        break
      case 'bridge':case 'ramp':
        put('ball',x,0,z,a.type==='bridge'?3.45:1.55,.77,1.74,a.type==='bridge'?'#ffbf2c':'#f74162',.26,.42)
        break
    }
  }
  const [end,finish]=world(tr.length)
  if(finish<55){
    for(let d of [-1,1])put('box',end+d*5.4,2.72,finish,.13,2.72,.13,'#ffb742',.24,.72)
    put('box',end,5.42,finish,5.65,.55,.16,'#301324')
  }
  return {strip:new Float32Array(strip),car,cpu,finish}
}
