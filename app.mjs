import {mode,labels,drawInstrument} from './views.mjs'
let view='piano',viewPatch,viewIndex=0,currentEntry
const overlay=new Audio()
let overlayURL

'use strict'
const $=id=>document.getElementById(id)
const audio=new Audio(), canvas=$('piano'),ctx=canvas.getContext('2d'),sky=$('bg').getContext('2d')
const fmt=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
const label=n=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]+(Math.floor(n/12)-1)
let W,H,Y,K,U,list=[],piece,prev=-1
const colors=['#a5caff','#ffda97'],held=new Map()
function grad(c,y,z,rows){const g=c.createLinearGradient(0,y,0,z);rows.forEach(([p,s])=>g.addColorStop(p,s));return g}
function landscape(){
 let state=4371
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const c=sky
 c.fillStyle=grad(c,0,Y,[[0,'#080c21'],[.39,'#242755'],[.69,'#604888'],[.86,'#cb8093'],[1,'#eea370']])
 c.fillRect(0,0,W,H)
 const glow=c.createRadialGradient(.72*W,Y,0,.72*W,Y,.65*W)
 glow.addColorStop(0,'#ffb0685c');glow.addColorStop(1,'#5d487900')
 c.fillStyle=glow;c.fillRect(0,0,W,Y)
 for(let i=0;i<W*Y/1450;i++){
   const x=rnd()*W,y=rnd()*Y*.86,r=.2+rnd()**4*1.18
   c.fillStyle='rgba(249,239,211,'+(.14+.69*rnd())+')'
   c.beginPath();c.arc(x,y,r,0,7);c.fill()
   if(r>1.22){c.fillRect(x-.4,y-3.6,.8,7.2);c.fillRect(x-3.6,y-.4,7.2,.8)}
 }
 for(let j=0;j<3;j++){
   c.fillStyle=['#584372','#372f57','#24213f'][j];c.beginPath();c.moveTo(0,Y)
   let y=0
   for(let x=0;x<W+10;x+=5){
     y=y*.92+(rnd()-.51)*.013
     c.lineTo(x,Y*(.823+.048*j+y+.028*Math.sin(x/W*17+j)+.032*Math.sin(x/W*32+j)+.023*Math.sin(x/W*5)))
   }
   c.lineTo(W+10,Y);c.fill()
 }
 for(let j=0;j<3;j++){
   const wall=['#29213c','#191831','#111127'][j]
   for(let x=0;x<W;){
     const w=6+Math.floor(rnd()*(12+j*10)),f=x/W
     const tower=Math.exp(-(((f-.787)*14)**2))+.62*Math.exp(-(((f-.18)*19)**2))
     const h=Y*(.026+(.037+.018*(2-j))*rnd()+.18*tower*rnd()**2)
     c.fillStyle=wall;c.fillRect(x,Y-h,w,h+1)
     if(h>Y*.14){c.fillRect(x+w*.2,Y-h-5,w*.56,6);c.fillRect(x+w*.45,Y-h-14,1,13)}
     for(let u=x+3;u<x+w-2;u+=4)for(let z=Y-h+4;z<Y;z+=5)if(rnd()>.66){c.fillStyle='rgba(255,201,141,'+(.13+.65*rnd())+')';c.fillRect(u,z,1.6,1.2)}
     x+=w-.3
   }
 }
 c.fillStyle=grad(c,Y*.86,Y,[[0,'#0d0d2400'],[1,'#0b0b20c9']]);c.fillRect(0,Y*.86,W,Y*.14)
 for(const k of list)if(k.n%12===0){c.fillStyle='#ffffff0a';c.fillRect(k.x,Y*.39,1,Y*.61)}
}
function resize(){
 const r=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1)
 W=r.width;H=r.height;K=view==='piano'?Math.min(H*.33,Math.max(85,Math.min(W*.121,196))):Math.min(H*.36,Math.max(130,Math.min(W*.18,210)));Y=H-K;U=W/52
 for(const c of [ctx,sky]){c.canvas.width=Math.round(W*d);c.canvas.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0)}
 $('legend').style.bottom=(K+20)+'px'
 let j=0;list=[]
 for(let n=21;n<=108;n++){
   const b=[1,3,6,8,10].includes(n%12),w=U*(b?.62:1)
   list.push({n,b,x:j*U-(b?w/2:0),w,h:K*(b?.615:1)})
   if(!b)j++
 }
 landscape();prev=-1;draw()
}
function box(x,y,w,h,r,fill){
 ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,Math.max(0,w),Math.max(.1,h),r);ctx.fill()
}
function draw(){
 const t=audio.currentTime
 if(t===prev||!W||!piece)return
 prev=t;ctx.clearRect(0,0,W,H)
 const lines=currentEntry?.lyrics||[]
 const lyric=lines.find(([a,b])=>t>=a-.08&&t<b+.17)?.[2]||(lines.length&&t<lines[0][0]?'Vocals enter at '+fmt(lines[0][0]):'')
 if($('lyrics').textContent!==lyric)$('lyrics').textContent=lyric
 if(overlayURL&&!audio.paused&&Math.abs(overlay.currentTime-t)>.15&&t<overlay.duration){overlay.currentTime=t;if(overlay.paused)overlay.play().catch(()=>{})}
 const active=new Map(),top=Math.min(Y*.49,Math.max(78,$('by').getBoundingClientRect().bottom+15)),height=Y-top,px=height/4.7
 ctx.save();ctx.beginPath();ctx.rect(0,top,W,height);ctx.clip()
 for(const [a,b,n,h,v] of piece.notes){
   if(a>t+4.9)break
   if(b<t-.29)continue
   const k=list[n-21],x=k.x+k.w/2,w=Math.max(3,k.w*.77),y=Y-(b-t)*px,hh=Math.max(5,(b-a)*px-2)
   const c=colors[h]
   if(a<=t&&t<=b)active.set(n,h)
   if(b>t){
     ctx.globalAlpha=Math.min(1,Math.max(0,(y+hh-top)/58))
     ctx.shadowColor=c;ctx.shadowBlur=10
     box(x-w/2,y,w,hh,Math.min(5,w/2),grad(ctx,y,y+hh,[[0,c+'be'],[1,c]]))
     ctx.shadowBlur=0;box(x-w/2+1,y+2,Math.max(.65,w*.09),hh-4,1,'#ffffff78')
     ctx.globalAlpha=1
   }
   if(t>=a&&t-a<.48){
     const q=(t-a)/.48;ctx.globalAlpha=1-q;ctx.fillStyle=c
     for(let i=0;i<7;i++){const dx=Math.sin(i*16.2+n)*q*U*1.1;ctx.beginPath();ctx.arc(x+dx,Y-(8+i*8)*q,1.7-q,0,7);ctx.fill()}
     ctx.globalAlpha=1
   }
 }
 ctx.restore()
 for(const m of held.values())if(!m.up)active.set(m.n,1)
 if(view!=='piano')drawInstrument(ctx,W,H,Y,view,viewPatch,piece.notes,t,label,colors)
 else {
 ctx.fillStyle='#100f17';ctx.fillRect(0,Y,W,K);ctx.fillStyle='#cb9564';ctx.fillRect(0,Y-2,W,2)
 for(const black of [false,true])for(const {n,b,x,w,h} of list){
   if(b!==black)continue
   const on=active.has(n),col=colors[active.get(n)],e=on?3:0
   if(b){
     ctx.shadowColor='#0a0b15aa';ctx.shadowBlur=4;ctx.shadowOffsetY=4
     box(x,Y,w,h+e,2,'#080811');ctx.shadowBlur=0;ctx.shadowOffsetY=0
     box(x+1,Y,w-2,h-6+e,2,grad(ctx,Y,Y+h,on?[[0,col],[1,active.get(n)?'#c88842':'#547bc4']]:[[0,'#05060d'],[.8,'#181924'],[1,'#3b3a46']]))
     ctx.fillStyle='#ffffff36';ctx.fillRect(x+2,Y+h-7+e,w-4,1)
   }else{
     box(x+.5,Y,w-1,h-1,2,'#8f8d9c')
     box(x+.5,Y,w-1,h-7+e,2,grad(ctx,Y,Y+h,on?[[0,col],[.68,col],[1,'#fff5dc']]:[[0,'#9897a4'],[.15,'#ecebf0'],[.8,'#fffefa'],[1,'#dbdae2']]))
     if((n%12===0&&U>10)||(on&&U>=20)){ctx.fillStyle='#4d4c60';ctx.textAlign='center';ctx.font=(Math.min(13,U*.55))+'px Segoe UI';ctx.fillText(label(n),x+w/2,Y+h-16+e)}
   }
 }
 for(const [n,h] of active){
   const k=list[n-21],x=k.x+k.w/2,col=colors[h],radius=Math.max(20,U*1.8),fl=ctx.createRadialGradient(x,Y,0,x,Y,radius)
   fl.addColorStop(0,'#fff');fl.addColorStop(.2,col+'be');fl.addColorStop(1,col+'00');ctx.fillStyle=fl;ctx.fillRect(x-radius,Y-radius,2*radius,2*radius)
 }
 }
 $('keys').textContent=[...active.keys()].sort((a,b)=>a-b).slice(0,6).map(label).join('  ')
 $('clock').textContent=fmt(t);$('seek').value=t;progress($('seek'))
}
function progress(el){el.style.setProperty('--pos',(100*el.value/el.max)+'%')}
function frame(){draw();if(!audio.paused)requestAnimationFrame(frame)}
function status(){
 const run=!audio.paused
 $('go').setAttribute('aria-label',run?'Pause':'Play');$('go').title=(run?'Pause':'Play')+' · Space'
 $('symbol').setAttribute('d',run?'M5 4h5v16H5zM14 4h5v16h-5z':'M7 4L20 12L7 20Z')
}
async function start(){try{await audio.play()}catch(e){if(e.name!=='AbortError')$('by').textContent='Click Play to try again'}}
function toggle(){if(audio.paused)start();else audio.pause()}
audio.onplay=()=>{status();frame()};audio.onpause=()=>{status();draw()};audio.onseeked=draw;audio.onended=()=>{status();draw()}
$('go').onclick=toggle;$('again').onclick=()=>{audio.currentTime=0;start()}
$('seek').oninput=e=>{audio.currentTime=+e.target.value;draw()}
$('song').onchange=e=>load(+e.target.value);$('speed').onchange=e=>audio.playbackRate=+e.target.value
$('loop').onclick=()=>{audio.loop=!audio.loop;$('loop').setAttribute('aria-pressed',String(audio.loop))}
function volume(){
 audio.volume=+$('vol').value;progress($('vol'))
 const action=audio.muted?'Unmute':'Mute'
 $('mute').title=action;$('mute').setAttribute('aria-label',action)
 $('waves').setAttribute('d',audio.muted||!audio.volume?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14')
}
$('vol').oninput=()=>{audio.muted=false;volume()};$('mute').onclick=()=>{audio.muted=!audio.muted;volume()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
onkeydown=e=>{if($('dialog').open||['SELECT','INPUT'].includes(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}else if(e.target.tagName!=='INPUT'&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();audio.currentTime=Math.max(0,Math.min(piece.length,audio.currentTime+(e.code==='ArrowLeft'?-5:5)))}}
let ac
function keyAt(e){
 if(view!=='piano')return null
 const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top-Y
 if(y<0)return null
 const all=list.filter(k=>x>=k.x&&x<k.x+k.w&&y<=k.h)
 return all.find(k=>k.b)||all[0]
}
function release(e){
 const m=held.get(e.pointerId);if(!m)return
 held.delete(e.pointerId);m.up=true
 if(m.gain)m.gain.gain.setTargetAtTime(0,ac.currentTime,.08)
 prev=-1;draw()
}
canvas.onpointerdown=e=>{if(!keyAt(e))return;canvas.setPointerCapture(e.pointerId);strike(e)}
canvas.onpointermove=e=>{canvas.style.cursor=keyAt(e)?'pointer':'default';if(canvas.hasPointerCapture(e.pointerId))strike(e)}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
import {SpessaSynthProcessor} from './vendor/core.mjs'
import {instruments,compile,patch,loadBank,attachBanks} from './ensemble.mjs'
import ferry from './ferry.mjs'
const songs=[{title:'Last Ferry',by:'Original composition · Seven tracks',score:ferry}]
const timbre=p=>p.source==='Synth'?'Synthesized':p.source==='GeneralUser GS'?'GeneralUser GS':p.source+' samples'
let selected=patch('piano'),job,workerURL,score,focus=0,session=0
let voices,monitor,previewToken=0
function ensureAudio(){
  if(!ac){
    ac=new AudioContext()
    monitor=ac.createGain()
    monitor.connect(ac.destination)
    audio.onvolumechange=()=>monitor.gain.value=audio.muted?0:audio.volume
    audio.onvolumechange()
  }
  ac.resume()
  return voices??=(async()=>{
    const synth=new SpessaSynthProcessor(24000)
    await synth.ready;await attachBanks(synth,await loadBank())
    synth.setSystemParameter('effectsEnabled',false)
    return synth
  })()
}
const bufferCache=new Map()
function keySound(s,p,n){
  const id=p.name+'/'+n
  if(bufferCache.has(id))return bufferCache.get(id)
  const c=p.drums?9:0
  s.stopAll(true);s.controllerChange(c,0,p.bank);s.controllerChange(c,32,0);s.programChange(c,p.program)
  s.noteOn(c,n,92)
  const size=24000*4,buf=ac.createBuffer(2,size,24000)
  const l=buf.getChannelData(0),r=buf.getChannelData(1)
  for(let i=0;i<size;i+=128)s.process(l,r,i,128)
  let peak=0
  for(let i=0;i<size;i++)peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
  const gain=.35/Math.max(.025,peak)
  for(let i=0;i<size;i++){const f=gain*Math.min(1,(size-i)/4800);l[i]*=f;r[i]*=f}
  if(bufferCache.size>=32)bufferCache.delete(bufferCache.keys().next().value)
  bufferCache.set(id,buf);return buf
}
function sound(buf,when,duration){
  const src=ac.createBufferSource(),gain=ac.createGain()
  src.buffer=buf;src.connect(gain);gain.connect(monitor)
  src.start(when)
  if(duration)gain.gain.setTargetAtTime(0,when+duration,.095)
  return {src,gain}
}
async function strike(e){
  const key=keyAt(e)
  if(!key){release(e);return}
  if(held.get(e.pointerId)?.n===key.n)return
  release(e);const m={n:key.n};held.set(e.pointerId,m);prev=-1;draw()
  const s=await ensureAudio()
  const buf=keySound(s,selected,key.n)
  m.gain=sound(buf,ac.currentTime,m.up?.12:0).gain
}
let previewNotes=[]
function stopPreview(){
  previewToken++
  for(const v of previewNotes)v.src.stop()
  previewNotes=[]
}
async function preview(){
  audio.pause();stopPreview()
  const token=previewToken,p=selected
  $('hint').textContent='Loading preview · '+p.name
  try{
    const synth=await ensureAudio()
    if(token!==previewToken)return
    const start=p.family==='Bass'?40:p.low>64?Math.min(p.low+1,82):p.family==='Drums'&&p.source==='Synth'?44:60
    const scale=p.drums?[36,42,38,46]:p.hit?[start,start+5,start+10]:[start,start+4,start+7,start+12]
    const clips=scale.map(n=>keySound(synth,p,n))
    const at=ac.currentTime+.01
    previewNotes=clips.map((b,i)=>sound(b,at+.27*i,p.hit?.85:i===3?.94:.29))
    $('hint').textContent=p.name+' · '+timbre(p)+' · Ready to play on the keyboard'
  }catch(error){$('hint').textContent=error.message;voices=null}
}
function grid(){
  const q=$('find').value.trim().toLowerCase(),group=$('filter').value
  let exact
  try{exact=patch(q)}catch{}
  const filtered=instruments.filter(p=>(!group||p.family===group)&&(p===exact||[p.zh,p.name,p.source,p.group,p.family].some(x=>x.toLowerCase().includes(q))))
  $('count').textContent=filtered.length+' / '+instruments.length
  const nodes=filtered.map(p=>{
    const btn=document.createElement('button')
    btn.classList.toggle('on',p===selected)
    btn.dataset.name=p.name;btn.textContent=p.name
    btn.title=p.name
    for(const item of [p.family,timbre(p)]){const sub=document.createElement('small');sub.textContent=item;btn.append(sub)}
    btn.onclick=()=>{
      selected=p
      for(const b of $('grid').children)b.classList.toggle('on',b===btn)
      updateApply();preview()
    }
    return btn
  })
  $('grid').replaceChildren(...nodes)
  if(!nodes.length)$('grid').textContent='No matching sounds'
  $('grid').scrollTop=0
}
const target=document.createElement('select')
target.setAttribute('aria-label','Target track')
target.title='Choose a track to change'
$('actions').insertBefore(target,$('apply'))
function updateApply(){
  const part=score.tracks[Number(target.value)]
  $('apply').disabled=!part||patch(part.instrument).drums!==selected.drums
  $('apply').title=$('apply').disabled?'Choose a drum kit for a drum track or a pitched sound for a melodic track':'Change the sound and keep the notes'
}
target.onchange=updateApply
$('browse').onclick=()=>{
  $('dialog').showModal()
  $('hint').textContent=selected.name+' · Select a sound to preview it'
  target.replaceChildren(...score.tracks.map((t,i)=>new Option((i+1)+' · '+patch(t.instrument).name,i)))
  target.value=String(focus);updateApply();grid();$('find').focus()
}
$('dialog').onclose=stopPreview
$('close').onclick=()=>$('dialog').close()
$('preview').onclick=preview
$('find').oninput=grid;$('filter').onchange=grid
for(const g of [...new Set(instruments.map(p=>p.family))].sort())$('filter').add(new Option(g,g))
$('apply').onclick=()=>{
  focus=Number(target.value)
  score.tracks[focus].instrument=selected.name
  $('dialog').close()
  showScore(songs[+$('song').value],true,audio.currentTime)
}
function changeView(i,keyboard=false){
  focus=i
  const entry=currentEntry
  selected=viewPatch=patch(score.tracks[i].instrument)
  view=keyboard?'piano':mode(selected)
  canvas.setAttribute('aria-label',labels[view]+' · '+selected.name)
  const buttons=score.tracks.map((track,j)=>{
    const p=patch(track.instrument),btn=document.createElement('button')
    btn.textContent=entry.lyrics?.length&&mode(p)==='voice'?'Vocals & lyrics':p.name
    btn.title='Show '+p.name+' · '+labels[mode(p)]
    btn.setAttribute('aria-pressed',String(j===focus&&!keyboard))
    btn.onclick=()=>changeView(j)
    return btn
  })
  const all=document.createElement('button')
  all.textContent='88 keys';all.setAttribute('aria-pressed',String(keyboard))
  all.onclick=()=>changeView(focus,true)
  const lab=document.createElement('span');lab.textContent='Tracks'
  const left=$('parts').scrollLeft
  $('parts').replaceChildren(lab,...buttons,all)
  $('parts').scrollLeft=left
  const plan=compile(score)
  const on=new Map(),notes=[]
  for(const e of plan.events){
    if(e.i!==i)continue
    const n=e.data[0]
    if(n<21||n>108)continue
    if(e.op==='noteOn'){
      const note=[e.time,e.time+.16,n,+(n>=60),e.data[1]]
      on.set(n,note);notes.push(note)
    }else if(e.op==='noteOff'&&on.has(n))on.get(n)[1]=e.time
  }
  const hands=entry.hands&&i===0&&view==='piano'
  if(hands)for(const [j,n]of notes.entries())n[3]=score.tracks[0].notes[j][4]??n[3]
  piece={notes,length:Number.isFinite(audio.duration)?audio.duration:plan.duration+3.2}
  $('low').textContent=hands?'Left hand':'Lower notes'
  $('high').textContent=hands?'Right hand':'Higher notes'
  $('by').textContent=[entry.by,selected.name+' · '+labels[view]].filter(Boolean).join('  /  ')
  resize()
}
function showScore(entry,autoplay,position=0,original=false){
  currentEntry=entry
  audio.pause();job?.terminate()
  const now=++session
  audio.removeAttribute('src');audio.load()
  changeView(focus)
  if(workerURL)URL.revokeObjectURL(workerURL)
  $('title').textContent=entry.title;document.title='Ensemble · '+entry.title
  $('by').textContent='Rendering · '+selected.name
  $('seek').max=piece.length;$('end').textContent=fmt(Math.round(piece.length))
  function busy(flag){for(const id of ['go','again','seek'])$(id).disabled=flag}
  busy(true);prev=-1;draw()
  const ready=()=>{
    audio.playbackRate=+$('speed').value
    $('by').textContent=[entry.by,viewPatch.name+' · '+labels[view]].filter(Boolean).join('  /  ')
    audio.currentTime=Math.min(position,piece.length)
    busy(false);prev=-1;draw();if(autoplay)start()
  }
  if(entry.recording&&original&&/^vocal\d*\.mp3$/.test(entry.recording)){
    fetch('./'+entry.recording).then(r=>{if(!r.ok)throw Error('audio');return r.blob()}).then(blob=>{
      if(now!==session)return
      workerURL=URL.createObjectURL(blob);audio.src=workerURL;ready()
    }).catch(()=>{if(now===session)showScore(entry,autoplay,position,false)})
    return
  }
  job=new Worker('./worker.mjs',{type:'module'})
  job.onerror=e=>{$('by').textContent=e.message||'Could not render the score. Check the sound banks.'}
  job.onmessage=({data})=>{
    if(now!==session)return
    job.terminate()
    if(data.error){$('by').textContent=data.error;return}
    workerURL=URL.createObjectURL(new Blob([data.result],{type:'audio/wav'}))
    audio.src=workerURL;ready()
  }
  job.postMessage(score)
}
function load(i){
  const playNow=!audio.paused,entry=songs[i]
  score=structuredClone(entry.score)
  focus=0;selected=patch(score.tracks[0].instrument)
  clearOverlay();showScore(entry,playNow,0,true)
}
$('open').onclick=()=>$('file').click()
$('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
    if(file.size>2000000)throw Error('Score exceeds 2 MB')
    const data=JSON.parse(await file.text())
    compile(data)
    songs.push({score:data,title:String(data.title||file.name).slice(0,42),by:'Local score'})
    const i=songs.length-1
    $('song').add(new Option(songs[i].title,i));$('song').value=i;load(i)
  }catch(err){$('by').textContent='Import failed · '+err.message}
  e.target.value=''
}
try{
  const r=await fetch('./playlist.json')
  if(r.ok){
    const extra=await r.json()
    for(const entry of extra)compile(entry.score)
    songs.unshift(...extra)
  }
}catch{}
songs.forEach((s,i)=>$('song').add(new Option(s.title,i)))

function clearOverlay(){
  overlay.pause();overlay.removeAttribute('src')
  if(overlayURL)URL.revokeObjectURL(overlayURL)
  overlayURL=null;$('addVoice').textContent='+ Vocals'
  $('addVoice').title='Add a local vocal recording'
}
function follow(){
  if(!overlayURL)return
  overlay.currentTime=audio.currentTime;overlay.playbackRate=audio.playbackRate
  overlay.volume=audio.volume;overlay.muted=audio.muted
  if(!audio.paused)overlay.play().catch(()=>{})
}
$('addVoice').onclick=()=>overlayURL?clearOverlay():$('voiceFile').click()
$('voiceFile').onchange=e=>{
  const f=e.target.files[0];if(!f)return
  clearOverlay();overlayURL=URL.createObjectURL(f);overlay.src=overlayURL
  $('addVoice').textContent='Remove vocals';$('addVoice').title='Remove the local vocal recording';e.target.value='';follow()
}
audio.addEventListener('play',follow)
audio.addEventListener('pause',()=>overlay.pause())
audio.addEventListener('seeked',follow)
audio.addEventListener('ratechange',follow)
audio.addEventListener('volumechange',()=>{overlay.volume=audio.volume;overlay.muted=audio.muted})
audio.addEventListener('loadedmetadata',()=>{if(piece&&Number.isFinite(audio.duration)){piece.length=audio.duration;$('seek').max=piece.length;$('end').textContent=fmt(Math.round(piece.length))}})
volume();resize();load(0);new ResizeObserver(resize).observe(canvas)
