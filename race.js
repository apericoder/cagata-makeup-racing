// I punti sono espressi nello stesso spazio del ritratto (240 x 240).
const trials=[
  {name:'Rossetto',zone:'Labbra',width:6.5,speed:8,
   tip:'Segui le labbra. Tieni Drift nelle curve e centra la chicane sul labbro superiore.',
   nodes:[[124,180],[136,176],[146,164],[144,162],[132,161],[124,163],[117,161],[104,163],[100,164],[111,176],[124,180]]},
  {name:'Eyeliner',zone:'Palpebre',width:4.5,speed:5.7,
   tip:'Tieni Drift al battito di ciglia e sulla codina finale. Sul naso il pennello si solleva da solo.',
   gap:[109,135],nodes:[[70,100],[82,106],[94,105],[102,107],[111,114],[122,119],[134,114],[141,107],[151,105],[162,106],[170,100],[174,94]]},
  {name:'Fard',zone:'Zigomi',width:11,speed:11,
   tip:'Spolvera entrambe le guance passando sul naso. Correggi lo sterzo sui pori per non sbavare.',
   nodes:[[105,140],[94,131],[82,129],[73,136],[83,144],[99,141],[110,136],[122,134],[134,136],[145,141],[160,144],[170,136],[162,129],[150,131],[139,140]]},
  {name:'Sopracciglia',zone:'Arcata',width:5.5,speed:7,
   tip:'Centra la rampa gialla prima del naso. Se colori lo spazio fra le arcate, scatta l’Effetto Monociglio!',
   gap:[109,135],nodes:[[75,92],[83,89],[93,92],[108,100],[122,102],[136,100],[151,91],[160,87],[169,92]]}
]
const tints=['#f41445','#ff34a4','#ff613b','#942574']
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
const RES=4
function track(def){
  // Ricampiona una spline Catmull-Rom a passo costante per la fisica.
  const nodes=def.nodes, last=nodes.length-1, loop=def===trials[0]
  const points=[]
  function node(i){return nodes[loop?(i+last)%last:clamp(i,0,last)]}
  let length=0
  for(let i=0;i<last;i++)for(let u=0;u<=100;u++){
    if(i&&u===0)continue
    let t=u/100
    function coord(j){
      let [a,b,c,d]=[i-1,i,i+1,i+2].map(n=>node(n)[j])
      return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
    }
    let pt={x:coord(0),y:coord(1)}
    if(points.length)length+=dist(pt,points.at(-1))
    points.push({...pt,s:length})
  }
  function at(s){
    s=clamp(s,0,length)
    let l=0,r=points.length-1
    while(l+1<r){
      let m=(l+r)>>1
      if(points[m].s<s)l=m
      else r=m
    }
    const a=points[l],b=points[r],f=(s-a.s)/(b.s-a.s)
    return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}
  }
  function pose(s,side=0,radius=.8){
    let a=at(s-radius),b=at(s+radius),pos=at(s)
    let rot=Math.atan2(b.y-a.y,b.x-a.x)
    return {x:pos.x-Math.sin(rot)*side,y:pos.y+Math.cos(rot)*side,rot}
  }
  const route=new Path2D()
  points.forEach(q=>route.lineTo(q.x,q.y))
  let mask=surface(240*RES),m=mask.getContext('2d')
  m.scale(RES,RES);m.strokeStyle='white';m.lineWidth=def.width;m.lineCap='round';m.stroke(route)
  if(def.gap)m.clearRect(def.gap[0],0,def.gap[1]-def.gap[0],240)
  const edges=new Path2D()
  for(let j of [-1,1]){
    for(let i=0;i<=length;i+=.4){
      const q=pose(i,j*def.width*.47)
      if(!i)edges.moveTo(q.x,q.y)
      else edges.lineTo(q.x,q.y)
    }
  }
  return {...def,length,pose,at,route,edges,mask:m.getImageData(0,0,mask.width,mask.height).data}
}
const routes=trials.map(track)
const pixels=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data
const effects=['Botox Express','Salvietta Struccante','Glitter Bomb']
function newDriver(){
  return {layers:[],times:[],mono:false,wing:false,bumps:0,jumps:0,passes:0}
}
function startRace(n,driver,level,rival,tint){
  const tr=routes[n],w=tr.width
  const layer=surface(240*RES)
  layer.getContext('2d',{willReadFrequently:true})
  driver.layers[n]=layer
  const r={tr,n,driver,level,rival,tint:[tints[tint],'#221336','#fc436e','#683048'][n],layer,
    s:0,v:0,side:0,rotation:tr.pose(0).rot,time:0,height:0,jump:null,slip:0,flash:0,
    intro:3,finish:0,gap:0,splits:[0],ai:0,aiSide:-Math.max(3.2,w*.36),hit:0,drops:[],power:-1,ttl:0,
    text:'',notice:0,objects:[],particles:[],nextBlink:4,event:0,nextEvent:level===2?3.2:6,
    prev:null,warning:'',blink:0}
  function put(type,f,side,extra={}){
    let s=f*tr.length
    r.objects.push({type,s,side:side*w,...tr.pose(s,side*w),...extra})
  }
  put('bonus',.13,-.29,{kind:0})
  put('bonus',.34,.48,{kind:1})
  put('bonus',.77,-.32,{kind:2})
  put('mole',.23,.38)
  put('mole',.87,-.4)
  put('ice',.68,.22)
  put('rough',.052,.05)
  put('rough',.805,.05)
  if(n===3){
    const s=tr.length/2-16
    put('bridge',s/tr.length,0)
  }else put('ramp',n===1?.59:.54,-.14)
  return r
}
function notify(r,text,hz=400){
  r.text=text;r.notice=1.15;beep(hz,.2,'triangle',hz*1.6)
}
function jump(r,len){
  r.jump={s:r.s,len}
  r.prev=null;r.driver.jumps++
  beep(290,.32,'triangle',950)
}
function paint(r,pos,landing,drift){
  const {tr,driver}=r
  if(r.jump||(r.n===1&&pos.x>tr.gap[0]&&pos.x<tr.gap[1])){r.prev=null;return}
  let last=r.prev||pos
  const wipe=r.power===1, sparkle=r.power===2
  const width=tr.width*(wipe?1.38:sparkle?1.28:drift?.62:.79)*(landing?1.85:1)
  for(const canvas of wipe?driver.layers:[r.layer]){
    if(!canvas)continue
    let {g,oval}=kit(canvas)
    g.save();g.scale(RES,RES)
    if(wipe)g.globalCompositeOperation='destination-out'
    g.strokeStyle=g.fillStyle=r.tint
    g.lineWidth=width;g.lineCap='round'
    if(last.x===pos.x&&last.y===pos.y){
      // A inizio scia e all'atterraggio il segmento ha lunghezza zero.
      oval(pos.x,pos.y,width/2,width/2,r.tint)
    }else{
      g.beginPath();g.moveTo(last.x,last.y);g.lineTo(pos.x,pos.y);g.stroke()
    }
    if(landing){
      for(let j=0;j<12;j++){
        let a=Math.random()*6.28,d=width*(.45+Math.random()*.32)
        oval(pos.x+d*Math.cos(a),pos.y+d*Math.sin(a),width*.08,width*.08,r.tint)
      }
    }
    if(sparkle)oval(pos.x+width*(Math.random()-.5),pos.y+width*(Math.random()-.5),.24,.24,lemon)
    g.restore()
  }
  if(!wipe&&r.n===3&&pos.x>112&&pos.x<132&&!driver.mono){
    driver.mono=true;notify(r,'Effetto Monociglio! -12',130)
  }
  r.prev=pos
}
function measure(driver){
  let good=0,total=0,target=0,par=0,seconds=0
  driver.layers.forEach((canvas,i)=>{
    let a=pixels(canvas),m=routes[i].mask
    for(let k=3;k<a.length;k+=4){
      if(m[k]>=128)target++
      if(a[k]>=128){total++;if(m[k]>=128)good++}
    }
    par+=routes[i].length/routes[i].speed
    seconds+=driver.times[i]
  })
  const precision=good/Math.max(1,total),coverage=good/target
  let badge=driver.mono?'Effetto Monociglio':driver.wing?'Codina da diva':precision>.94?'Mano da chirurgo':driver.bumps>=3?'Paraurti di burro':driver.jumps?'Diva volante':'Picasso in curva'
  let bonus=driver.mono?-12:driver.wing||precision>.94?4:driver.jumps?2:0
  let score=Math.round(clamp(precision*42+coverage*46+clamp(2-seconds/par,0,1)*12+bonus,0,100))
  return {score,badge,bonus,seconds,precision:Math.round(precision*100),coverage:Math.round(coverage*100)}
}

const accidents=['Starnuto','Terremoto','Colpo di capelli']
function events(r,dt,drift){
  r.effectTime=Math.max(0,(r.effectTime||0)-dt)
  r.blink=Math.max(0,r.blink-dt);r.shake=Math.max(0,(r.shake||0)-dt)
  if(r.power===0){r.warning='';r.blink=0;r.shake=0;return}
  let blink=r.n===1?r.nextBlink:Infinity
  let chaos=r.level?r.nextEvent:Infinity
  if(Math.abs(blink-chaos)<1.9){
    // Lascia sempre un preavviso completo anche dopo il disgelo.
    if(blink<=chaos)chaos=r.nextEvent=blink+2
    else blink=r.nextBlink=chaos+2
  }
  let due=Math.min(blink,chaos),lash=due===blink
  const label=lash?'Battito di ciglia':accidents[r.event%3]
  if(due-r.time<1.45){
    if(!r.warning)beep(800,.14)
    r.warning='! '+label+' • Drift!'
  }
  if(r.time<due)return
  r.warning=''
  if(lash){r.nextBlink+=5;r.blink=.42}
  else{
    r.nextEvent+=r.level===2?3.7:7
    if(Math.abs(r.nextEvent-blink)<1.9)r.nextEvent=blink+2.2
    r.event++
    r.effect=label;r.effectTime=.65
  }
  if(drift||r.jump){notify(r,'Schivato!');return}
  if(lash&&Math.abs(r.tr.at(r.s).x-120)<15)return
  r.shake=label==='Terremoto'?1.1:.42
  r.v=(r.event%2?-1:1)*r.tr.width*(lash?8:6)
  r.hit=.45;r.driver.bumps++;notify(r,lash?'Spazzato via!':label+'!',110)
}
function opponent(r,dt,curve,drift){
  const {tr,level}=r,w=tr.width
  const lead=r.s-r.ai
  // Il Tarocco scatta al via, frena prima delle curve e reagisce al distacco.
  const next=angleDiff(tr.pose(r.ai+6).rot,tr.pose(r.ai-2).rot)
  const pace=1+level*.12
  const charge=r.time<1.6?.46:0
  const brake=Math.min(.29,Math.abs(next)*.31)
  const target=.955+.019*level+charge-brake+.09*Math.sin(r.time*1.7)
  const speed=tr.speed*pace*clamp(target+lead/tr.speed*.52,.64,1.58)
  r.ai=Math.min(tr.length,r.ai+dt*speed)
  if(r.ai===tr.length&&r.cpuTime===undefined)r.cpuTime=r.time
  let lane=Math.abs(curve)>.32?r.side:Math.cos(r.time*1.65)*w*.46
  r.aiSide+=(lane-r.aiSide)*dt*3
  if(!r.jump&&r.power!==0&&r.time>1&&r.hit<=0&&Math.abs(curve)>.26&&Math.abs(lead)<3&&Math.abs(r.aiSide-r.side)<Math.max(3.5,w*.36)){
    if(!drift){
      r.v=(r.side>=r.aiSide?1:-1)*w*4
      notify(r,'Sportellata!',155);r.driver.bumps++
    }
    r.hit=1.2
  }
  // A contatto i paraurti restano affiancati, evitando di nascondere il rivale.
  const gap=r.s-r.ai
  if(!r.jump&&Math.abs(gap)<4){
    const lateral=3.35*Math.sqrt(1-(gap/4)**2)
    if(Math.abs(r.aiSide-r.side)<lateral){
      let sign=r.aiSide>r.side?1:-1
      if(Math.abs(r.side+sign*lateral)>w*.97)sign=-sign
      r.aiSide=r.side+sign*lateral
    }
  }
  if(r.ai>0&&r.ai<tr.length&&Math.floor(r.ai/27)>r.drops.length){
    let s=r.ai-2
    r.drops.push({type:'ice',s,side:r.aiSide,...tr.pose(s,r.aiSide)})
  }
}
function tickRace(r,dt,steer,drift){
  let {tr,n,level}=r,w=tr.width
  if(r.finish){r.finish+=dt;return}
  if(r.intro>0){
    let t=Math.ceil(r.intro)
    r.intro=Math.max(0,r.intro-dt)
    if(t!==Math.ceil(r.intro))beep(t===1?950:470,.17)
    return
  }
  r.time+=dt;r.notice-=dt;r.hit-=dt;r.slip-=dt
  r.ttl-=dt
  if(r.ttl<=0)r.power=-1
  events(r,dt,drift)
  const old=r.s
  const curve=angleDiff(tr.pose(r.s+3).rot,tr.pose(r.s-3).rot)
  if(r.rival&&!r.cpuTime)opponent(r,dt,curve,drift)
  let rough=n===2
  for(let obj of [...r.objects,...r.drops]){
    if(obj.used||r.jump)continue
    let range=Math.abs(obj.s-r.s),offset=Math.abs(r.side-obj.side)/w
    if(obj.type==='rough'){
      rough||=range<3.6&&offset<.55
      continue
    }
    if(range>(obj.type==='bridge'?.3:1.55)||offset>(obj.type==='bridge'?.4:.29))continue
    if(r.power===0&&['mole','ice'].includes(obj.type))continue
    obj.used=true
    switch(obj.type){
      case 'bonus':
        r.power=obj.kind;r.ttl=[3,1.1,2.1][obj.kind];notify(r,effects[obj.kind],720)
        if(obj.kind===0){
          r.slip=0;r.nextBlink=Math.max(r.time+4.6,r.nextBlink)
          r.nextEvent=Math.max(r.time+4.6,r.nextEvent)
        }
        break
      case 'bridge': jump(r,tr.length-2*r.s);notify(r,'Salto perfetto!');break
      case 'ramp':jump(r,7);notify(r,'Brufoletto!');break
      case 'mole':
        r.v=Math.sign(r.side-obj.side||1)*w*4.5;r.hit=.4
        r.driver.bumps++;notify(r,'Che neo!',100);break
      case 'ice':r.slip=1.2;r.v+=w*(r.v>0?1:-1);notify(r,'Crema scivolosa!',245);break
    }
  }
  // Avanzamento lungo la tangente, sterzo e inerzia lungo la normale.
  const icy=r.slip>0
  let speed=tr.speed*(1+level*.12)*(drift?.68:1)*(r.power===2?1.56:1)*(Math.abs(r.side)>w*.55?.75:1)
  if(drift&&Math.abs(curve)>.22)r.boost=.65
  if(r.boost>0){
    if(!drift)speed*=1.24
    r.boost-=dt
  }
  r.s=Math.min(tr.length,r.s+speed*dt)
  if(r.rival){
    // Tempi di passaggio del primo ogni decimo di unità della pista.
    const first=Math.floor(Math.max(r.ai,r.s)*10)
    while(r.splits.length<=first)r.splits.push(r.time)
    r.gap=r.time-r.splits[Math.floor(Math.min(r.ai,r.s)*10)]
  }
  const damp=icy?1.6:drift?7:6.5
  let force=steer*10-curve*(drift?2.45:6+level*1.5)-r.side/w*(drift?4:3)
  r.v+=(force*w*(icy?.38:1)-damp*r.v)*dt
  r.side=clamp(r.side+r.v*dt,-w*.94,w*.94)
  r.rotation+=angleDiff(tr.pose(r.s,0,4).rot,r.rotation)*dt*7
  let landing=false
  if(r.jump){
    let t=(r.s-r.jump.s)/r.jump.len
    r.height=Math.sin(Math.PI*t)
    if(t>=1){
      landing=true;r.jump=null;r.height=0;r.flash=.2;beep(135,.16,'sawtooth')
    }
  }
  r.flash-=dt
  let pos=tr.pose(r.s,r.side+(rough?Math.sin(r.s*9)*w*.07:0))
  paint(r,pos,landing,drift)
  if(r.chase)recordMark(r,drift,landing)
  if(n===1&&r.s>tr.length-9&&drift&&Math.abs(r.side)<w*.4)r.driver.wing=true
  if((rough||drift||r.power===2)&&!r.jump&&Math.floor(r.s*4)!==Math.floor(old*4)){
    r.particles.push({...pos,s:r.s,side:r.side,life:.46,color:r.power===2?lemon:rough?'#ffdab7':'white',vx:Math.random()*5-2.5})
  }
  for(const a of r.particles){a.life-=dt;a.x+=dt*a.vx;a.y-=dt*2}
  r.particles=r.particles.filter(a=>a.life>0)
  if(r.s>=tr.length){
    r.finish=dt;r.driver.times[n]=r.time
    if(r.rival&&r.ai<tr.length)r.driver.passes++
    beep(440,.48,'triangle',1300)
  }
}

function vehicle(n,ai,tint){
  const c=surface(32,44),{box:b,path:p,oval:o}=kit(c)
  let f=ai?'#b5ff18':'#ff266e',accent=ai?'#af32ff':gold
  for(let x of [1,23])for(let y of [8,28]){
    b(x,y,8,11,ink);b(x+2,y+2,4,2,'#76669b')
  }
  p('M5 10L10 6H22L27 10V32L22 38H10L5 32Z',f,ink,2)
  b(7,15,18,14,ink);b(8,16,16,5,'#57d6ff');b(9,17,5,2,'white')
  b(4,36,24,7,ink);b(5,37,22,4,accent);b(8,37,15,1,vanilla)
  b(10,20,12,14,accent);b(12,21,3,12,vanilla);b(10,31,12,3,ink)
  if(n===0||ai){
    p('M10 19V5L12 2L22 7V19Z',ai?'#9f38ef':tint,ink,2)
    b(12,6,3,10,'#fff9')
  }else if(n===2){
    o(16,12,10,9,'#f77c97',ink,2);o(15,9,7,4,'#ffbba0')
  }else p(n===1?'M11 19L16 1L21 19Z':'M10 19V7L22 2V19Z',tint,ink,2)
  b(8,28,16,3,accent)
  return c
}
function drawObject(g,obj){
  if(obj.used)return
  const {oval:o,box:b,path:p,star}=kit(g.canvas)
  const {x,y,type,kind}=obj
  g.save();g.translate(x,y)
  if(type==='bonus'){
    const color=['#39eaff','#91ff7e',lemon][kind]
    o(0,.35,1.94,1.94,ink)
    o(0,0,1.94,1.94,color,ink,.18)
    o(0,0,1.55,1.55,ink)
    if(kind===2)star(0,0,1.39,color)
    if(kind===1)p('M-.65 -1L1 -.65L.64 1L-1 .65Z',color)
    if(kind===0)for(let i=0;i<3;i++){g.rotate(Math.PI/3);b(-.15,-1.23,.3,2.46,color)}
  }else{
    g.rotate(obj.rot+Math.PI/2)
    switch(type){
      case 'ice':
        o(0,0,1.5,2,'#8fe6fb','#2696d4',.16);o(-.38,.2,1.2,1.45,'#f6fff8');o(-1.6,1.67,.43,.45,'#d7faff');break
      case 'mole':
        o(0,0,1.48,1.48,'#60213b',ink,.25);o(-.45,-.5,.55,.39,'#ffa27e')
        p('M0 -1Q-.2 -2 .32 -2.35',null,ink,.16);break
      case 'bridge':case 'ramp':
        if(type==='bridge'){
          b(-2.6,-2,5.2,4,ink);b(-2.4,-1.8,4.8,3.8,gold)
        }else o(0,0,1.6,1.6,'#ff5270',wine,.2)
        for(let j=0;j<2;j++)p('M-1 '+(.2+j)+'l1 -.82 1 .82',null,ink,.42)
        break
      case 'rough':
        for(let i=0;i<28;i++)o(Math.sin(17*i)*2.1,Math.cos(i*7)*3,.17,.22,'#ac593b')
    }
  }
  g.restore()
}
function makeup(g,driver,raw=false){
  const opacity=g.globalAlpha
  g.save()
  driver.layers.forEach((canvas,i)=>{
    const alpha=opacity*[.74,.90,.38,.72][i]
    if(!raw){
      // Mantiene la grana e i riflessi della pelle sotto il pigmento.
      g.globalCompositeOperation='multiply'
      g.globalAlpha=alpha*.57/(1-alpha*.43)
      g.drawImage(canvas,0,0,240,240)
      g.globalCompositeOperation='source-over'
    }
    g.globalAlpha=alpha*(raw?1:.43)
    g.drawImage(canvas,0,0,240,240)
  })
  g.restore()
}
function scene(g,r,pose){
  g.imageSmoothingEnabled=true
  g.drawImage(frame,-32,-23)
  g.drawImage(faces[pose],0,0,240,240)
  if(r.finish)makeup(g,r.driver)
}
function guides(g,r){
  const {tr}=r,w=tr.width
  g.lineJoin='round';g.lineCap='round'
  g.lineWidth=w+.52;g.strokeStyle='#66144088';g.stroke(tr.route)
  g.lineWidth=w;g.strokeStyle='#ffdfab94';g.stroke(tr.route)
  g.strokeStyle='#fff9da';g.lineWidth=.25;g.setLineDash([1.2,.9])
  g.stroke(tr.edges)
  g.setLineDash([])
  let {box:b,path:p}=kit(g.canvas)
  for(let i=4;i<tr.length-1;i+=6){
    let pt=tr.pose(i)
    g.save();g.translate(pt.x,pt.y);g.rotate(pt.rot)
    p('M-.5 -1L.4 0L-.5 1',null,'#fff6b8',.42);g.restore()
  }
  let end=tr.pose(tr.length)
  g.save();g.translate(end.x,end.y);g.rotate(end.rot)
  let size=w/10
  for(let x=0;x<3;x++)for(let y=-5;y<5;y++)b(x*size,y*size,size+.02,size+.02,(x+y)%2?ink:'white')
  g.restore()
  for(let obj of [...r.objects,...r.drops])drawObject(g,obj)
}
function drawRace(canvas,r,drift){
  const {tr}=r,{g,box:b,oval:o,star}=kit(canvas),w=canvas.width,h=canvas.height
  const pt=tr.pose(r.s),car=tr.pose(r.s,r.side)
  let t=clamp(r.finish/1.9+Math.max(0,r.intro-2),0,1)
  t=t*t*(3-2*t)
  let zoom=Math.min(w/27,h/39)*(r.n===2?.81:1)
  const scale=Math.exp(Math.log(zoom)*(1-t)+Math.log(Math.min(w/315,h/306))*t)
  const rotation=angleDiff(-Math.PI/2,r.rotation)
  if(r.finalAngle===undefined&&r.finish)r.finalAngle=rotation
  if(r.gl&&t<1)g.clearRect(0,0,w,h)
  else{
    renderCanvas.hidden=true
    b(0,0,w,h,'#30164b')
  }
  g.save()
  g.translate(w/2+(r.shake>0?Math.sin(r.time*80)*w*.024:0),h*(.671-.171*t))
  g.scale(scale,scale)
  g.rotate((r.finalAngle??rotation)*(1-t))
  g.translate(-pt.x*(1-t)-120*t,-pt.y*(1-t)-123*t)
  let pose=r.finish>1.3?'wink':r.blink?'blink':'normal'
  if(r.chase&&t<1){
    g.restore()
    chaseView(g,r,drift)
    g.save()
    if(t>0){
      g.globalAlpha=t
      b(0,0,w,h,'#30164b')
      const scale=Math.min(w/315,h/306)*(2.6-1.6*t)
      g.translate(w/2,h/2)
      g.scale(scale,scale)
      g.translate(-120,-123)
      scene(g,r,pose)
    }
  }else scene(g,r,pose)
  if(!r.finish&&!r.chase){
    guides(g,r)
    makeup(g,r.driver)
    for(let a of r.particles)star(a.x,a.y,a.life*1.6,a.color)
    if(r.power===0){b(0,0,240,240,'#5edfff22')}
    function kartAt(q,ai,z=0){
      g.save();g.translate(q.x,q.y)
      g.rotate(q.rot+Math.PI/2+(ai?0:clamp(r.v/tr.width,-1,1)*(drift?.56:.25)))
      o(0,.58,1.6,2.3,'#20052377')
      g.translate(z*.7,-z*2);g.scale(1+z*.32,1+z*.32)
      g.drawImage(ai?r.foe:r.sprite,-1.68,-2.31,3.36,4.62)
      if(!ai&&r.power===1)b(-2.8,-2.3,5.6,.6,'#ecffff')
      if(!ai&&r.power===2)star(0,2.8,1.23,lemon)
      g.restore()
    }
    if(r.rival&&r.ai<tr.length)kartAt(tr.pose(r.ai,r.aiSide),true)
    kartAt(car,false,r.height)
    if(r.flash>0)o(car.x,car.y,4,4,'#fff4')
  }else if(r.finish&&t>.85){
    for(let i=0;i<10;i++)star(120+Math.cos(i*1.86)*105,124+Math.sin(i*1.86)*106,5+Math.sin(r.finish*7+i)*4,i%2?lemon:'white')
  }
  g.restore()
  if(!r.finish&&r.effectTime>0&&r.power!==0){
    const t=1-r.effectTime/.65
    g.save()
    g.globalAlpha=Math.sin(t*Math.PI)*.82
    if(r.effect==='Colpo di capelli'){
      for(let j=0;j<6;j++){
        g.beginPath()
        g.moveTo(-w*.1,h*(.12+t*.3))
        g.quadraticCurveTo(w*.4,h*(t+.025*j),w*1.1,h*(.35+.02*j))
        g.lineWidth=w*.038;g.strokeStyle=[gold,lemon,vanilla][j%3];g.stroke()
      }
    }else if(r.effect==='Starnuto'){
      for(let j=0;j<24;j++)o(w*(.5+t*Math.sin(1.7*j)),h*(.5+t*Math.cos(j)),w*.01,w*.019,'#cdffff')
    }else{
      for(let j=0;j<9;j++)b(j*w/9,Math.sin(j*19+t*7)*h*.04+h*.3,w*.06,h*.005,lemon)
    }
    g.restore()
  }
  if(!r.finish&&r.intro<2){
    // Mappa nello spazio del volto.
    g.save();g.translate(w*.032,h-w*.225);g.scale(w*.00082,w*.00082)
    b(-4,-4,241,241,ink);b(0,0,233,233,'#491857')
    g.drawImage(faces[pose],0,0,240,240)
    g.strokeStyle=ink;g.lineWidth=7;g.stroke(tr.route)
    g.strokeStyle=lemon;g.lineWidth=4;g.stroke(tr.route)
    if(r.rival){let a=tr.pose(r.ai);o(a.x,a.y,9,9,'#adff22',ink,3)}
    o(car.x,car.y,11,11,pink,'white',4)
    g.restore()
    b(0,0,w,5,ink);b(0,0,w*r.s/tr.length,5,lemon)
  }
}
