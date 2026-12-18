// Last Ferry · concert pitch · quarter-note units
const tracks=[]
function part(instrument,volume,pan,reverb,chorus=0){
  const t={instrument,volume,pan,reverb,chorus,notes:[],bend:[],cc:[]}
  tracks.push(t);return t
}
const p=part('piano',105,55,64),s=part('sax',95,69,66,8),
  v=part('Violin',70,43,70),b=part('Acoustic Bass',88,64,24),
  g=part('Nylon Guitar',79,84,39),d=part('Brush',78,65,34),
  str=part('Slow Strings',61,72,68)
let seed=713
s.cc.push([0,74,34],[0,73,70])
v.cc.push([0,74,46])
g.cc.push([0,74,48])
const drift=amount=>(((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*2-1)*amount
const note=(t,a,n,len,vel)=>t.notes.push([Math.max(0,a),n,len,Math.round(vel)])
function roll(t,a,keys,len,vel,step=.018){
  keys.split(' ').forEach((n,i)=>note(t,a+i*step+drift(.006),n,len-i*step,vel+drift(4)))
}
function line(t,bar,phrase){
  for(const [idx,[beat,key,duration,vel,scoop=0]] of phrase.entries()){
    const a=bar*4+beat
    const gap=(phrase[idx+1]?.[0]??999)-beat-duration
    const tied=gap<.145&&t!==p
    const len=tied?duration+gap-.008:duration
    note(t,a,key,len,vel)
    if(t!==s&&t!==v)continue
    const long=len>.81,scale=t===v?.76:1
    // Tongue or bow, grow through the vowel, release into the rest.
    const points=[[0,idx===0?77:99],[.13,107],[.43,119],[.72,109],[1,tied?103:long?59:89]]
    for(let i=0;i<=Math.ceil(24*len);i++){
      const x=i/Math.ceil(24*len),at=a+len*x
      const k=points.findIndex(([f],j)=>j>0&&f>=x)
      const [x0,y0]=points[k-1],[x1,y1]=points[k]
      t.cc.push([at,11,Math.round(y0+(x-x0)*(y1-y0)/(x1-x0))])
      const slide=scoop*Math.max(0,1-x*len/.108)**2
      const vib=long?Math.min(1,Math.max(0,(x*len-.31)*2.1))*.065*Math.sin(2*Math.PI*(5.02+.27*x)*len*x):0
      t.bend.push([at,slide+scale*vib-(t===s&&long?.115:0)*Math.max(0,(x-.84)/.16)])
    }
  }
}
const H={
 F:['F2','C3','A3 C4 E4 G4','A3 E4 G4'], Aø:['A2','E3','G3 C4 Eb4','C4 Eb4 G4'],
 D:['D2','A2','F#3 C4 Eb4 A4','F#3 C4 Eb4'],G:['G2','D3','Bb3 D4 F4 A4','Bb3 F4 A4'],
 Cs:['C2','G2','G3 Bb3 D4 F4','Bb3 D4 F4'], C:['C2','G2','E3 Bb3 D4 A4','Bb3 E4 A4'],
 Ca:['C2','G2','E3 Bb3 Db4 Ab4','Bb3 Db4 E4'],A:['A2','E3','G3 B3 C4 E4','G3 C4 E4'],
 Da:['D2','A2','F#3 C4 F4 Bb4','F#3 C4 F4'],B:['Bb2','F3','A3 C4 D4 F4','A3 D4 F4'],
 M:['Bb2','F3','Ab3 C4 Db4 F4','Ab3 Db4 F4'],E:['Eb2','Bb2','G3 Db4 F4 C5','G3 Db4 F4'],
 Cm:['C2','G2','G3 Bb3 D4 Eb4','Bb3 D4 Eb4'],F7:['F2','C3','A3 Eb4 G4 D5','A3 D4 Eb4'],
 Db:['Db2','Ab2','Ab3 C4 Eb4 F4','Ab3 C4 F4'],F6:['F2','C3','A3 D4 G4 C5','A3 D4 G4']
}
const bars=['F','M Ca','F','Aø D','G','Cs C','A','Da D','G','Cs Ca','B','M E','A','Da D','G','Cs C','F','Cm F7','B','M E','A D','G C','F','Db','F6']
const pulse=[0,.53,1,1.54,2,2.52,3,3.55]
for(const [i,symbol] of bars.entries()){
  const start=i*4,split=symbol.split(' '),last=i>=22,full=i>=10&&i<22
  const hush=i===9||i===15||i===21
  split.forEach((id,j)=>{
    const [root,fifth,keys,fret]=H[id],a=start+j*2,span=4/split.length
    const solo=i<2||last
    const strength=solo?46:full?52:49
    if(solo||i===10||i===16)note(p,a,root,span*.76,strength+4)
    if(solo)note(p,a+.074,fifth,span*.69,strength-7)
    const delay=solo?.12:span===2?(j?.055:.37):[.55,.07,.045,1.02,.09,.54,.045,.52][i%8]
    const voicing=solo?keys:keys.split(' ').slice(0,3+(i%3===0?1:0)).join(' ')
    roll(p,a+delay,voicing,span*(last?.87:.51),strength,solo?.037:.019)
    p.cc.push([a+.01,64,0],[a+.15,64,91],[a+span-.09,64,0])
    if(i<2||last) return
    const bass=root.slice(0,-1)+(Number(root.at(-1))-(root==='C2'||root==='D2'||root==='Eb2'||root==='Db2'?0:1))
    note(b,a+.017,bass,span===4?1.47:1.67,79+drift(5))
    if(span===4){
      const f=fifth.slice(0,-1)+(Number(fifth.at(-1))-1)
      if(!hush&&i%4)note(b,a+1.56,bass,.31,55)
      note(b,a+2.011,f,hush?1.38:1.15,72)
      if(!hush)note(b,a+3.53,({2:'G#1',4:'B1',6:'Eb2',8:'B1',10:'A1',12:'Eb2',14:'B1',16:'B1',18:'A1'})[i]||bass,.39,63)
      if(!hush&&i%4!==3)roll(p,a+(i%4===0?3.02:2.58)+drift(.02),keys.split(' ').slice(1).join(' '),.52,44+drift(4))
    }
    const pattern=span===2?[.54,1.52]:i%4===0?[.54,1.52,2.04,3.06]:[.55,1.05,2.55,3.55]
    for(const k of pattern)if(!hush||j===0)roll(g,a+k+drift(.015),fret,k%1<.2?.19:.36,56+drift(7),.011)
  })
  if(i<2||last)continue
  for(const [k,x] of pulse.entries()){
    if(hush&&x>2.2)break
    const a=start+x+drift(.014)
    note(d,a,k===6&&i%4===0?46:42,.18,[41,28,49,33,40,31,52,32][k]+drift(5))
    if(k===0||k===4||(!hush&&(k===3||k===7)))note(d,a+.008,36,.35,k%2?43:66)
    if(k===2||(k===6&&i!==5&&i!==17))note(d,a+.024,38,.3,k===6?65:55)
    if(full&&k===5)note(d,a+.014,37,.17,44)
  }
}
for(const i of [2,10,16,22])note(d,i*4,49,1.5,i===22?32:45)
for(const i of [5,9,15,17,21])for(const [x,n,vel] of [[3.03,38,39],[3.54,38,49],[3.77,38,34]])note(d,i*4+x,n,.14,vel)
// The falling third is delayed on its second appearance.
line(p,0,[[.36,'A4',.62,78],[1.04,'C5',.41,73],[1.56,'G5',1.02,86],[2.68,'F5',.32,72],[3.06,'E5',.71,77],
[4.19,'Db5',.73,77],[5.04,'C5',.42,69],[5.58,'Ab4',.98,74],[6.72,'G4',.44,62],[7.25,'E4',.52,55]])
line(s,2,[[.28,'A3',.59,83,-.32],[1.04,'C4',.46,77],[1.53,'G4',1.02,93,-.14],[2.61,'F4',.36,76],[3.02,'E4',.74,85],
[4.15,'Eb4',.77,80,-.13],[5.02,'C4',.43,74],[5.52,'A3',.74,72],[6.32,'F#3',.96,77,-.23]])
line(s,4,[[.02,'G3',.94,84,-.22],[1.06,'Bb3',.4,75],[1.54,'D4',1.43,87],[3.05,'C4',.41,73],[3.54,'Bb3',.41,71],[4.04,'A3',1.63,81,-.23],[5.83,'G3',.69,68]])
line(p,5,[[2.52,'E5',.29,66],[2.87,'G5',.21,64],[3.13,'A5',.48,70],[3.71,'G5',.21,58]])
line(s,6,[[.19,'C4',.54,79,-.13],[1.05,'E4',.36,76],[1.54,'B4',.92,90,-.25],[2.55,'A4',.37,79],[3.01,'G4',.68,82],
[4.02,'F4',1.24,86,-.32],[5.52,'Eb4',.4,78],[6.01,'D4',1.42,84]])
line(s,8,[[.04,'Bb3',.82,74,-.23],[1.02,'A3',.39,67],[1.54,'G3',.72,73],[2.53,'D4',.58,81],[3.18,'C4',.28,72],[3.55,'Bb3',1.56,76,-.12],[5.52,'G3',.42,66],[6.04,'E3',.94,65]])
line(p,9,[[2.37,'Ab4',.41,68],[2.91,'C5',.23,61],[3.25,'Db5',.29,65],[3.63,'E5',.22,70]])
// Middle eight, string arch over the minor subdominant.
line(v,10,[[.04,'F5',1.48,81,-.14],[1.58,'E5',.39,72],[2.02,'D5',.91,79],[3.04,'C5',.46,73],[3.55,'A4',.38,69],
[4.03,'Ab4',.95,79],[5.04,'Bb4',.42,76],[5.55,'F5',1.04,84,-.18],[6.67,'Eb5',.29,74],[7.01,'Db5',.82,78],
[8.04,'C5',2.23,79,-.1],[10.58,'B4',.39,69],[11.04,'C5',.44,73],[11.55,'E5',.41,81],[12.02,'F5',1.43,85],[13.56,'Eb5',.4,77],[14.04,'D5',1.6,78]])
line(s,11,[[2.55,'G3',.48,70],[3.08,'Bb3',.39,72],[3.54,'Db4',.44,74],[4.05,'E4',1.37,79,-.28],[5.54,'C4',.44,68],[6.04,'A3',.91,71]])
line(v,14,[[.06,'Bb4',.9,80],[1.06,'D5',.42,77],[1.56,'A5',1.37,90,-.19],[3.02,'G5',.92,80],[4.02,'F5',1.41,80],[5.55,'D5',.4,72],[6.06,'E5',1.33,73]])
line(p,15,[[2.57,'G4',.35,64],[3.03,'A4',.35,67],[3.53,'C5',.42,76]])
line(s,16,[[.09,'A3',.62,84,-.27],[1,'C4',.44,80],[1.5,'G4',1.08,97,-.19],[2.62,'F4',.31,78],[3.02,'E4',.91,85],[4.05,'Eb4',.71,83],[5.02,'G4',.39,78],[5.53,'D5',1,95,-.31],[6.59,'C5',.34,81],[7.03,'A4',.69,86]])
line(s,18,[[.05,'F4',1.31,87,-.26],[1.55,'D4',.42,75],[2.04,'C4',.9,80],[3.04,'A3',.43,73],[3.55,'Bb3',.38,75],[4.03,'Db4',1.38,83,-.14],[5.54,'F4',.41,74],[6.03,'G4',1.34,81]])
line(v,16,[[.01,'C5',2.39,66],[2.57,'A4',1.18,63],[4.03,'G4',1.83,67],[6.05,'A4',1.77,71],[8.02,'D5',1.49,73],[9.59,'C5',.35,65],[10.02,'Bb4',1.7,67],[12.01,'Ab4',1.68,72],[14.04,'Bb4',1.51,68]])
line(s,20,[[.06,'E4',.87,79,-.19],[1.04,'C4',.41,74],[1.52,'A3',.79,75],[2.5,'F#3',.93,72],[4.04,'G3',.87,80,-.28],[5.02,'Bb3',.39,75],[5.53,'D4',.67,79],[6.26,'C4',.59,74],[7.08,'G3',.66,69],[8.12,'A3',2.58,77,-.23]])
for(const [i,keys,len,vel] of [[10,'Bb3 F4 A4',3.8,52],[11,'Bb3 F4 Ab4',1.91,55],[11.5,'G3 Db4 G4',1.87,54],[12,'A3 E4 G4',3.7,51],[13,'F#3 C4 F4',3.76,55],[14,'G3 D4 F4',3.83,60],[15,'G3 C4 F4',1.86,58],[15.5,'G3 C4 E4',1.82,57],[16,'A3 E4 A4',3.62,54],[17,'G3 Eb4 Bb4',1.83,59],[17.5,'A3 Eb4 C5',1.82,59],[18,'Bb3 F4 A4',3.81,59],[19,'Bb3 Db4 F4',3.8,54],[20,'A3 C4 E4',1.8,50],[20.5,'F#3 C4 Eb4',1.76,54],[21,'G3 Bb3 D4',1.84,53],[21.5,'G3 Bb3 E4',1.71,49],[22,'A3 C4 F4',3.4,48]])roll(str,4*i,keys,len,vel)
line(p,22,[[.42,'A4',.48,68],[1.04,'C5',.37,66],[1.57,'G5',1.05,79],[2.72,'F5',.29,66],[3.12,'E5',.71,70],[4.21,'Eb5',1.04,71],[5.59,'C5',.69,65],[6.5,'Ab4',.46,60],[7.04,'G4',.71,55],[8.41,'A4',3.35,66],[9.09,'C5',2.7,54],[9.77,'G5',2.03,49],[10.46,'F5',1.43,47]])
note(p,96,'F1',3.94,47)
// Release repeated keys before the next attack, including melody over comping.
const held=new Map()
for(const n of p.notes.sort((a,b)=>a[0]-b[0])){
  const old=held.get(n[1])
  if(old&&old[0]+old[2]>=n[0])old[2]=Math.max(.012,n[0]-old[0]-.025)
  held.set(n[1],n)
}
export default {title:'Last Ferry',bpm:80,tempo:[[4,84],[6,76],[7,70],[8,89],[24,90],[36,88],[38,82],[40,92],[56,93],[62,84],[63,76],[64,91],[76,89],[84,86],[86,79],[87,70],[88,81],[92,74],[94,65],[95,56],[96,63],[98,52]],tracks}
