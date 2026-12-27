// Vista da inseguimento. Ogni oggetto usa distanza lungo la spline e
// scostamento laterale della simulazione, compresa la scia del giocatore.
function blend(gradient,colors){
  colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v))
  return gradient
}
const horizontal=(g,x,w,...colors)=>blend(g.createLinearGradient(x,0,x+w,0),colors)
const vertical=(g,y,h,...colors)=>blend(g.createLinearGradient(0,y,0,y+h),colors)
const radial=(g,x,y,r,...colors)=>blend(g.createRadialGradient(x,y,0,x,y,r),colors)
const chrome=['#633115','#df9642','#fff9c1','#ffcb6e','#bd631d','#8b4219','#ffde90','#fffddd','#954925']
function rounded(g,x,y,w,h,r,fill){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()
}
function randomSource(seed){
  return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
}
// Tre finiture per il corpo del veicolo, le gomme e le parti in ottone.
function racingKart(n,cpu,tint){
  const c=surface(360,340),{g,path:p,oval:o,box:b}=kit(c)
  let paint=cpu?'#afed14':'#fb174e',mid=cpu?'#517804':'#a00331',dark=cpu?'#1f2711':'#4a0023'
  const metal=horizontal(g,70,220,...chrome)
  const enamel=vertical(g,165,104,'#fff9e2',paint,mid,paint,mid,dark)
  for(const x of [22,258]){
    let tire=horizontal(g,x,80,'#08070a','#332f37','#161522','#0d0b15','#2e2836','#090610')
    rounded(g,x,183,80,132,22,tire)
    for(let k=0;k<16;k++){
      let y=193+k*7.4
      p(`M${x+6} ${y}l22 10m45 -10l-22 10`,null,'#05050b',3)
    }
    for(let k of [14,34,47,65])b(x+k,191,2,118,'#05040a')
    rounded(g,x+8,185,63,15,6,vertical(g,185,15,'#fff5ce55','#ffffff00'))
  }
  p('M87 238L273 238L262 301L98 301Z','#0c0812')
  p('M76 227L100 161Q180 134 260 161L284 227L263 269L97 269Z',enamel,'#361929',3)
  o(180,181,70,20,'#180b20',metal,5)
  // Applicatore, inserito nel pozzetto.
  const color=cpu?'#8f3bff':tint
  const shell=horizontal(g,138,84,color,'#fff8',color,'#0006',color)
  if(n===2&&!cpu){
    o(180,88,60,67,radial(g,151,47,102,'#ffd7c7','#fa6d95','#822647','#613a3a'))
    for(let i=0;i<32;i++)p(`M${150+2*i} 142l${(i-16)*1.1} -88`,null,'#ffb4bc48',1)
  }else if(n===1&&!cpu){
    p('M152 129Q162 67 180 16Q198 67 208 129Z',horizontal(g,153,54,'#131028','#554262','#080611'))
  }else{
    let form=n===3&&!cpu?'M138 130V62L222 27V130Z':'M138 130V71Q138 32 196 21Q222 16 222 40V130Z'
    p(form,color);p(form,shell)
    p('M145 113L147 62L153 53L152 113Z','#ffffff59')
    if(n!==3||cpu){
      g.save();g.translate(180,47);g.rotate(-.43)
      o(0,0,44,19,color,'#fff6',1.8);o(0,0,43,18,vertical(g,-19,38,'#ffdfec88','#fff1'));g.restore()
    }
  }
  for(const [x,y,w,h] of [[131,109,98,53],[119,147,122,40]]){
    const brass=horizontal(g,x,w,...chrome)
    o(180,y,w/2,8,brass);b(x,y,w,h,brass);o(180,y+h,w/2,7,brass)
    o(180,y,w*.43,5,'#40182788');b(x,y+7,w,2,'#ffffe9aa')
  }
  p('M53 210L92 179L115 180L123 221L82 240H43ZM307 210L268 179L245 180L237 221L278 240H317Z',enamel)
  // Ailerone e fanali posteriori.
  b(115,192,12,53,'#28141c');b(233,192,12,53,'#28141c')
  p('M32 177Q180 191 328 177L318 201Q180 216 42 201Z',vertical(g,177,34,paint,'#fff7dd',paint,mid,dark),dark,2)
  p('M34 170H49V207L29 201ZM326 170H311V207L331 201Z',metal,dark,2)
  rounded(g,72,223,216,62,20,vertical(g,223,62,'#feefa1',paint,mid,dark))
  rounded(g,79,235,202,33,12,'#230f20')
  for(let x of [88,211]){
    rounded(g,x,242,61,13,5,cpu?'#cd4bff':'#fe1433')
    rounded(g,x+3,244,55,5,2,'#fff7dd')
    o(x+30,248,53,29,radial(g,x+30,248,52,cpu?'#dd79fa99':'#ff2b5588','#ff245000'))
    o(x+30,282,16,13,horizontal(g,x+14,32,...chrome));o(x+30,282,11,9,'#17101c')
  }
  rounded(g,156,234,48,36,6,metal);rounded(g,159,237,42,30,4,'#1d1020')
  g.font='italic 900 23px sans-serif';g.textAlign='center';g.fillStyle='#fffbec'
  g.fillText(cpu?'02':'01',180,260)
  return c
}

function sceneryItem(index){
  const c=surface(180,530),{g,oval:o,box:b,path:p}=kit(c)
  const brass=horizontal(g,34,112,...chrome)
  const lacquer=horizontal(g,18,144,'#160d17','#744852','#362331','#120915','#412631','#120915')
  if(index===1){
    const rand=randomSource(443)
    for(let i=0;i<1000;i++){
      const d=rand()-.5
      const x=90+155*d,y=32+d*d*240+rand()*25
      p(`M${90+d*83} 227Q${90+d*110} 155 ${x} ${y}`,null,vertical(g,30,180,'#ffc397','#d85f66','#56283b','#361e2c'),4)
    }
    b(44,209,92,283,brass);b(44,214,92,4,'#ffffdc')
    b(44,310,92,7,'#573620')
  }else{
    const lipstick=horizontal(g,45,90,'#961533','#fa4562','#ff99a3','#fe3c52','#d31131','#8c0c33','#fe3d66')
    p('M45 246V91Q45 57 112 26Q135 15 135 38V246Z',lipstick)
    g.save();g.translate(90,57);g.rotate(-.61);o(0,0,54,18,'#ff7180','#ffd8cf',2);g.restore()
    b(34,180,112,151,brass);o(90,180,56,4,brass)
    b(34,194,112,3,'#fff6c1');b(34,295,112,3,'#7c3d1a')
  }
  b(18,320,144,177,lacquer);o(90,497,72,12,lacquer)
  b(18,335,144,15,horizontal(g,18,144,...chrome));b(18,353,144,3,'#ffd788')
  return c
}

// Il riflesso si muove con il kart. Le coordinate del trucco restano
// quelle del ritratto, anche quando si inquadra un solo dettaglio.
function faceCrop(w,h,r,horizon){
  const point=r.tr.at(r.s)
  const size=r.n===0?Math.max(w*1.56,Math.min(w*2.05,horizon*2.58)):Math.max(w*2.26,h*1.10)
  const shift=clamp((point.x-120)/65,-1,1)
  const cx=w*(.5-.085*shift)-r.side/r.tr.width*w*.025
  // Sulle labbra teniamo il sorriso sopra la pista anche negli schermi larghi.
  const eyeY=r.n===0?horizon-size*(187-109)/240:horizon*[0,.54,.45,.67][r.n]
  return {x:cx-size*122/240,y:eyeY-size*109/240,size}
}
function closeUp(g,r,horizon){
  const w=g.canvas.width,h=g.canvas.height
  const {x,y,size}=faceCrop(w,h,r,horizon)
  g.save()
  g.translate(x,y)
  g.scale(size/240,size/240)
  g.drawImage(r.blink?faces.blink:faces.normal,0,0,240,240)
  makeup(g,r.driver)
  g.restore()
  const {box:b}=kit(g.canvas)
  b(0,0,w,horizon,vertical(g,0,horizon,'#43152838','#ffdaa512','#ffd19b26'))
}
const roadPalettes=[
  ['#912841','#e44a67','#ff8090','#ffafb1','#e6556b','#bf3152','#811934'],
  ['#2b1539','#563358','#8a587f','#bc80a7','#865879','#583352','#281331'],
  ['#b74650','#ed7772','#ff9b88','#ffba9a','#ff9081','#fc776a','#c3415a'],
  ['#512737','#8f5152','#ac7666','#d59075','#a36557','#7e4041','#572337']
]
function raceSurface(n){
  const c=surface(2048,1024),{g,box:b,oval:o,path:p}=kit(c),rand=randomSource(825+n)
  const left=768
  b(0,0,2048,1024,horizontal(g,0,2048,'#ce705e','#ffad84','#ffcca0','#ef8777','#bf614e','#eca075','#ffbb88','#d77954'))
  b(left,0,512,1024,horizontal(g,left,512,...roadPalettes[n]))
  // Micrograna e riflessi longitudinali.
  for(let j=0;j<18000;j++){
    const x=rand()*2048,y=rand()*1024,a=rand()*2.2
    o(x,y,a,.5+rand()*1.7,j%2?'#63232722':'#ffe6b831')
  }
  for(let j=0;j<2300;j++){
    const x=left+rand()*512,y=rand()*1024
    b(x,y,rand()*1.6,Math.min(1024-y,rand()*92),j%3?'#fff9e414':'#71213817')
  }
  for(let j=0;j<92;j++){
    const y=rand()*1024
    p(`M768 ${y}q60 -18 ${rand()*178} ${rand()*60-30}M1280 ${y}q-84 10 ${-rand()*210} ${rand()*60-30}`,null,'#521a301c',rand()*4)
  }
  for(let x of [768,1280]){
    b(x-6,0,12,1024,'#632c3344')
    b(x-3,0,6,1024,'#ffd7a6')
    for(let i=0;i<8;i++){
      b(x-4,128*i,8,62,'#fff8cd')
      b(x-4,128*i+62,8,66,'#963244')
    }
  }
  return c
}

let props
function prepareChase(r){
  r.gl=setupStudio()
  r.chase={marks:[]}
}
function recordMark(r,drift,landing){
  const marks=r.chase.marks
  if(!landing&&marks.length&&r.s-marks.at(-1).s<.08)return
  let lifted=!!r.jump||(r.n===1&&Math.abs(r.tr.at(r.s).x-122)<13)
  marks.push({s:r.s,x:r.side,w:lifted||r.power===1?0:landing?1.42:r.power===2?1.28:drift?.62:.79})
  if(marks[0].s<r.s-9)marks.shift()
}

function chaseView(g,r,drift){
  const {tr,chase}=r,{box:b,oval:o,star,path:p}=kit(g.canvas)
  const w=g.canvas.width,h=g.canvas.height,unit=w/390
  const depth=tr.speed*.72,span=w*(r.n===1?.70:r.n===2?.83:.77)
  const slope=Math.sin(r.s/depth*.73+r.n)*.016
  const horizon=(.391+slope+(r.n===0?.033:0))*h
  const eye=h*.775-horizon,follow=r.side/tr.width*.58
  const heading=tr.pose(r.s,0,4).rot
  // Tratti ricurvi proiettati dal punto di vista del kart. La profondità
  // dipende dalla velocità di ciascuna prova per mantenere il tempo di reazione.
  const path=[]
  let offset=0,previous=heading,turn=0
  for(let i=0;i<65;i++){
    const a=tr.pose(r.s+i*depth/10,0,4).rot
    turn+=angleDiff(a,previous);previous=a
    offset+=clamp(turn,-1.45,1.45)*.078
    path.push(clamp(offset,-2.5,2.5))
  }
  function project(s,side=0){
    const t=(s-r.s)/depth,k=1/Math.max(.25,1+t)
    const v=clamp(t*10,0,63),i=Math.floor(v)
    const x=path[i]+(path[i+1]-path[i])*(v-i)
    return {x:w/2+span*k*(x+side/tr.width-follow),y:horizon+eye*k,k}
  }
  g.save()
  const shake=r.shake>0?Math.sin(r.time*77)*.017:0
  g.translate(Math.round(shake*w),0)
  g.imageSmoothingEnabled=true
  if(r.gl){
    const frame={w,h,horizon,eye,span,depth,project}
    if(r.gl.draw(r,frame,drift)){
      renderCanvas.hidden=false
      renderCanvas.style.transform='translateX('+shake*100+'%)'
      studioLabels(g,r,frame)
      g.restore()
      return
    }
    renderCanvas.hidden=true
  }
  props??=[sceneryItem(0),sceneryItem(1)]
  chase.surface??=raceSurface(r.n)
  chase.player??=racingKart(r.n,false,r.tint)
  chase.foe??=racingKart(0,true)
  closeUp(g,r,horizon)
  const fade=horizon-h*.033
  b(-w*.1,fade,w*1.2,h*.11,vertical(g,fade,h*.085,'#ffc39900','#ffc39955','#ffc399'))
  // Una striscia di texture per fetta di profondità.
  const top=Math.floor(horizon+eye*.14),bottom=Math.ceil(h*1.04)
  const stride=Math.max(2,Math.floor(h/225))
  b(-.1*w,top,w*1.2,bottom-top,'#ffc399')
  for(let y=top;y<bottom;y+=stride){
    const k=(y-horizon)/eye,s=r.s+depth*(1/k-1)
    const x=project(s).x,sw=span*k
    const ty=1023-((Math.floor(s*512/tr.width)%1024+1024)%1024)
    const rows=Math.max(1,Math.min(1024-ty,512*depth*stride/(eye*k*k*tr.width)))
    const x0=Math.round(x-2*sw),size=Math.round(4*sw)
    const cut=Math.max(0,-x0),width=Math.min(w,x0+size)-x0-cut
    if(width>0)g.drawImage(chase.surface,2048*cut/size,ty,2048*width/size,rows,x0+cut,y,width,stride)
  }
  b(-.1*w,top-1,1.2*w,h*.23,vertical(g,top,h*.23,'#ffc399','#ffc49c70','#ffb69500'))
  // Scia lucida interrotta dai salti. I due solchi seguono le ruote.
  const marks=chase.marks
  const line=[]
  function band(half,axis,color){
    g.beginPath()
    for(const a of line)g.lineTo(a.x+a.k*(axis-half(a)),a.y)
    for(let i=line.length-1;i>=0;i--){
      const a=line[i]
      g.lineTo(a.x+a.k*(axis+half(a)),a.y)
    }
    g.closePath();g.fillStyle=color;g.fill()
  }
  for(const a of marks){
    if(a.s<r.s-depth*.45)continue
    if(a.w)line.push({...project(a.s,a.x),width:a.w})
    if(a.w&&a!==marks.at(-1))continue
    if(line.length>1){
      g.globalAlpha=r.n===2?.42:.72
      band(a=>span*a.width/2,0,r.tint)
      g.globalAlpha=1
      for(const sign of [-1,1]){
        band(()=>6*unit,sign*w*.082,'#4e12294c')
        band(()=>1.2*unit,sign*w*.082-4*unit,'#fff4c772')
      }
    }
    line.length=0
  }
  const visible=[]
  function place(s,side,draw){
    const pt=project(s,side)
    if(pt.x>-w*.4&&pt.x<w*1.4&&pt.y<h*1.32&&pt.k>=.14)visible.push({...pt,s,draw})
  }
  const last=Math.min(tr.length+5,r.s+depth*6)
  const spacing=depth*.86
  for(let i=Math.max(0,Math.floor(r.s/spacing)-1);i*spacing<last;i++){
    let s=i*spacing
    for(let sign of [-1,1]){
      const j=sign>0?1:0
      place(s,sign*tr.width*(.84+.25*((i+j)%3)),k=>{
        g.globalAlpha*=clamp((1.02-k)*3,0,1)
        const img=props[(i+j)%2]
        o(0,0,104,17,radial(g,0,0,100,'#612932bd','#5d1b3200'))
        const height=Math.min(288,.43*h/unit)
        g.drawImage(img,-height*.174,-height*.96,height*.348,height)
      })
      place(s,sign*tr.width*.54,()=>{
        b(-2,-39,4,39,vertical(g,-39,39,'#fff8e3','#965733','#f3c08e'))
        o(0,-39,12,12,radial(g,-1,-39,12,'#fff','#ffed95','#ff9d1700'))
        o(0,-39,5,5,'#fffbd9')
      })
    }
    const turn=angleDiff(tr.pose(s+5).rot,tr.pose(s-3).rot)
    if(Math.abs(turn)>.29)place(s,-Math.sign(turn)*tr.width*.61,()=>{
      b(-2,-42,4,42,'#513442')
      rounded(g,-24,-65,48,38,5,'#240f22')
      g.scale(Math.sign(turn),1)
      for(let x of [-14,3])p(`M${x} -58l10 12 -10 12`,null,'#ffec77',6)
    })
  }
  if(tr.length<last)place(tr.length,0,()=>{
    const width=span/unit
    for(let d of [-1,1])b(d*width*.53-5,-189,10,189,horizontal(g,-3,6,...chrome))
    rounded(g,-width*.56,-195,width*1.12,43,5,'#301522')
    g.fillStyle='white';g.font='italic 900 24px sans-serif';g.textAlign='center'
    g.fillText('ARRIVO',0,-165)
    for(let d of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)b(d*(width*.47-i*9),-191+j*9,9,9,'white')
    for(let i=-9;i<9;i++)for(let j=0;j<3;j++)b(i*width/18,-j*8,width/18+.5,8,(i+j)%2?'white':'#1f1120')
  })
  for(let obj of [...r.objects,...r.drops]){
    if(obj.used||obj.s<r.s-depth*.32)continue
    place(obj.s,obj.side,()=>{
      if(obj.type==='bonus'){
        o(0,0,36,9,radial(g,0,0,34,'#571228aa','#0000'))
        g.translate(0,-36+4*Math.sin(r.time*4))
        o(0,0,39,39,radial(g,0,0,38,'#fff9ac','#fffc9900'))
        g.scale(12,12)
      }else{
        g.scale(obj.type==='bridge'?27:18,10)
      }
      drawObject(g,{...obj,rot:-Math.PI/2,x:0,y:0})
    })
  }
  function kart(cpu){
    const s=cpu?r.ai:r.s,side=cpu?r.aiSide:r.side
    if(s<r.s-depth*.25)return
    place(s,side,()=>{
      const jump=cpu?0:r.height
      o(0,0,68,17,radial(g,0,0,67,'#240617d9','#3a0d2288','#340c2100'))
      const skid=cpu?0:clamp(r.v/tr.width,-1,1)
      g.translate(0,-80*jump)
      g.rotate(skid*(drift?.18:.08))
      g.transform(1,0,-skid*(drift?.29:.08),1,0,0)
      const size=104+jump*10
      g.drawImage(cpu?chase.foe:chase.player,-size/2,-size*.87,size,size*.944)
      if(cpu){
        rounded(g,-28,-120,56,24,8,'#251637e8')
        g.font='900 16px sans-serif';g.fillStyle='#ccff52';g.textAlign='center'
        g.fillText('CPU',0,-102)
        p('M-6 -93L6 -93L0 -86Z','#baff39')
      }else if(r.power===1){
        rounded(g,-75,-12,150,15,4,'#dbfff9')
      }else if(r.power===2){
        for(let x of [-18,18])o(x,3,7,17,vertical(g,-12,30,'white','#ffed64','#ff770000'))
      }
    })
  }
  if(r.rival&&!r.cpuTime)kart(true)
  kart(false)
  visible.sort((a,b)=>b.s-a.s)
  for(const item of visible){
    g.save();g.translate(item.x,item.y);g.scale(unit*item.k,unit*item.k)
    g.globalAlpha=clamp((item.k-.14)*9,0,1)
    item.draw(item.k);g.restore()
  }
  for(const a of r.particles){
    const pt=project(a.s,a.side+a.vx*(.46-a.life))
    star(pt.x,pt.y-8*unit,a.life*14*unit,a.color)
  }
  if(r.power===0)b(0,0,w,h,'#73deff24')
  if(r.flash>0)b(0,0,w,h,'#ffffee28')
  g.restore()
}
