const $=q=>document.querySelector(q)
const home=$('#home'),panel=$('#panel'),game=$('#game'), sky=$('#sky')
let faces,studio
const renderCanvas=$('#studio')
renderCanvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  renderCanvas.hidden=true
  studio=null
  if(race)race.gl=null
})
renderCanvas.addEventListener('webglcontextrestored',()=>{studio=undefined})
function setupStudio(){
  if(studio===undefined){
    try{studio=createStudio(renderCanvas)}
    catch(e){console.warn('Uso la vista Canvas',e.message);studio=null}
  }
  return studio
}
async function loadDiva(){
  const images=await Promise.all(['./diva.webp','./blink.webp'].map(async url=>{
    const img=new Image()
    img.src=url
    await img.decode()
    return img
  }))
  const [normal,blink]=images
  const wink=surface(normal.width)
  const g=wink.getContext('2d')
  g.drawImage(normal,0,0)
  g.beginPath()
  g.ellipse(784,572,112,65,-.13,0,Math.PI*2)
  g.clip()
  g.drawImage(blink,0,0)
  return {normal,blink,wink}
}
const frame=mirror(),kart=posterKart()
function skyline(){
  const h=400,w=Math.round(innerWidth*h/innerHeight)
  sky.width=w;sky.height=h
  const {g,box:b,star}=kit(sky)
  let seed=127
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  let grad=g.createLinearGradient(0,0,0,313)
  ;['#100923','#221043','#502078','#ac398d','#ff717d'].forEach((col,i)=>grad.addColorStop(i/4,col))
  b(0,0,w,h,grad)
  for(let i=0;i<w*.37;i++){
    let x=~~(random()*w),y=~~(random()*247),col=['#ffabe1','#935dcb','#fff2be','#733ea1'][i%4]
    if(i%9) b(x,y,1,1,col)
    else star(x,y,2+random()*3,col)
  }
  for(let j=0;j<2;j++){
    for(let x=-15;x<w;){
      let a=12+~~(random()*26),y=~~(235+j*26+random()*48),col=j?'#21123e':'#542067'
      b(x,y,a,310-y,col)
      if(random()>.5){b(x+4,y-8,a-9,8,col);b(x+7,y-23,1,19,col);b(x+7,y-24,1,2,pink)}
      for(let u=x+3;u<x+a-2;u+=5)for(let v=y+4;v<310;v+=6)
        if(random()>.55)b(u,v,2,3,['#ff69a7','#a948b1','#ffbc78','#783688'][~~(random()*4)])
      x+=a+~~(random()*4)
    }
  }
  grad=g.createLinearGradient(0,310,0,h);grad.addColorStop(0,'#361051');grad.addColorStop(1,'#110926')
  b(0,310,w,90,grad)
  g.strokeStyle='#7d2889';g.lineWidth=.85;g.beginPath()
  for(let x=-w;x<=w;x+=47){g.moveTo(w/2+x*.12,310);g.lineTo(w/2+x,400)}
  g.stroke()
  for(let y of [310,313,317,323,332,345,364,391])b(0,y,w,1,y===310?'#ff579f':'#822684')
}
function cover(){
  const c=surface(720,680),{g,box:b,star}=kit(c)
  g.scale(2,2)
  g.imageSmoothingQuality='high'
  g.drawImage(frame,40,1)
  g.drawImage(faces.wink,72,24,240,240)
  for(let [x,y,r] of [[34,51,13],[351,135,9],[29,195,7],[59,229,13],[308,224,10],[323,302,6],[12,257,4],[119,116,6],[280,90,7]])
    star(x,y,r, y%2?'#ffec6e':'white')
  g.save();g.translate(336,0);g.scale(-1,1)
  for(let i=0;i<5;i++)b(3+i*8,287+i*8,160,3,i%2?pink:lemon)
  g.restore()
  g.imageSmoothingEnabled=false;g.drawImage(kart,8,212,220,126)
  $('#poster').append(c)
}
function read(k){try{return localStorage.getItem('cm-'+k)}catch{return null}}
function save(k,v){try{localStorage.setItem('cm-'+k,v)}catch{}}
let mute=read('mute')==='1',audioCtx
function audioIcons(){
  for(let id of ['audio','sound']){
    let el=$('#'+id)
    el.replaceChildren(icon(mute?'mute':'sound'));el.ariaLabel=mute?'Attiva audio':'Disattiva audio'
    el.onclick=()=>{mute=!mute;save('mute',+mute);audioIcons();beep(680)}
  }
}
function beep(hz,len=.1,type='square',end=hz*.65){
  if(mute||!window.AudioContext)return
  const a=audioCtx??=new AudioContext(), t=a.currentTime
  if(a.state==='suspended')a.resume()
  let osc=a.createOscillator(),vol=a.createGain()
  osc.type=type;osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(end,t+len)
  vol.gain.value=.055;vol.gain.exponentialRampToValueAtTime(.0001,t+len)
  osc.connect(vol).connect(a.destination);osc.start();osc.stop(t+len)
}
function record(){
  $('#record').replaceChildren(icon('cup'),'Record '+(read('best')??'--'))
}
function init(){
  skyline();cover();record();audioIcons()
  addEventListener('resize',skyline)
  $('h1').append(titleArt())
  ;['flag','clock','duo'].forEach((n,i)=>document.querySelectorAll('nav button')[i].prepend(icon(n)))
  $('#pause').append(icon('pause'))
  home.hidden=false
}
Promise.all([document.fonts.load('13px Rally').catch(()=>{}),loadDiva().catch(()=>({
  normal:portrait('normal',3),blink:portrait('blink',3),wink:portrait('wink',3)
}))]).then(([,portraits])=>{
  faces=portraits
  init()
})

let mode='rally',index=0,turn=0,drivers=[],race=null,paused=false
let level=0,rival=read('cpu')!=='0',tint=0,chase=read('camera')!=='alto'
let keys=new Set(),pointers=new Map()
const driveButtons=[...document.querySelectorAll('#controls button')]
const screenCanvas=$('#screen'),msg=$('#message')
const modes={rally:'Rally completo',single:'Prova singola',versus:'1 vs 1'}
const button=(id,label,style='')=>`<button id="${id}" class="${style}">${label}</button>`
const back=button('back','Indietro','back')
function modal(title,content,actions){
  panel.innerHTML=`<h2 id="heading">${title}</h2>`+content
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  for(let id in actions)$('#'+id).onclick=actions[id]
  panel.oncancel=e=>{e.preventDefault();(actions.back||actions.resume||actions.menu)?.()}
  const primary=panel.querySelector('.yellow')||panel.querySelector('button')
  primary?.focus({preventScroll:true})
}
function menu(){
  panel.close();game.hidden=true;home.hidden=false
  $('header').hidden=$('footer').hidden=false
  race=null;paused=false;drivers=[];clearInput();record()
}
for(let id in modes)$('#'+id).onclick=()=>{
  mode=id;index=0;turn=0;drivers=[newDriver()]
  if(mode==='versus')drivers.push(newDriver())
  mode==='single'?choose():settings()
}
function choose(){
  let acts={back:menu},html=''
  trials.forEach((v,i)=>{
    html+=button('tr'+i,(i+1)+'  '+v.name,'big '+(i%2?'purple':'red'))
    acts['tr'+i]=()=>{index=i;settings()}
  })
  modal('Prova singola',html+back,acts)
}
function settings(){
  const tr=trials[index]
  let html=mode==='versus'?'<p>Due piloti, quattro prove a testa. Passatevi il telefono a ogni tappa. Vince il voto più alto!</p>':
    mode==='single'?'<h3>'+tr.zone+'</h3>':'<p>Quattro prove, un solo viso. Ogni sbavatura resta fino allo specchio finale!</p>'
  html+=`<h3>Difficoltà</h3><div class="row">${['Pista asciutta','Brivido','Caos'].map((v,i)=>button('diff'+i,v,i===level?'selected':'')).join('')}</div>
    ${button('rival','Tarocco • CPU '+(rival?'ON':'OFF'))}
    ${button('camera',chase?'Vista da dietro':'Vista dall’alto')}
    <span class="small">Record ${modes[mode]} ${read('best-'+(mode==='single'?index:mode))??'--'}</span>
    ${button('next','Continua','big yellow')}${back}`
  const actions={back:mode==='single'?choose:menu,next:brief,rival:()=>{rival=!rival;save('cpu',+rival);settings();$('#rival').focus()}}
  actions.camera=()=>{chase=!chase;save('camera',chase?'dietro':'alto');settings();$('#camera').focus()}
  for(let i=0;i<3;i++)actions['diff'+i]=()=>{level=i;settings();$('#diff'+i).focus()}
  modal(mode==='single'?tr.name:modes[mode],html,actions)
}
function brief(){
  const tr=trials[index]
  const lead=mode==='versus'?'Pilota '+(turn+1)+' / ':''
  const color=`<h3>Colore rossetto</h3><div class="row swatches">${tints.map((f,i)=>`<button id="col${i}" style="--tint:${f}" aria-label="${['Rosso','Fucsia','Corallo','Prugna'][i]}" aria-pressed="${tint===i}">${tint===i?'★':''}</button>`).join('')}</div>`
  let actions={next:start}
  if(!turn&&(index===0||mode==='single'))actions.back=settings
  if(!index)tints.forEach((_,i)=>actions['col'+i]=()=>{tint=i;brief();$('#col'+i).focus()})
  modal(tr.name,`<h3>${lead}Prova ${index+1}/4 • ${tr.zone}</h3>
    <canvas id="preview" width="480" height="480" style="width:min(43vw,22vh);margin:auto;background:#573694;border-radius:12px"></canvas>
    <p>${tr.tip}</p>${index?'':color}
    <p>Accelera da sola! Usa le frecce per sterzare. Tieni Drift o spazio in curva e rilascia per scattare.</p>
    ${button('next','Parti!','big yellow')}${actions.back?back:''}`,actions)
  const g=$('#preview').getContext('2d')
  g.scale(2,2)
  g.drawImage(faces.normal,0,0,240,240);makeup(g,drivers[turn])
  g.lineWidth=tr.width;g.strokeStyle='#ffde32';g.stroke(routes[index].route)
  g.lineWidth=1.6;g.strokeStyle=ink;g.setLineDash([3,3]);g.stroke(routes[index].route)
}
$('#help').onclick=()=>modal('Come si gioca',`
  <p>Segui la pista e batti il Rossetto Tarocco. Il kart accelera e segue le curve. Sterza per centrare la linea. Drift rallenta, stringe la curva e ti protegge quando appare un avviso.</p>
  <h3>Occhio alla pelle</h3>
  <p>Salta sui brufoletti a freccia. Evita i nei scuri e la crema azzurra. Sui pori si balla! Il Tarocco ti spinge e perde crema, ma non colora.</p>
  <h3>Bonus a contatto</h3>
  <p><b style="color:#39eaff">❄ Botox Express</b> congela gli imprevisti.<br><b style="color:#91ff7e">◆ Salvietta</b> cancella ogni traccia, anche quella buona!<br><b style="color:#ffeb61">✦ Glitter Bomb</b> allarga la scia e dà il turbo.</p>
  <h3>Tastiera</h3>
  <p>Frecce o A/D per sterzare, spazio per il drift, P o Esc per la pausa, M per l’audio.</p>
  ${button('back','Ho capito','big yellow')}`,{back:menu})
function resizeRoad(){
  const scale=Math.min(chase?1.35:2,devicePixelRatio)
  screenCanvas.width=Math.round(screenCanvas.clientWidth*scale)
  screenCanvas.height=Math.round(screenCanvas.clientHeight*scale)
  if(race)drawRace(screenCanvas,race,false)
}
addEventListener('resize',()=>{if(!game.hidden)resizeRoad()})
function start(){
  panel.close();clearInput()
  home.hidden=$('header').hidden=$('footer').hidden=true
  game.hidden=false
  race=startRace(index,drivers[turn],level,rival,tint)
  game.classList.toggle('chase',chase)
  renderCanvas.hidden=true
  if(chase)prepareChase(race)
  else{
    race.sprite=vehicle(index,false,race.tint)
    race.foe=vehicle(0,true)
  }
  resizeRoad()
  $('#stage').textContent=(mode==='versus'?'P'+(turn+1)+' ':'')+trials[index].name
  paused=false
  lastTick=performance.now()
  requestAnimationFrame(loop)
}
function pause(){
  if(!race||paused||race.finish)return
  paused=true;clearInput()
  modal('Pausa',`<h3>${trials[index].name}</h3><p>${trials[index].tip}</p>${button('resume','Riprendi','big yellow')}${button('menu','Esci dal rally','red')}`,{
    resume:()=>{panel.close();paused=false;lastTick=performance.now()},
    menu:()=>modal('Vuoi uscire?',`<p>Il trucco di questa partita andrà perso.</p>${button('back','Torna alla pausa','yellow')}${button('menu','Esci','red')}`,{menu,back:()=>{paused=false;pause()}})
  })
}
$('#pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',()=>{clearInput();pause()})
function held(name){return keys.has(name)||[...pointers.values()].includes(name)}
function inputs(){
  for(let el of driveButtons)el.classList.toggle('down',held(el.dataset.key))
}
function clearInput(){keys.clear();pointers.clear();inputs()}
for(let el of driveButtons){
  el.onpointerdown=e=>{
    e.preventDefault();el.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,el.dataset.key);inputs()
  }
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{pointers.delete(e.pointerId);inputs()}
}
const mapping={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'drift'}
document.addEventListener('keydown',e=>{
  if(e.code==='KeyM'&&!e.repeat){$('#audio').click();return}
  if(e.code==='KeyP'&&!e.repeat&&paused&&$('#resume')){$('#resume').click();return}
  if(!panel.open&&race){
    if(['Escape','KeyP'].includes(e.code)&&!e.repeat){e.preventDefault();pause()}
    if(mapping[e.code]){e.preventDefault();keys.add(mapping[e.code]);inputs()}
    return
  }
  let list=[...document.querySelectorAll(panel.open?'dialog button':'nav button')]
  let idx=list.indexOf(document.activeElement)
  if(e.key.startsWith('Arrow')){
    e.preventDefault()
    const delta=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1
    list[(idx<0?(delta>0?0:list.length-1):(idx+delta+list.length)%list.length)]?.focus()
  }
  if(e.code==='Enter'&&document.activeElement===document.body){e.preventDefault();list[0]?.click()}
})
document.addEventListener('keyup',e=>{keys.delete(mapping[e.code]);inputs()})
document.addEventListener('click',e=>{if(e.target.closest('button:not([data-key])'))beep(540,.07)})
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('gesturestart',e=>e.preventDefault())
let lastTick=0
function timeLabel(seconds){
  return seconds.toFixed(1).replace('.',',')+' s'
}
function loop(now){
  if(!race)return
  let dt=clamp((now-lastTick)/1000,0,.1)
  if(!paused&&race.gl&&!race.finish){
    race.samples=(race.samples||0)+1
    race.elapsed=(race.elapsed||0)+dt
    if(race.samples===30){
      if(race.elapsed>1.05)race.gl.reduce()
      race.samples=race.elapsed=0
    }
  }
  lastTick=now
  if(!paused){
    const r=race,drift=held('drift'),steer=+held('right')-held('left')
    while(dt>0){
      const step=Math.min(dt,1/90)
      tickRace(r,step,steer,drift);dt-=step
    }
    drawRace(screenCanvas,r,drift)
    $('#timer').textContent=timeLabel(r.time)
    $('#position').hidden=!r.rival||!!r.finish||!!r.intro
    if(r.rival){
      const margin=r.gap<.05?'Testa a testa':(r.s>=r.ai?'Vantaggio ':'Ritardo ')+timeLabel(r.gap)
      $('#position').textContent=(r.s>=r.ai?'1°':'2°')+' / 2   '+margin
    }
    msg.className=r.intro?'go':r.warning&&!r.finish?'warn':''
    let alert=r.warning||(r.notice>0?r.text:r.power>=0?effects[r.power]+' '+Math.ceil(r.ttl):'')
    if(!alert&&r.n===3&&r.s>r.tr.length/2-36&&r.s<r.tr.length/2-18)alert='Centra la rampa!'
    if(!alert&&r.n===1&&r.s>r.tr.length-15)alert='Codina! Drift!'
    msg.textContent=r.finish?(r.rival?(r.cpuTime?'Vince il Tarocco!':'Hai vinto!'):'Traguardo!'):r.intro?Math.ceil(r.intro):r.time<.5?'Via!':alert
    if(r.finish>2.65){endStage();return}
  }
  requestAnimationFrame(loop)
}

function endStage(){
  clearInput()
  const current=race
  race=null
  const stats=measure(drivers[turn])
  let done=mode==='single'||(index===3&&turn===drivers.length-1)
  if(done){results();return}
  let label=mode==='versus'?'Pilota '+(turn+1):'Prova '+(index+1)+'/4'
  turn=(turn+1)%drivers.length
  if(!turn)index++
  const handover=mode==='versus'?'Passa il telefono al pilota '+(turn+1):'Prossima prova'
  modal(label,`<h3>${current.tr.name} • ${timeLabel(current.time)}</h3>
    <p>Voto provvisorio ${stats.score}/100<br>Precisione ${stats.precision}% • Copertura ${stats.coverage}%</p>
    ${rival?'<p>'+ (current.ai<current.tr.length?'Hai battuto il Tarocco!':'Il Tarocco è arrivato prima!')+'</p>':''}
    <p>${handover}</p>${button('next',trials[index].name,'big yellow')}`,{next:brief})
}
function polaroid(stats){
  let c=surface(800*stats.length,955),{g,box:b,star}=kit(c)
  b(0,0,c.width,c.height,'#fff6df')
  drivers.forEach((driver,i)=>{
    g.save();g.translate(800*i,0)
    b(36,36,728,728,ink)
    g.save();g.translate(112,104);g.scale(2.4,2.4)
    scene(g,{driver,finish:true},'wink')
    star(33,39,9);star(204,182,7);star(193,50,5,lemon)
    g.restore()
    g.textAlign='center';g.fillStyle=ink
    g.font='38px Rally';g.fillText((stats.length>1?'P'+(i+1)+' • ':'')+stats[i].score+'/100',400,824)
    g.fillStyle='#be1451';g.font='27px Rally';g.fillText(stats[i].badge,400,874)
    g.fillStyle=ink;g.font='17px Rally';g.fillText('CAGATA MAKEUP - LIPSTICK RALLY',400,922)
    g.restore()
  })
  return c
}
function results(){
  const stats=drivers.map(measure)
  const score=Math.max(...stats.map(s=>s.score))
  const pic=polaroid(stats)
  let title='Voto '+score+'/100'
  if(stats.length===2)title=stats[0].score===stats[1].score?'Pareggio!':'Vince il pilota '+(stats[0].score===score?1:2)
  if(rival&&stats.length===1){
    const delta=2*drivers[0].passes-(mode==='single'?1:4)
    title=delta>0?'Hai vinto!':delta<0?'Vince il Tarocco':'Pari col Tarocco'
  }
  let key='best-'+(mode==='single'?index:mode)
  const best=score>Number(read(key)||-1)
  if(best)save(key,score)
  if(score>Number(read('best')||-1))save('best',score)
  const line=score>=85?'Gli specchi chiedono il bis!':score>=65?'Da lontano è alta moda. Da molto lontano.':'La diva ha appena licenziato lo specchio.'
  modal(title,`<div id="print"></div><h3>${best?'Nuovo record! ':''}${line}</h3>
    ${stats.map((s,i)=>`<p>${stats.length>1?'P'+(i+1)+' • ':''}${s.precision}% precisione · ${s.coverage}% copertura<br>${timeLabel(s.seconds)} · ${s.badge} ${s.bonus>0?'+':''}${s.bonus||''}${rival?' · Tu '+drivers[i].passes+' - '+((mode==='single'?1:4)-drivers[i].passes)+' CPU':''}</p>`).join('')}
    ${button('download','Scarica Polaroid','big yellow')}${button('menu','Menu principale','purple')}`,{
      menu,download:()=>{
        const a=document.createElement('a')
        a.href=pic.toDataURL();a.download='lipstick-rally'+(stats.length===2?'-duello':'')+'.png';a.click()
      }
    })
  pic.className='photo';$('#print').append(pic)
}

if('serviceWorker' in navigator&&window.isSecureContext){
  navigator.serviceWorker.register('./sw.js').catch(()=>{ $('#record').title='Modalità offline non disponibile' })
}
