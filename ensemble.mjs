import {SpessaSynthProcessor, SoundBankLoader, MIDIBuilder} from './vendor/core.mjs'
import {instruments,aliases as alias} from './library.mjs'
export {instruments}
const check=(n,a,b,k,whole=false)=>{
  if(!Number.isFinite(n)||n<a||n>b||(whole&&!Number.isInteger(n)))throw Error(k+' out of range: '+n)
  return n
}
const ccval=n=>Math.round(check(n,0,127,'MIDI value'))
export function patch(id){
  const name=String(id).trim().toLowerCase()
  const target=Object.hasOwn(alias,name)?alias[name].toLowerCase():name
  const item=instruments.find(x=>typeof id==='number'? !x.drums&&!x.bank&&x.program===id : x.name.toLowerCase()===target||x.zh.toLowerCase()===target)
  if(!item)throw Error('Unknown instrument: '+id)
  return item
}
export function pitch(key){
  if(typeof key==='number')return check(key,0,127,'pitch',true)
  const m=/^([A-Ga-g])([#b]?)(-?\d)$/.exec(key)
  if(!m)throw Error('Invalid note: '+key)
  return pitch((+m[3]+1)*12+({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[m[1].toUpperCase()]+({'':0,b:-1,'#':1})[m[2]])
}
const ppq=960
// Compile once to an ordered event list shared by MIDI, Node and Web Audio.
export function compile({title='Untitled',bpm=90,tempo=[],tracks}){
  check(bpm,10,500,'tempo')
  if(!Array.isArray(tracks)||!tracks.length||tracks.length>16)throw Error('Expected 1 to 16 tracks')
  let ch=0,kit=false,events=[],map=[[0,bpm,0]],seconds=0,last=0,rate=bpm
  for(const [at,b] of tempo){
    check(at,last+1e-6,100000,'tempo beat')
    seconds+=(at-last)*60/rate
    map.push([at,check(b,10,500,'tempo'),seconds]);last=at;rate=b
  }
  function clock(beat){
    const [start,speed,t]=map.findLast(x=>x[0]<=beat)
    return t+(beat-start)*60/speed
  }
  const names=[]
  tracks.forEach(({instrument,volume=100,pan=64,reverb=36,chorus=0,notes,cc=[],bend=[],name},i)=>{
    const p=patch(instrument)
    if(p.drums&&kit)throw Error('Use one shared drum track')
    if(ch===9)ch++
    const c=p.drums?9:ch++
    if(c>15)throw Error('At most 15 pitched tracks')
    kit ||= p.drums
    names.push(name||p.name)
    const ev=(at,op,...data)=>{
      const tick=Math.round(check(at,0,100000,'beat')*ppq)
      events.push({tick,time:clock(tick/ppq),op,i,c,data})
    }
    const control=(a,k,v)=>ev(a,'controllerChange',check(k,0,127,'CC',true),ccval(v))
    control(0,0,p.bank);control(0,32,0);ev(0,'programChange',p.program)
    for(const [k,v] of [[7,volume],[10,pan],[91,reverb],[93,chorus]])control(0,k,v)
    for(const [a,k,v] of cc)control(a,k,v)
    for(const [a,v] of bend)ev(a,'pitchWheel',Math.min(16383,8192+Math.round(4096*check(v,-2,2,'bend'))))
    for(const [a,key,d,v=80] of notes){
      check(d,1/ppq,10000,'duration')
      for(const n of Array.isArray(key)?key:[key]){
        ev(a,'noteOn',pitch(n),check(Math.round(v),1,127,'velocity',true))
        ev(a+d,'noteOff',pitch(n))
      }
    }
  })
  events.sort((x,y)=>x.tick-y.tick||(y.op==='noteOff')-(x.op==='noteOff'))
  if(!events.some(e=>e.op==='noteOn'))throw Error('No notes')
  return {events,names,map,title,duration:events.at(-1).time}
}
export function midi(score){
  const {events,names,map,title}=compile(score)
  const m=new MIDIBuilder({name:title,initialTempo:map[0][1],timeDivision:ppq,format:1})
  if(score.meter){
    const [beats,unit]=score.meter
    m.addEvent(0,0,0x58,[check(beats,1,255,'meter',true),check(Math.log2(unit),0,6,'meter denominator',true),24,8])
  }
  for(const [beat,b] of map.slice(1))m.setTempo(Math.round(beat*ppq),b)
  for(const name of names)m.addTrack(name)
  for(const {tick,op,i,c,data} of events)m[op](tick,i+1,c,...data)
  m.flush(true)
  return new Uint8Array(m.writeMIDI())
}
export const bankURL=new URL('./vendor/GeneralUser-GS.sf2',import.meta.url)
export async function loadBank(url=bankURL){
  if(url.protocol==='file:'&&typeof process!=='undefined'&&process.versions?.node){
    const {readFile}=await import('node:fs/promises')
    return new Uint8Array(await readFile(url)).buffer
  }
  const res=await fetch(url)
  if(!res.ok)throw Error('SoundFont HTTP '+res.status)
  return res.arrayBuffer()
}
const assets=new Map()
function decode(bytes){
  // The processor owns and destroys its parsed bank. Cache only immutable bytes.
  const arr=ArrayBuffer.isView(bytes)?bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength):bytes.slice(0)
  return SoundBankLoader.fromArrayBuffer(arr)
}
export async function attachBanks(synth,bytes,selection=instruments){
  synth.soundBankManager.addSoundBank(decode(bytes),'main')
  for(const [file,match] of [['Acoustic',p=>p.source==='VCSL'||p.source==='Erhu CC0'],['Models',p=>p.source==='Synth']]){
    if(!selection.some(match))continue
    if(!assets.has(file))assets.set(file,loadBank(new URL('./vendor/'+file+'.sf2',import.meta.url)).catch(err=>{assets.delete(file);throw err}))
    synth.soundBankManager.addSoundBank(decode(await assets.get(file)),file)
  }
}
export async function render(score,bytes,{sampleRate=44100,tail=3.2,master=true}={}){
  check(sampleRate,22050,96000,'sample rate',true);check(tail,0,30,'tail')
  const {events,duration}=compile(score)
  const n=Math.ceil((duration+tail)*sampleRate)
  if(n>32e6||events.length>500000)throw Error('Split this arrangement into shorter sections')
  const synth=new SpessaSynthProcessor(sampleRate)
  try{
    await synth.ready
    await attachBanks(synth,bytes,score.tracks.map(t=>patch(t.instrument)))
    synth.setSystemParameter('interpolationType',2)
    synth.setSystemParameter('reverbGain',1.22)
    const left=new Float32Array(n),right=new Float32Array(n)
    let j=0
    for(let i=0;i<n;i+=128){
      while(j<events.length&&events[j].time*sampleRate<=i+64){
        const {op,c,data}=events[j++];synth[op](c,...data)
      }
      synth.process(left,right,i,Math.min(128,n-i))
    }
    if(master)finish(left,right,sampleRate)
    return {left,right,sampleRate}
  }finally{synth.destroy()}
}
// Stereo-linked soft peak control. Leave room for lossy codecs.
function finish(l,r,sr){
  // Short stereo reflections followed by a damped feedback delay network.
  const lines=[.0437,.0571,.0689,.0793].map(t=>new Float32Array(Math.floor(sr*t)))
  const z=[0,0,0,0],hp=[0,0],damp=1-Math.exp(-2*Math.PI*4900/sr)
  let peak=0
  for(let i=0;i<l.length;i++){
    let sum=0
    for(let k=0;k<4;k++){
      const q=lines[k]
      z[k]+=damp*(q[i%q.length]-z[k]);sum+=z[k]
    }
    hp[0]+=.023*(l[i]-hp[0]);hp[1]+=.023*(r[i]-hp[1])
    for(let k=0;k<4;k++){
      const q=lines[k],x=k%2?r[i]-hp[1]:l[i]-hp[0]
      q[i%q.length]=(k<2?x:-x)+.73*(z[k]-.5*sum)
    }
    l[i]+=.115*(z[0]-z[3]);r[i]+=.115*(z[1]-z[2])
    peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
  }
  if(!Number.isFinite(peak)||!peak)throw Error('Render is silent or invalid')
  const gain=1.34/peak
  let env=0
  for(let i=0;i<l.length;i++){
    const level=gain*Math.max(Math.abs(l[i]),Math.abs(r[i]))
    env+=(level-env)*(level>env?0.006:0.00018)*44100/sr
    const g=gain*Math.min(1,(l.length-i)/(sr*.18)) / Math.sqrt(1+1.7*env*env)
    l[i]=.94*Math.tanh(l[i]*g);r[i]=.94*Math.tanh(r[i]*g)
  }
}
export function wav({left,right,sampleRate}){
  const n=left.length*4,buf=new ArrayBuffer(n+44),v=new DataView(buf)
  const tag=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)))
  const u32=(i,x)=>v.setUint32(i,x,true),u16=(i,x)=>v.setUint16(i,x,true)
  tag(0,'RIFF');u32(4,n+36);tag(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,2)
  u32(24,sampleRate);u32(28,sampleRate*4);u16(32,4);u16(34,16);tag(36,'data');u32(40,n)
  const pcm=x=>Math.round(Math.min(1,Math.max(-1,x))*32767)
  for(let i=0;i<left.length;i++){v.setInt16(44+4*i,pcm(left[i]),true);v.setInt16(46+4*i,pcm(right[i]),true)}
  return new Uint8Array(buf)
}
export function play(context,{left,right,sampleRate},when=0){
  const buffer=context.createBuffer(2,left.length,sampleRate)
  buffer.copyToChannel(left,0);buffer.copyToChannel(right,1)
  const source=context.createBufferSource()
  source.buffer=buffer;source.connect(context.destination);source.start(when)
  return source
}
