const $ = selector => document.querySelector(selector)
const chapters = portfolio.projects
const dialog = $('#popup')
const viewer = $('#viewer')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
let chapter = 3, post = 0
const preview = item => item.poster || (item.src?.endsWith('.webp') ? item.src : item.src ? 'img/post-1.webp' : 'img/client-whu.webp')
const external = 'target="_blank" rel="noopener"'
$('#clients').insertAdjacentHTML('beforeend',portfolio.clients.map(([link,img,name]) =>
  `<a href="${link}" ${link.startsWith("#") ? "" : external}><img src="${img}" alt="${name}" title="${name}"></a>`).join(''))
$('#linked').href = portfolio.linkedin

function popup(html,label) {
  $('#panel').innerHTML = html
  dialog.setAttribute('aria-label',label)
  $('#screen video')?.pause()
  $('#tribute').pause()
  dialog.showModal()
  dialog.scrollTop = 0
}
dialog.querySelector('.close').onclick = () => dialog.close()
dialog.onclose = () => {
  $('#panel').replaceChildren()
  if(location.hash==='#profile') history.replaceState(null,'',location.pathname+location.search)
}
dialog.onclick = e => { if (e.target === dialog || e.target.closest('a')) dialog.close() }
$('#play').onclick = () => popup('<video autoplay playsinline controls src="vid/shoot-bts.mp4" aria-label="Behind the scenes, filmed and edited by Salma Feisal"></video>',"Behind the scenes")
$('.slate').onclick=()=>$('#play').click()
$('#bio').onclick = () => popup(`<h2>Salma Feisal</h2><b>El Maadi, Cairo, Egypt · Arabic & English</b>
<p>I produce matchday and reactive content, illustrations, Arabic copy and short-form video for Premier League audiences across the MENA region.</p>
<h3>Bachelor of Mass Communication</h3>Ahram Canadian University · English Section<br>2021 – 2025 · GPA 3.7 (Excellent)
<p>Major in Radio & Television, minor in Visual Communication.</p><a href="#contact">Let's talk ↗</a>`,'Profile')
const numbers = n => String(n).padStart(2,'0')
function show(i,j=0){
  if(chapter!==i) viewer.scrollTop=0
  chapter=i
  const c=chapters[i]
  $("#story").dataset.id=c.id
  const items=c.items.filter(x=>x.src)
  post=(j+items.length)%items.length
  const item=items[post]
  const video=item.src.endsWith('.mp4')
  const media=document.createElement(video?'video':'img')
  media.src=item.src
  if(video){
    media.controls=true
    media.playsInline=true
    media.muted=true
    media.poster=preview(item)
    media.setAttribute('aria-label',item.alt || c.title)
  }else{
    media.alt=item.alt||c.title
    media.tabIndex=0
    media.style.cursor='zoom-in'
    media.setAttribute('role','button')
    media.onclick=()=>popup(`<img src="${item.src}" alt="">`,media.alt)
    media.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();media.click()}}
  }
  media.onerror=()=>{$('#screen').textContent='Media unavailable. See the post details.'}
  $('#screen').replaceChildren(media)
  $('#count').textContent=(video?'Video ':'Post ')+numbers(post+1)+' / '+numbers(items.length)
  const source=item.url?.includes('instagram')?'Instagram':item.url?.includes('tiktok')?'TikTok':'X'
  const results=i===3&&!post?`<p class="stats">5.1M+ views · 742K likes · 4.2K comments<br>25.3K+ shares · 40.8K reposts</p>Across the farewell reel and three <a href="#salah">Salah posts ↗</a><br>`:''
  $('#story').innerHTML=`<h2>${c.title}</h2>${i===3&&!post?'':'<p>'+c.intro.at(-1)+'</p>'}
  ${item.group?'<small>'+item.group+'</small>':''}${item.caption}${i===0?'<p>'+item.alt+'</p>':''}${results}
  ${item.url?`<a href="${item.url}" ${external}>View on ${source} ↗</a>`:''}
  ${i===12?`<a href="${c.items.at(-1).url}" ${external}> · Full TikTok feed ↗</a>`:''}`
  $('#strip').innerHTML=items.map((x,k)=>`<button aria-label="Post ${k+1}" aria-current="${k===post}"><img src="${preview(x)}" alt=""></button>`).join('')
  const current=$('#strip [aria-current=true]')
  $('#strip').scrollLeft=current.offsetLeft-$('#strip').firstChild.offsetLeft-$('#strip').clientWidth/2+30
  const reaction=['haaland','mustache','pep'][i%3]
  $('#advance').parentNode.style.setProperty('--reaction','url(img/cut-'+reaction+'.webp)')
  $('#advance').textContent='Next → '+chapters[(i+1)%chapters.length].title
}
$('#advance').onclick=()=>{location.hash=chapters[(chapter+1)%chapters.length].id}
$('#prev').onclick=()=>show(chapter,post-1)
$('#next').onclick=()=>show(chapter,post+1)
$('.shuffle').onclick=()=>{
  const images=[...document.querySelectorAll('.fan img')]
  const {src,alt}=images[2]
  images[2].src=images[1].src
  images[2].alt=images[1].alt
  images[1].src=images[0].src
  images[1].alt=images[0].alt
  images[0].src=src
  images[0].alt=alt
  const name=images[2].src.split('ill-')[1].split('.')[0]
  $('.fan a').textContent=name[0].toUpperCase()+name.slice(1)+' ↗'
  $('.fan a').href='#illustrations/'+({cairo:5,oman:1,iraq:3}[name])
  if(motion.matches)images[2].animate([{transform:'translateY(-10%) rotate(7deg)'},{transform:'rotate(-5deg)'}],{duration:320})
}
$('#strip').onclick=e=>{
  const k=[...$('#strip').children].indexOf(e.target.closest('button'))
  if(k>=0){show(chapter,k);viewer.scrollTop=0;$('#strip').children[k].focus({preventScroll:true})}
}
function route(){
  const [hash,number]=location.hash.split('/')
  const i=chapters.findIndex(c=>'#'+c.id===hash)
  if(i>=0){
    $('#tribute').pause()
    if(!viewer.open) viewer.showModal()
    show(i,Math.max(0,parseInt(number)||1)-1)
  }else if(viewer.open) viewer.close()
  if(location.hash==='#profile')$('#bio').click()
}
window.addEventListener('hashchange',route)
document.addEventListener('click',e=>{if(e.target.closest('a')?.getAttribute('href')===location.hash)route()})
viewer.querySelector('.close').onclick=()=>viewer.close()
viewer.onclose=()=>{
  $('#screen').replaceChildren()
  if(chapters.some(c=>location.hash.split('/')[0]==='#'+c.id))history.replaceState(null,'',location.pathname+location.search)
}
viewer.onkeydown=e=>{
  if(e.target.tagName==='VIDEO')return
  if(e.key==='ArrowRight')show(chapter,post+1)
  if(e.key==='ArrowLeft')show(chapter,post-1)
}
route()
new IntersectionObserver(([entry])=>{
  const film=$('#tribute')
  if(entry.intersectionRatio<.4) film?.pause()
  else if(motion.matches&&!dialog.open&&!viewer.open) film?.play().catch(()=>{})
},{threshold:.4}).observe($('#tribute'))
// Place each kick in the gutter between two scenes. Cache the path geometry
// on resize so a scroll frame only needs the position of each section.
const passes = [...document.querySelectorAll('.pass')].map(el => ({
  el, path:el.querySelector('path')
}))
const clamp = x => Math.max(0, Math.min(1,x))
const smooth = x => x*x*(3-2*x)
function layoutPasses(){
  const width=document.documentElement.clientWidth
  for(const pass of passes){
    const {el,path}=pass
    const w=el.clientWidth,h=el.clientHeight
    const kick=el.classList.contains('goal')
    const end=kick ? .22 : el.classList.contains('break') ? .73 : .84
    const d=kick
      ? `M${w*.92} 8 Q${w*.72} ${h*.87} ${w*end} ${h*.52}`
      : el.classList.contains('break')
      ? `M${w*.08} 5 Q${w*.25} ${h*.73} ${w*end} ${h*.52}`
      : `M${w*.095} ${h*.14} C${w*.31} ${-h*.08} ${w*.42} ${h*.84} ${w*.56} ${h*.84} C${w*.65} ${h*.84} ${w*.715} ${h*.23} ${w*end} ${h*.62}`
    const box=el.getBoundingClientRect()
    pass.x=box.left
    pass.y=box.top+scrollY
    pass.phase=-1
    pass.center=pass.y+h/2
    path.setAttribute('d',d)
    const length=path.getTotalLength()
    pass.points=Array.from({length:129},(_,i)=>path.getPointAtLength(length*i/128))

  }
  layoutWidth=width
  coverHeight=cover.offsetHeight
  for(const el of triggers) tops.set(el,el.getBoundingClientRect().top+scrollY)
  buildFlight(width)
  snap()
}
const scenes=[...document.querySelectorAll('.tribute,.prints,.timeline')]
const cover=$('.cover'),fan=$('.fan'),contact=$('#contact')
const triggers=[...passes.map(p=>p.el),...scenes,fan,contact]
const tops=new Map()
let layoutWidth,coverHeight
function update(el,key,value){
  const next=String(Math.round(value*10000)/10000)
  if(el.style.getPropertyValue(key)!==next)el.style.setProperty(key,next)
}
function scrollScene(y,h){
  const progress=(el,range)=>motion.matches?clamp((h+y-tops.get(el))/(h*range)):1
  travel(y,h)
  const reveals=scenes.map(el=>progress(el,.48))
  const fraction=motion.matches?clamp(y/coverHeight):0
  const spread=progress(fan,.55), ring=progress(contact,.47)
  scenes.forEach((el,i)=>update(el,'--reveal',smooth(reveals[i])))
  update(poster,'--scroll',fraction)
  update(fan,'--open',smooth(spread))
  update(ringer,'--ring',smooth(ring))
}

// One continuous route in document space. Boundaries use the existing dotted
// curves. The runs between them stay in the margins and share the endpoints.
const ball=$('.journey .rolling'),spin=ball.querySelector('.spin')
const wake=[...document.querySelectorAll('.journey i')]
const origin=$('.poster .ball'), head=$('.quote img')
const legs=[]
let launch,finish,posterHeight
function buildFlight(width){
  posterHeight=poster.offsetHeight
  const rect=origin.getBoundingClientRect()
  const shift=Number(poster.style.getPropertyValue('--scroll'))||0
  const x=rect.left+rect.width*.675
  const y=rect.top+scrollY-poster.offsetHeight*shift*.1+rect.height*79/185
  const small=width<=760 ? Math.min(44,Math.max(38,width*.108)) : Math.min(58,width*.06)
  const left=Math.max(small/2+3,width*.037,(width-1400)/2),right=width-left
  const large=Math.min(82,Math.max(56,width*.064))
  const top=selector=>$(selector).getBoundingClientRect().top+scrollY
  legs.length=0
  launch={x,y,size:rect.width*.62,time:y-Math.min(170,width*.17),angle:0}
  let prev=launch
  function leg(time,x,y,size,dir,curve=null,peak=0){
    const distance=Math.hypot(x-prev.x,y-prev.y)
    const angle=prev.angle+dir*Math.min(310,distance*72/(size+prev.size))
    const next={time,x,y,size,angle}
    legs.push({from:prev,to:next,curve,peak})
    prev=next
  }
  const clients=top('#clients'),about=top('#about'),work=top('#work')
  const wide=width>760
  leg(clients-(wide?48:6),left,clients-6,small,-1,'launch')
  // Cross under the logos, then return along the torn paper above Salah.
  // Start the first pass after the logos and let it finish during the
  // backstory. The scroll window can be longer than the illustrated seam.
  const firstStart=clients+(wide ? 12 : 94)
  const firstEnd=about+(wide ? 241 : Math.min(280,width*.65))
  const workSpan=wide ? Math.min(246,(work-firstEnd)*.67) : Math.min(237,width*.54)
  for(const [center,edge,dir,start,end] of [
    [about,right,1,firstStart,firstEnd],
    [work,left,-1,work-workSpan,work+workSpan]
  ]){
    leg(start,prev.x,center-26,small,dir)
    leg(end,edge,center+28,small,dir,'cross',Math.max(small,large*.86))
  }
  // Leave enough scroll distance to run down each side on short tablet layouts.
  const span=Math.min(268,Math.max(201,width*.57),
    (passes[1].center-passes[0].center-230)/2,
    (passes[2].center-passes[1].center-230)/2)
  passes.forEach((pass,i)=>{
    pass.start=pass.center-span
    pass.end=pass.center+span
    const dir=i===1?-1:1
    const first=pass.points[0],last=pass.points.at(-1)
    leg(pass.start-52,dir===1?left:right,pass.y-18,small,dir)
    leg(pass.start,pass.x+first.x,pass.y+first.y,small,dir,'enter')
    leg(pass.end,pass.x+last.x,pass.y+last.y,i===2?Math.min(64,Math.max(38,width*.047)):small,dir,pass,large)
    if(i!==2)leg(pass.end+66,dir===1?right:left,pass.y+pass.el.clientHeight+10,small,dir,'exit')
  })
  finish=prev
}
const lerp=(a,b,t)=>a+(b-a)*t
// Ease into a steady glide and coast to a stop. Avoid accelerating all
// the way to the midpoint, where the eye used to lose the ball.
function glide(t){
  const ramp=.16
  if(t<ramp)return t*t/(2*ramp*(1-ramp))
  if(t>1-ramp)return 1-(1-t)**2/(2*ramp*(1-ramp))
  return (t-ramp/2)/(1-ramp)
}
function positionAt(time){
  if(time<=launch.time)return launch
  if(time>=finish.time)return finish
  const {from,to,curve,peak}=legs.find(l=>time<=l.to.time)
  const phase=clamp((time-from.time)/(to.time-from.time))
  const t=curve ? glide(phase) : phase
  let x=lerp(from.x,to.x,t),y=lerp(from.y,to.y,t)
  if(curve?.points){
    const index=Math.min(127,Math.floor(t*128)),mix=t*128-index
    const a=curve.points[index],b=curve.points[index+1]
    x=curve.x+lerp(a.x,b.x,mix)
    y=curve.y+lerp(a.y,b.y,mix)
  }else if(curve==='cross'){
    y-=Math.sin(t*Math.PI*2)*12
  }else if(curve==='launch'){
    y=lerp(from.y,to.y,1-(1-t)**3)
  }else if(curve==='enter'){
    x=lerp(from.x,to.x,t*t)
  }else if(curve==='exit'){
    x=lerp(from.x,to.x,1-(1-t)**2)
  }
  const base=lerp(from.size,to.size,t)
  const size=peak?lerp(base,peak,Math.sin(Math.PI*t)):base
  return {x,y,size,angle:lerp(from.angle,to.angle,t)}
}
function travel(y,h){
  const time=motion.matches?Math.max(launch.time,y+Math.min(launch.time,h*.53)):launch.time
  const pos=positionAt(time)
  // Keep the football attached to the parallax poster until it takes off.
  let placeLaunchOffset=0
  if(time<legs[0].to.time){
    const held=1-clamp((time-launch.time)/(legs[0].to.time-launch.time))
    placeLaunchOffset=posterHeight*.1*clamp(y/coverHeight)*held
  }
  const place=(el,p,scale)=>el.style.transform=`translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%) scale(${scale})`
  place(ball,{x:pos.x,y:pos.y+placeLaunchOffset},pos.size/100)
  spin.setAttribute('transform',`rotate(${pos.angle} 162 79)`)
  const gap=Math.min(...passes.map(p=>Math.max(p.start-time,time-p.end)))
  const tail=clamp((time-launch.time)/80)*clamp((finish.time-time)/120)*smooth(clamp(gap/60))
  // Space the wake by distance on the route so it stays attached at any speed.
  if(tail>0){
    let back=time,point=pos
    wake.forEach((el,i)=>{
      let remaining=i===0 ? pos.size/2+9 : 13
      while(remaining>0 && back>launch.time){
        const step=Math.min(7,back-launch.time)
        const prev=positionAt(back-step)
        const length=Math.hypot(prev.x-point.x,prev.y-point.y)
        back-=step*(length>remaining ? remaining/length : 1)
        point=length>remaining ? positionAt(back) : prev
        remaining-=length
      }
      place(el,point,remaining>0 ? 0 : tail*(1-i*.24))
    })
  }
  if(!tail)wake.forEach(el=>el.style.transform='scale(0)')
  update(origin,'--depart',clamp((time-launch.time)/34))
  passes.forEach((pass,i)=>{
    const phase=motion.matches?clamp((time-pass.start)/(pass.end-pass.start)):1
    if(pass.phase===phase)return
    pass.phase=phase
    const {el}=pass,t=glide(phase)
    const x=positionAt(pass.start+phase*(pass.end-pass.start)).x-pass.x
    el.style.setProperty('--x',x+'px')
    update(el,'--travel',t)
    if(!i)update(head,'--arrival',smooth(clamp((phase-.56)/.44)))
    if(i)update(el,'--hit',smooth(clamp((phase-.72)/.28)))
    if(i===2)update(ball,'--red',motion.matches?smooth(clamp((t-.42)/.51)):0)
  })
}

// Only decorative layers follow the eased position. The browser owns scrolling,
// including momentum, anchor jumps, keyboard navigation and pinch zoom.
const poster=$('.poster'),ringer=$('.ring')
let frame=0,lastTime=0,visualY=0,visualHeight=0
function snap(){
  cancelAnimationFrame(frame)
  frame=0
  visualY=scrollY
  visualHeight=innerHeight
  scrollScene(visualY,visualHeight)
}
function tick(now){
  const dy=scrollY-visualY,dh=innerHeight-visualHeight
  if(!motion.matches || Math.abs(dy)>innerHeight*.75 || Math.abs(dy)+Math.abs(dh)<.4){
    snap()
    return
  }
  const elapsed=Math.max(1,now-lastTime)
  const blend=1-Math.exp(-elapsed/68)
  lastTime=now
  visualY+=dy*blend
  visualHeight+=dh*blend
  scrollScene(visualY,visualHeight)
  frame=requestAnimationFrame(tick)
}
function follow(){
  if(frame || !motion.matches)return
  lastTime=performance.now()-12
  frame=requestAnimationFrame(tick)
}
addEventListener('scroll',follow,{passive:true})
addEventListener('resize',()=>{
  // Collapsing mobile browser bars change height on almost every swipe.
  if(document.documentElement.clientWidth!==layoutWidth)layoutPasses()
  else follow()
})
motion.addEventListener('change',()=>{
  if(!motion.matches)$('#tribute').pause()
  snap()
})
document.fonts.ready.then(layoutPasses)
const geometry=new ResizeObserver(layoutPasses)
for(const section of document.querySelectorAll('main > section, main > footer'))geometry.observe(section)
layoutPasses()


