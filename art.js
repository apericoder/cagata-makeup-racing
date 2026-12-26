
// Monoposto da copertina, vista di tre quarti.
function posterKart(){
  let c=surface(174,100),{g,path:p,oval:o,box:b,star}=kit(c)
  let ruby='#a21050',f='#ff216a',hi='#ff94b6',dark='#362357'
  o(81,89,77,8,'#180d34bb')
  p('M108 38L151 33L148 45L108 51L108 57L162 55L162 68L138 80H55L27 84L8 76L47 63L56 52L97 48Z',ruby,ink,3)
  p('M115 33L161 27L162 37L119 42Z',f,ink,3)
  p('M120 32L160 27L160 30L123 35Z',hi)
  function wheel(x,y,r){
    o(x-6,y,r+3,r,ink)
    b(x-10,y-r,12,2*r,ink)
    o(x,y,r,r,ink);o(x,y,r-3,r-3,dark)
    o(x+1,y,r-6,r-6,ink);o(x+1,y,r-8,r-8,gold)
    o(x+2,y,r-11,r-11,orangeRed);o(x+2,y,2,2,vanilla)
    p(`M${x-13} ${y-r+3}h12l-6 3h-11Z`,'#79639c')
  }
  const orangeRed='#e44337'
  wheel(43,70,15)
  p('M24 69L56 52L107 46L145 44L141 64L117 80L55 87L23 80Z',f,ink,3)
  p('M84 56L141 47L130 63L80 74Z',ruby)
  p('M88 61L140 50L121 60L135 58L110 70L90 72Z',lemon)
  wheel(144,64,18)
  g.save();g.translate(84,56);g.rotate(.32)
  p('M-16 -23V-40Q-17 -47 -10 -46Q17 -43 16 -28L16 -16Z',ruby,ink,3)
  p('M-13 -21V-42L7 -32V-20Z',f)
  p('M-13 -42Q-7 -50 12 -35Q21 -23 -1 -32Z',hi,ink,1)
  b(-10,-36,4,14,'#ffb3cf')
  b(-21,-25,42,26,ink);b(-18,-23,36,16,gold);b(-12,-23,8,16,vanilla);b(10,-23,6,16,'#e96522')
  p('M-22 -13H22V2L-15 8L-22 4Z',dark,ink,3)
  b(-16,-11,6,14,'#8770b2');b(-5,-11,5,14,'#614482')
  g.restore()
  p('M15 72L41 58L78 54L92 76L70 85L15 83Z',f,ink,3)
  p('M14 74L42 60L77 56L48 63L33 73Z',hi)
  p('M8 77L63 79L80 73L79 85L64 90L6 87Z',ruby,ink,3)
  b(11,80,54,4,gold);b(14,80,32,2,vanilla)
  p('M23 70L32 69L35 75L23 74ZM48 69L69 66L61 74H48Z',vanilla,ink,2)
  p('M44 65L56 59L65 59L55 65Z','#fff')
  wheel(94,78,19)
  b(155,41,17,2,lemon);b(162,48,8,2,pink)
  star(77,32,9);star(28,71,6);star(145,28,5)
  return c
}
function mirror(){
  const c=surface(304,292),{g,box:b,oval:o}=kit(c)
  function frame(n,r,col){
    let w=c.width-n*2,h=c.height-n*2
    b(n+r,n,w-r*2,h,col);b(n,n+r,w,h-r*2,col)
    b(n+4,n+4,w-8,h-8,col)
  }
  frame(0,12,ink);frame(3,10,'#fc7bcb');frame(5,9,'#b52e86')
  frame(8,7,'#671851');frame(23,5,'#ffb040');frame(26,4,ink);frame(29,3,'#7f54cb')
  g.save();g.beginPath();g.rect(30,30,244,232);g.clip()
  for(let i=0;i<15;i++)b(30,30+i*16,244,16,`hsl(${251+i*4} 60% ${37+i*2}%)`)
  g.transform(1,0,-.55,1,86,0)
  for(let x of [30,200]){b(x,30,18,240,'#ffc7f445');b(x+25,30,6,240,'#ffc7f445')}
  g.restore()
  function bulb(x,y){
    o(x,y+1,9,10,ink)
    g.shadowColor='#ff921e';g.shadowBlur=10
    o(x,y,8,8,gold);o(x,y-1,7,7,lemon);g.shadowBlur=0
    o(x,y-2,6,5,'#fffed9');o(x-2,y-3,3,3,'white')
  }
  for(let i=0;i<=9;i++){bulb(17+30*i,16);bulb(17+30*i,276)}
  for(let i=1;i<9;i++){bulb(16,16+i*29);bulb(288,16+i*29)}
  return c
}
function titleArt(){
  const c=surface(242,125),{g,path:p,box:b,star}=kit(c)
  g.translate(2,10);g.transform(1,-.05,-.13,1,13,2)
  const letters={
    C:'3e 7f 73 70 70 70 73 7f 3e',A:'1c 3e 77 77 77 7f 7f 77 77',
    G:'3e 7f 73 70 77 77 73 7f 3e',T:'7f 7f 1c 1c 1c 1c 1c 1c 1c',
    M:'63 77 7f 7f 6b 63 63 63 63',K:'73 77 76 7c 78 7c 76 77 73',
    E:'7f 7f 70 7e 7e 70 70 7f 7f',U:'77 77 77 77 77 77 77 7f 3e',P:'7e 7f 77 77 7f 7e 70 70 70'
  }
  function word(str,y,colors){
    let blocks=[]
    Array.from(str).forEach((ch,i)=>letters[ch].split(' ').forEach((row,j)=>{
      for(let k=0;k<7;k++)if(parseInt(row,16)&(64>>k))blocks.push([i*36+k*4.5,y+j*4.5,j])
    }))
    for(let [pad,drop,col] of [[4,7,ink],[4,2,ink],[2,6,'#672690'],[1,4,'#aa3985'],[1,1,colors[2]],[0,0,null]]){
      for(let [x,v,j] of blocks)b(x-pad,v+drop-pad,5+pad*2,5+pad*2,col||colors[j===0?0:j<6?1:2])
    }
  }
  word('CAGATA',3,['#fff','#fff6cd','#ffd477'])
  word('MAKEUP',49,['#ffd7ed','#ff64ad','#ff216d'])
  p('M7 95H214V117H7Z',gold,ink,3)
  b(7,95,207,3,lemon);b(7,114,207,3,'#f87828')
  for(let x of [7,194])for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)b(x+i*5,96+j*5,5,5,ink)
  g.fillStyle=ink;g.textAlign='center';g.font='13px Rally';g.fillText('LIPSTICK RALLY',110,112,157)
  star(3,44,9);star(212,51,7);star(177,3,5)
  return c
}
function icon(name){
  const c=surface(24),{g,box:b,path:p,oval:o}=kit(c)
  if(name==='flag'){
    p('M2 22L7 3L13 2L17 4L23 3L20 15L14 16L10 14L6 15L4 22Z','#fff',ink,2)
    for(let x=0;x<4;x++)for(let y=0;y<3;y++)if((x+y)%2===0)b(8+x*3-y,3+y*4+(x>1?2:0),3,4,ink)
  }else if(name==='clock'){
    b(9,0,6,4,ink);b(17,4,5,4,ink);o(12,13,9,9,vanilla,ink,2);b(11,6,2,8,ink);b(11,12,6,2,ink)
  }else if(name==='duo'){
    for(let [x,y,f] of [[6,13,'#68f6fc'],[16,10,'#ff79b2']]){
      o(x,y+5,6,4,f,ink,2);o(x,y-3,5,5,f,ink,2);b(x-3,y-4,2,2,'#fff')
    }
  }else if(name==='cup'){
    p('M6 4H2V10L9 14M18 4H22V10L15 14',null,gold,2)
    p('M5 2H19V10L14 15V19H19V22H5V19H10V15L5 10Z',gold);b(6,3,11,3,lemon);b(8,4,2,6,'white')
  }else if(name==='sound'||name==='mute'){
    p('M2 9H6L12 3V21L6 15H2Z','white')
    p(name==='sound'?'M15 8L17 10V14L15 16M18 5L21 8V16L18 19':'M16 9L22 15M16 15L22 9',null,name==='sound'?'white':pink,2)
  }else if(name==='pause'){b(5,4,5,16,'white');b(14,4,5,16,'white')}
  return c
}
