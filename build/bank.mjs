// Regenerate Expansion.sf2 from 24 kHz f32 mono PCM. See build/README.md.
import fs from 'node:fs'
import {BasicSoundBank,BasicInstrument,BasicPreset,BasicSample} from '../vendor/core.mjs'
const sr=24000
function fresh(){
const bank=new BasicSoundBank()
bank.soundBankInfo.name='Ensemble Studio'
bank.soundBankInfo.engineer='Ensemble JS contributors'
bank.soundBankInfo.copyright='CC0 recordings and MIT synthesized voices. See THIRD_PARTY.md'
return bank
}
let bank=fresh()
const here=f=>new URL(f,import.meta.url)
const rows=f=>fs.readFileSync(here(f),'utf8').trim().split(/\r?\n/).map(l=>l.split(' '))
const meta=[]
const tc=sec=>Math.round(1200*Math.log2(sec))
function instrument(zh,name,group,source,kind,clips){
 if(!clips.length||name.length>19)throw Error(name+' '+clips.length)
 const id=meta.length,bankMSB=64+Math.floor(id/128),program=id%128
 const p=new BasicPreset(bank),inst=new BasicInstrument()
 p.bankMSB=bankMSB;p.program=program;p.name=inst.name=name
 bank.addPresets(p);bank.addInstruments(inst);p.createZone(inst)
 const hit=kind==='d',sustain='wfrbh'.includes(kind)
 const sorted=clips.sort((a,b)=>a.key-b.key)
 let lo=0
 for(let i=0;i<sorted.length;i++){
   let {key,pcm,correction=0}=sorted[i]
   if(!pcm.length)throw Error(name+' empty')
   let peak=0;for(const x of pcm)peak=Math.max(peak,Math.abs(x))
   if(!(peak>1e-5))throw Error('bad sample '+name)
   const a=pcm.map(x=>x/peak*(sustain?.35:.66))
   let loopEnd=a.length-10,loopStart=12
   if(sustain){
     const mix=Math.min(2400,Math.floor(a.length*.16))
     loopStart=Math.floor(a.length*.49)
     for(let j=0;j<mix;j++){
       const q=.5-.5*Math.cos(Math.PI*j/mix)
       a[loopEnd-mix+j]=a[loopEnd-mix+j]*(1-q)+a[loopStart-mix+j]*q
     }
   }else for(let j=1;j<Math.min(2200,a.length*.14);j++)a[a.length-j]*=j/Math.min(2200,a.length*.14)
   const sample=new BasicSample('E'+id+'-'+key,sr,key,correction,1,loopStart,loopEnd)
   sample.setAudioData(a,sr);bank.addSamples(sample)
   const z=inst.createZone(sample)
   const hi=i===sorted.length-1?127:Math.floor((key+sorted[i+1].key)/2)
   z.keyRange={min:lo,max:hi};lo=hi+1
   z.setGenerator(38,tc(hit?1.85:sustain?.285:kind==='k'?.56:1.15))
   if(hit)z.setGenerator(56,30)
   if(sustain)z.setGenerator(54,1)
   z.setGenerator(48,hit?53:38)
 }
 meta.push({name,zh,group,source,bank:bankMSB,program,drums:false,hit,low:sorted[0].key,high:sorted.at(-1).key})
}
const pcmDir=process.argv[2]||'build/pcm'
const files=fs.readdirSync(pcmDir)
const stats=JSON.parse(fs.readFileSync(here('tuning.json')))
for(const [id,zh,...data] of rows('natural.txt')){
 const kind=data.pop(),group=data.pop(),name=data.join(' '),tag=id.startsWith('er')?id:'v'+id
 const clips=files.filter(f=>f.startsWith(tag+'_')&&f.endsWith('.raw')).map(f=>{
   const b=fs.readFileSync(pcmDir+'/'+f),arr=new Float32Array(b.buffer,b.byteOffset,b.length/4)
   const original=Number(f.split('_')[1].split('.')[0])
   const shift=kind==='d'||['19','56','70'].includes(id)||id.startsWith('er')?0:id==='156'?60:12
   const key=original+shift
   const [,delta,confidence]=stats[tag].find(a=>a[0]===original)
   const cents=Math.round(100*((delta-shift)-12*Math.round((delta-shift)/12)))
   const correction=kind!=='d'&&confidence>.69&&Math.abs(cents)<56?-cents:0
   let pk=0;for(const x of arr)pk=Math.max(pk,Math.abs(x))
   const start=Math.max(0,arr.findIndex(x=>Math.abs(x)>pk*.037)-140)
   const len=sr*(kind==='w'?1.85:kind==='k'?4:kind==='d'?2.8:2.45)
   return {key,pcm:arr.slice(start,start+len),correction}
 })
 instrument(zh,name,group,id.startsWith('er')?'Erhu CC0':'VCSL',kind,clips)
}
bank.flush()
fs.writeFileSync(here('../vendor/Acoustic.sf2'),new Uint8Array(bank.writeSF2()))
bank=fresh()
// Damped modal oscillators, plucked string pairs and formant-shaped sustained spectra.
let seed=319
function noise(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1}
const tau=2*Math.PI
function model(kind,key,A,B,C,D){
 const hz=440*2**((key-69)/12),oneShot='pmd'.includes(kind)
 const duration=oneShot?(kind==='d'?1.17:Math.min(2.6,(kind==='p'?B:D)*1.65)):.94
 const pcm=new Float32Array(Math.floor(sr*duration))
 function partial(mult,gain,decay,phase=0){
   const w=tau*hz*mult/sr
   if(w>2.91)return
   const coeff=2*Math.cos(w),loss=Math.exp(-1/(sr*decay))
   let a=Math.sin(phase-w),b=Math.sin(phase)
   for(let i=0;i<pcm.length;i++){pcm[i]+=b*gain;const y=coeff*b-a;a=b;b=y;gain*=loss}
 }
 if(kind==='p'){
   for(let k=1;k<=21;k++){
     const gain=Math.sin(Math.PI*A*k)/k**C,mult=k*Math.sqrt(1+.000018*k*k),life=B/(2+k*.36)
     partial(mult,gain,life)
     if(D)partial(mult*2**(D/1200),gain*.61,life*.91,.09)
   }
 }else if(kind==='m'||kind==='d'){
   const metal=kind==='m'
   ;(metal?[1,A,B,C,A*1.004]:[1,A,B,B*1.47]).forEach((m,i)=>partial(m,[1,.48,.28,.14,.25][i],(metal?D:C)/(2.5+i*.92)))
 }else{
   for(let k=1;k<=22;k++){
     const weight=kind==='b'?(.4+1.7*Math.exp(-(((k*hz-C)/840)**2))):kind==='r'?(k%2?1:C):kind==='h'?(k===2?C:1):1
     partial(k,weight/k**B,200,k*.22)
   }
 }
 const attack=oneShot?.0014:A
 let last=0,phase=0
 for(let i=0;i<pcm.length;i++){
   const t=i/sr,n=noise()
   const grit=kind==='d'?D*Math.exp(-t*38):kind==='p'?.09*Math.exp(-t*125):kind==='f'?.067*C:kind==='b'?.021:0
   pcm[i]=(pcm[i]+grit*(n-.82*last))*(1-Math.exp(-t/attack));last=n
 }
 if(!oneShot){
   const copy=pcm.slice()
   for(let i=0;i<pcm.length;i++){
     const t=i/sr
     phase+=1+.0037*Math.sin(tau*D*t)*Math.min(1,t*3.4)
     const k=Math.floor(phase),f=phase-k
     pcm[i]=((copy[k]||0)*(1-f)+(copy[k+1]||0)*f)*(1+.031*Math.sin(tau*D*t))
   }
 }
 return {key,pcm}
}
for(const [zh,...fields] of rows('models.txt')){
 const [group,kind,...params]=fields.splice(-6),name=fields.join(' ')
 const keys=kind==='d'?[36,48,60]:kind==='p'||kind==='m'?[42,54,66,78]:[42,54,66,78,90]
 instrument(zh,name,group,'Synth',kind,keys.map(k=>model(kind,k,...params.map(Number))))
}
bank.flush()
fs.writeFileSync(here('../vendor/Models.sf2'),new Uint8Array(bank.writeSF2()))
fs.writeFileSync(here('../expansion.mjs'),'export const expansion = [\n'+meta.map(x=>'  '+JSON.stringify(x)).join(',\n')+'\n]\n')
console.log(meta.length,'expansion presets')
