const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],by=id=>document.getElementById(id)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const glyph=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const names=['Focus Ambient','Ocean Waves','Brook','Fireplace'],files=['focus','ocean','brook','fireplace'],symbols=['focus','waves','brook','fire']
const defaults=[55,22,0,0],values=[...defaults]
const imgs={'night-last.jpg':'img/bean/bean9.jpeg','night-first.jpg':'img/bean/bean10.jpeg'}
const url=file=>imgs[file]
// Waitlist endpoint: paste your Google Apps Script web app URL here (see WAITLIST.md)
const WAITLIST_URL='https://script.google.com/macros/s/AKfycbw3w6KGbi9vG34qntX7XiV8PF2mg_HbDmnkM2LURwRtG8DEvsC3VxaQ2JnrNRe9IZOo/exec'
let ctx,gain,nodes=[],loading,playing=false,waiting=false,revision=0,minutes=0,deadline=0,asleep=false,animation=0
const scene=$('.scene'),still=by('still'),toggles=all('.toggle')
$('.levels').innerHTML=[7,13,9,18,11,6,15,9,5].map((n,i)=>'<i style="height:'+n+'px;animation-delay:-'+(i*0.19)+'s"></i>').join('')
$('.sliders').innerHTML=names.map((name,i)=>'<div class="slider"><label for="sound'+i+'">'+glyph(symbols[i])+name+'</label><input type="range" id="sound'+i+'" min="0" max="100" value="'+defaults[i]+'"><output for="sound'+i+'"></output></div>').join('')
let automatic=true,away=false,blocked=false,fade=null,offTimer,parkTimer,firstTry
const bean=$('.character')
function dock(on){
 if(on===bean.classList.contains('docked'))return
 if(on){bean.classList.add('docked');scene.classList.add('floating')}
 else{bean.classList.remove('docked');scene.classList.remove('floating')}
}
function sync(){
 const standard=values.every((v,i)=>v===defaults[i])
 toggles.forEach((b,i)=>{b.querySelector('use').setAttribute('href',playing?'#pause':'#play');b.querySelector('span').textContent=waiting?'Loading…':(playing?'Pause ':'Play ')+(i||!standard?'mix':'Ambient Tide');b.disabled=waiting})
 bean.setAttribute('aria-label',playing?'Pause mix':'Play mix with Bean')
 $('#description').textContent=values.filter(Boolean).length>2?'Your mix · '+values.filter(Boolean).length+' sounds':names.filter((_,i)=>values[i]).join(' + ')||'Play to restore Ambient Tide'
 if(blocked&&!playing&&!waiting)$('#description').textContent='Tap play to hear Focus Ambient + Ocean Waves';document.body.classList.toggle('playing',playing)
 all('.slider input').forEach((e,i)=>{e.value=values[i];e.style.setProperty('--v',values[i]+'%');e.nextElementSibling.textContent=values[i]+'%';e.setAttribute('aria-valuetext',values[i]+' percent')})
}
function animate(sleep,force=false){
 if(asleep===sleep&&!force)return
 asleep=sleep;const version=++animation
 scene.classList.toggle('settled',sleep);scene.classList.remove('asleep')
 const clip=by(sleep?'night':'morning')
 function stop(){for(const video of all('video')){video.pause();video.classList.remove('show');video.onended=null;video.onplaying=null}}
 function finish(){if(version!==animation)return;still.src=url(sleep?'night-last.jpg':'night-first.jpg');scene.classList.toggle('asleep',sleep);stop();dock(false)}
 stop()
 if(reduce.matches){finish();return}
 clip.muted=true;clip.currentTime=0;clip.onended=finish;clip.onerror=finish
 clip.onplaying=()=>{if(version===animation)clip.classList.add('show')}
 clip.play().catch(finish)
}
async function prepare(){
 const buffers=await Promise.all(files.map(async n=>{const r=await fetch('audio/'+n+'.mp3');if(!r.ok)throw Error('audio');return ctx.decodeAudioData(await r.arrayBuffer())}))
 gain=ctx.createGain();gain.gain.value=0;fade=ctx.createGain();gain.connect(fade);fade.connect(ctx.destination)
 const at=ctx.currentTime+.06
 nodes=buffers.map((buf,i)=>{let src=ctx.createBufferSource(),level=ctx.createGain();src.buffer=buf;src.loop=true;level.gain.value=values[i]/100;src.connect(level);level.connect(gain);src.start(at);return level})
}
function volume(){nodes.forEach((node,i)=>node.gain.setTargetAtTime(values[i]/100,ctx.currentTime,.05))}
function setTimer(){
 deadline=playing&&minutes?Date.now()+minutes*60000:0
 if(playing){let g=gain.gain,t=ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(.84,t+.65);if(minutes){g.setValueAtTime(.84,t+60*minutes-15);g.linearRampToValueAtTime(0,t+60*minutes)}}
 all('[data-time]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.time)===minutes?'true':'false'))
 clock()
}
function clock(){let left=Math.ceil((deadline-Date.now())/1000);if(deadline&&left<=0){pause();$('#remaining').textContent='Your timer ended. Goodnight.';return}
 $('#remaining').textContent=deadline?Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' remaining · Fades out over the last 15 seconds.':minutes?'Starts when you press play.':'Choose a timer or pause whenever you like.'}
function pause(fromScroll=false){ if(!fromScroll){automatic=false;blocked=false}clearTimeout(offTimer);const ticket=++revision;playing=false;waiting=false;deadline=0;if(gain){let t=ctx.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.055);setTimeout(()=>{if(revision===ticket&&!playing)ctx.suspend().catch(()=>{})},380)}animate(false);sync();clock()}
function ramp(to,seconds){
 if(!fade)return
 const t=ctx.currentTime,g=fade.gain
 if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t)
 else {const v=g.value;g.cancelScheduledValues(t);g.setValueAtTime(v,t)}
 g.linearRampToValueAtTime(to,t+seconds)
}
function scrollCheck(){
 const box=scene.getBoundingClientRect(),origin=box.top+window.scrollY
 const start=Math.max(80,origin+box.height*.17-window.innerHeight*.28)
 const next=away?window.scrollY>start*.44:window.scrollY>start
 if(next!==away){
  away=next
  clearTimeout(parkTimer);clearTimeout(offTimer)
  if(away){
   if(automatic){
    animate(false)
    parkTimer=setTimeout(()=>dock(false),10100)
    if(playing){
     ramp(0,9.8)
     offTimer=setTimeout(()=>{if(automatic&&away)pause(true)},9900)
    }else if(waiting){++revision;waiting=false;sync()}
   }
  }else{
   dock(false)
   if(automatic){
    animate(true)
    if(playing)ramp(1,1.7)
    else if(!waiting)startMix(true)
   }
  }
 }
 if(away&&automatic&&box.bottom<box.height*.53&&by('morning').classList.contains('show'))dock(true)
}
function wakeDock(){
 if(automatic&&away&&scene.getBoundingClientRect().bottom<scene.offsetHeight*.53)dock(true)
}
by('morning').addEventListener('playing',wakeDock)
window.addEventListener('scroll',scrollCheck,{passive:true})
window.addEventListener('resize',scrollCheck)
async function startMix(auto=false){
 if(waiting)return
 if(playing)return
 const ticket=++revision;waiting=true;$('#error').textContent='';if(!values.some(Boolean))reset();sync()
 try{
 ctx??=new (window.AudioContext||window.webkitAudioContext)()
 if(ctx.state==='suspended'&&auto){
  waiting=false;blocked=true;sync()
  ctx.resume().then(()=>{if(ticket===revision&&ctx.state==='running'&&!away&&automatic&&!playing&&!waiting)startMix(true)}).catch(()=>{})
  return
 }
 const ready=ctx.resume()
 if(!away)animate(true)
 loading??=prepare()
 await Promise.all([ready,loading])
 if(ctx.state==='suspended')throw Error('blocked')
 if(ticket!==revision)return
 blocked=false;volume();playing=true;waiting=false
 fade.gain.cancelScheduledValues(ctx.currentTime);fade.gain.setValueAtTime(0,ctx.currentTime);ramp(1,auto?2.3:1.2)
 sync();setTimer()
 }catch(e){if(ticket!==revision)return;loading=null;if(auto){blocked=true;waiting=false;sync();return}pause();$('#error').textContent='The mix could not load. Please try again.';$('#description').textContent='Couldn’t start audio. Tap to retry.'}
}
async function toggle(){
 if(waiting)return
 if(playing){pause();return}
 automatic=!away
 return startMix(false)
}
function unlock(e){
 if(blocked&&automatic&&!away&&!playing&&!waiting&&!e.target.closest('button,a,input,summary,dialog'))startMix(false)
}
document.addEventListener('click',unlock)
function reset(){defaults.forEach((v,i)=>values[i]=v);volume();sync()}
all('.toggle,.character').forEach(b=>b.onclick=toggle)
all('.slider input').forEach((e,i)=>e.oninput=()=>{values[i]=+e.value;volume();sync();if(playing&&!values.some(Boolean))pause()})
$('#reset').onclick=reset
all('[data-time]').forEach(b=>b.onclick=()=>{minutes=Number(b.dataset.time);setTimer()})
setInterval(clock,1000);document.addEventListener('visibilitychange',clock)
window.addEventListener('pagehide',()=>{if(playing||waiting)pause()})
$('.theme').onclick=()=>{let d=document.body.classList.toggle('dark');$('.theme').setAttribute('aria-pressed',String(d));$('.theme').innerHTML=glyph(d?'sun':'moon')}
$('#replay').onclick=()=>{window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});if(!away||!automatic)animate(true,true)}
reduce.onchange=()=>{if(reduce.matches)animate(asleep,true)}
sync()
function init(){
 scrollCheck()
 if(!away){animate(true);firstTry=startMix(true)}
 else still.src=url('night-first.jpg')
}
init()
if('IntersectionObserver'in window){let observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('inview');observer.unobserve(e.target)}}));all('.story,.signup,.board').forEach(x=>observer.observe(x))}
const quiet=new Set()
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?quiet.add(e.target):quiet.delete(e.target));document.body.classList.toggle('nodock',quiet.size>0)});all('.board,.signup,.faq,footer,.story article').forEach(x=>io.observe(x))}
function info(title,text){$('dialog h2').textContent=title;$('dialog p').textContent=text;$('dialog').showModal()}
$('#credits').onclick=()=>info('Sound credits','Freesound recordings, edited for looping. All four are CC0.\n\nFocus Ambient · Wandering by Andrewkn\nOcean Waves · Calm ocean waves by SamsterBirdies\nBrook · Stream 1 by richwise\nFireplace · RagingFireplace by kkswinso')
const form=$('.signup form'),statusEl=$('#status')
// Same rule as in waitlist-apps-script.js: the page cannot see the script's answer, so it must not accept more.
const mailOk=v=>/^[a-z0-9][a-z0-9._%+'-]{0,63}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(v)
try{if(localStorage.getItem('beanJoined')){form.hidden=true;statusEl.textContent='You’re on the list. See you at launch!'}}catch{}
form.onsubmit=async e=>{
 e.preventDefault()
 const b=form.querySelector('button'),input=form.querySelector('input[type=email]'),email=input.value.trim()
 if(!mailOk(email)){statusEl.textContent='Check your email address.';return}
 if(!WAITLIST_URL){statusEl.textContent='The waitlist opens very soon. Please try again later.';return}
 b.disabled=true;b.textContent='Joining…';statusEl.textContent=''
 try{
  // Google Apps Script web apps do not send CORS headers, so this is a fire-and-forget POST (no-cors).
  await fetch(WAITLIST_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({email,page:location.hostname,website:form.elements.website.value})})
  try{localStorage.setItem('beanJoined','1')}catch{}
  form.hidden=true;statusEl.textContent='You’re on the list. See you at launch!'
 }catch{statusEl.textContent='Could not save your email. Please try again.'}
 finally{b.disabled=false;b.textContent='Join waitlist'}
}
