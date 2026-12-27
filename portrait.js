const ink='#1c1036', wine='#601744', skin='#ffb184', light='#ffce96', shade='#eb7066',
  gold='#ffb32e', lemon='#ffeb61', vanilla='#fff7bd', pink='#ff347f', violet='#7032ab'
function surface(w,h=w){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
}
function kit(c){
  const g=c.getContext('2d')
  function path(d,f,s,w=2){
    let p=new Path2D(d)
    if(f){g.fillStyle=f;g.fill(p)}
    if(s){g.lineJoin='round';g.lineCap='round';g.lineWidth=w;g.strokeStyle=s;g.stroke(p)}
  }
  function box(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
  function oval(x,y,a,b,f,s,w=1){
    g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fillStyle=f;g.fill()
    if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke()}
  }
  function star(x,y,r,f='#fff'){
    path(`M${x} ${y-r}l${r*.22} ${r*.78} ${r*.65} ${r*.22} -${r*.65} ${r*.22} -${r*.22} ${r*.78} -${r*.22} -${r*.78} -${r*.65} -${r*.22} ${r*.65} -${r*.22}Z`,f)
  }
  function both(fn){
    g.save();fn(false);g.translate(240,0);g.scale(-1,1);fn(true);g.restore()
  }
  return {g,path,box,oval,star,both}
}
// Coordinate condivise con le prove e con la stampa.
function portrait(pose='normal',scale=1){
  let c=surface(240*scale),{g,path:p,oval:o,both,star}=kit(c)
  g.scale(scale,scale)
  let orange='#f17b28',caramel='#a73933',lip='#cc2458'
  p('M44 237Q-6 235 12 188Q-8 168 17 141Q-4 125 23 95Q6 48 59 38Q82 -6 133 9Q193 -7 210 59Q237 69 222 112Q249 141 223 160Q246 172 227 195Q250 229 193 239Z',gold,ink,4)
  both(()=>{
    p('M50 86Q-6 119 27 143Q5 167 20 182Q20 164 43 159Q-4 204 30 218Q21 194 74 185Z',lemon)
    p('M53 109Q8 135 38 143Q13 136 30 119ZM48 160Q13 191 40 209L32 197Q34 177 64 174L93 204L34 232L96 232L84 144Z',caramel)
    p('M40 143Q9 158 18 174Q19 157 40 154ZM36 180L20 200L25 210L26 199Z',vanilla)
    p('M42 126Q25 123 34 145Q39 163 54 160L56 132Z',shade,ink,2)
    p('M37 134Q44 130 45 147L40 141Z',wine)
  })
  p('M98 178L94 209L38 229L22 244H219L193 226L146 210L141 179Z',skin,ink,3)
  p('M96 200L95 212L116 229L144 208L140 193Z',shade)
  p('M95 208L120 219L144 210L144 195L97 191Z',wine)
  both(()=>{
    p('M98 242L72 205L75 216L46 201L50 214L20 208L29 219L6 218L16 227L-4 232V244Z',pink,ink,3)
    p('M7 231L39 229L29 219L65 229L55 214L90 242H68L58 236L61 241Z','#ff86ab')
    p('M15 242L37 233L31 241L54 239L55 243Z','#961052')
  })
  p('M91 211Q120 235 149 211L143 222Q120 243 97 222Z',ink)
  o(120,232,7,7,gold,ink,2);star(119,230,5)
  p('M43 91Q45 33 120 31Q193 29 197 99L191 139Q190 171 169 186L138 208Q121 217 102 208L71 186Q50 171 49 140Z',shade,ink,3)
  p('M53 96L69 63L153 45L184 85Q191 164 167 181L134 206Q120 213 103 203L74 181Q53 162 53 130Z',skin)
  p('M60 92L149 47L178 84L160 79L153 88L132 92L125 118L134 146L122 153L107 149L114 139L107 105L96 94L72 91Z',light)
  p('M56 108Q44 55 145 38L181 59L190 106L154 68Q134 95 81 92L59 102Z',shade)
  both(right=>{
    o(78,147,19,10,'#ff907a')
    p('M59 141L69 138L86 140L73 143L62 145Z','#ffdaab')
    for(let i=0;i<4;i++)p('M'+(63+i*6)+' 151l3 -4',null,'#e96567',1.5)
    let closed=pose==='blink'||(right&&pose==='wink')
    p('M52 106Q77 79 105 110L108 125Q79 110 64 127Z','#ea6577')
    p('M54 103Q84 89 105 116L91 117L70 122Z','#b34684')
    p('M54 105L74 102L93 108L75 109Z','#ff99bb')
    p('M55 96L69 84L81 84L105 94Q109 99 104 99L74 90Z',caramel,ink,1.8)
    if(!closed){
      p('M59 112Q88 100 105 124Q85 134 68 125Z','#fff7db',ink,2)
      o(85,118,11,11,'#22cbd4',ink,2);o(86,116,7,9,ink)
      o(82,114,3,3,'white');o(90,122,1.5,1.5,'white')
      p('M72 127L64 130L68 125L60 126L66 122Z',ink)
    }
    let lash=closed?'M106 119Q91 112 72 115L51 105L57 114L48 113L56 119L50 121L64 124Q88 116 106 122Z':'M107 126Q89 104 67 117L69 125L56 119L50 112L59 113L49 104L64 109L59 101L73 107Q95 104 107 126Z'
    p(lash,ink,ink,1)
    if(closed)p('M62 120L54 128L70 121L66 127L81 118Z',ink)
    p('M81 134L97 131L88 134Z','#bb485e')
    o(42,172,11,17,ink);o(42,172,9,15,gold);o(42,172,6,12,caramel)
    p('M33 176Q31 165 38 161L35 170V178Z',vanilla)
    o(43,155,6,6,gold,ink,2);star(42,154,5)
  })
  p('M120 121L119 140L112 145L118 149L129 146L125 141Z',shade)
  p('M108 146Q109 152 116 151M132 146Q132 152 125 151',null,caramel,1.6)
  o(118,143,4,2,'#fff0bd')
  o(164,159,2.4,2.4,ink)
  p('M81 171Q91 174 106 166Q114 162 120 168Q126 162 134 166Q150 173 159 171Q151 179 143 187Q120 207 97 187Z','#f46773',wine,2)
  p('M82 171Q116 176 120 173Q141 176 158 171Q122 204 82 171',wine,ink,1.5)
  p('M94 174Q120 178 146 174L137 180Q120 184 102 180Z','#fffbe1')
  p('M98 187L120 191L144 186Q122 204 98 187',lip)
  p('M108 190L121 191L127 190L124 193L113 193Z','#ffc7b6')
  // Frangia scolpita.
  p('M49 139Q38 124 43 96Q12 99 26 64Q41 36 66 36Q95 -2 137 16Q188 -9 207 51Q236 75 211 115L195 132L190 103Q162 91 151 57Q119 93 66 83Q46 100 49 139Z',gold,ink,3)
  p('M47 111Q66 90 61 74Q117 87 154 44Q154 75 192 97L197 126L190 103Q164 93 151 60Q119 95 67 84Z',orange)
  p('M28 80Q27 48 70 40Q92 6 135 19Q108 20 86 44Q139 1 173 21Q189 28 193 43Q166 22 150 31Q141 63 83 70Q107 64 119 50Q64 76 48 62Z',lemon)
  p('M44 52L67 45L78 43L97 25L115 22L98 31L93 39L112 32L92 49L69 52L58 57L60 52L36 66Z',vanilla)
  p('M158 38Q195 32 207 69Q200 47 209 61Q225 80 202 108L204 84Q186 85 169 54Q187 72 195 69Z',lemon)
  p('M169 39L184 43L196 55L184 49L192 60L175 46Z',vanilla)
  p('M43 94Q57 81 48 70M100 78Q140 67 151 45M194 87L201 96L197 112',null,caramel,2)
  star(66,50,9);star(175,46,5);star(200,177,7)
  return c
}
