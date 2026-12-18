// Schematics follow sounding notes. Finger positions are suggestions, not tablature.
export function mode(p){
 if(p.drums||p.hit)return 'drum'
 if(p.family==='Guitars'||p.family==='Bass'||/Banjo|Shamisen|Sitar|Pipa|Lute|Oud|Ruan|Liuqin|Dombra/i.test(p.name))return 'guitar'
 if(p.family==='Bowed strings'||/Strings|Fiddle|Orchestra|Erhu|hu$|Khuur/.test(p.name))return 'bow'
 if(p.family==='Vocals'||/Voice|Vox|Choir|Theremin/.test(p.name))return 'voice'
 if(p.family==='Mallets')return 'bars'
 if(p.family==='Plucked strings'||/Guzheng|Guqin|Yangqin|Konghou|Koto|Kalimba|Mbira/.test(p.name))return 'harp'
 if(['Woodwinds','Brass','Reeds','World','Chinese instruments'].includes(p.family))return 'wind'
 if(['Synths','Sound effects'].includes(p.family))return 'pads'
 return 'piano'
}
export const labels={guitar:'Fretboard',bow:'Fingerboard',drum:'Drum kit',voice:'Vocal pitch',bars:'Mallets',harp:'Strings',wind:'Wind scale',pads:'Pads',piano:'Piano'}
const kit={35:'Kick',36:'Kick',37:'Rim',38:'Snare',40:'Snare',42:'Hi-hat',44:'Pedal',46:'Open hat',49:'Crash',51:'Ride',45:'Low tom',48:'High tom',50:'High tom'}
export function drawInstrument(c,w,h,y,type,p,notes,t,fmt,colors){
 const H=h-y,r=Math.min(16,H*.093),gold=colors[1],blue=colors[0]
 const recent=notes.filter(([a,b])=>a<=t&&b>t-.24)
 const lit=new Map(recent.map(([a,b,n])=>[n,b>=t?1:Math.max(0,1-(t-b)*4.2)]))
 const line=(x,z,X,Z,color,width=1)=>{
   c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 const light=(x,z,size,color)=>{
   c.beginPath();c.arc(x,z,Math.max(1,size),0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 const text=(s,x,z,color='#ddd7ec',size=12)=>{
   c.font='500 '+size+'px Segoe UI,Microsoft YaHei,sans-serif';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,z)
 }
 const rect=(x,z,W,L,rad,color)=>{c.beginPath();c.roundRect(x,z,W,L,rad);c.fillStyle=color;c.fill()}
 const grad=c.createLinearGradient(0,y,0,h)
 grad.addColorStop(0,'#19192d');grad.addColorStop(1,'#090b18')
 c.save();c.fillStyle=grad;c.fillRect(0,y,w,H)
 line(0,y,w,y,'#e7b36f',2)
 if(type==='guitar'||type==='bow'){
   const bowed=type==='bow',bass=p.family==='Bass'
   const tune=bowed?(/Erhu|Gaohu|Zhonghu/.test(p.name)?[69,62]:p.name==='Cello'?[57,50,43,36]:p.name==='Viola'?[69,62,55,48]:p.name==='Double Bass'?[43,38,33,28]:[76,69,62,55]):bass?[43,38,33,28]:/Ukulele/.test(p.name)?[69,64,60,67]:[64,59,55,50,45,40]
   const L=Math.max(33,w*.05),R=w-19,step=(H-36)/(tune.length-1),N=w<560?15:22
   const fx=n=>L+(R-L)*(1-2**(-n/16))/(1-2**(-N/16))
   rect(L-3,y+7,R-L+7,H-19,5,bowed?'#31242a':'#37232a')
   for(let i=0;i<=N;i++){
     const x=fx(i)
     if(!bowed||i===0)line(x,y+7,x,h-12,'#bea28b',i?1.2:5)
     if([3,5,7,9,12,15,17,19,21].includes(i)){
       text(i,(x+fx(i-1))/2,h-7,'#bdb2bd',10)
       if(!bowed)light((x+fx(i-1))/2,y+H*.48,3,'#a47f7177')
     }
   }
   tune.forEach((n,i)=>{
     const z=y+15+i*step;text(fmt(n),L*.48,z,'#c9c2d6',Math.min(12,step*.8+1))
     line(L,z,R,z,i<tune.length/2?'#d2c8b6':'#e9b779',.7+i*.28)
   })
   const used=new Set()
   for(const [a,b,n] of [...recent].reverse()){
     const candidates=tune.map((base,i)=>({i,f:n-base})).filter(o=>o.f>=0&&o.f<=N).sort((u,v)=>u.f-v.f)
     const choice=candidates.find(x=>!used.has(x.i))
     if(!choice)continue
     const {i,f}=choice;used.add(i)
     const z=y+15+i*step,x=f?(bowed?fx(f):(fx(f-1)+fx(f))/2):L
     c.globalAlpha=lit.get(n);c.shadowBlur=12;c.shadowColor=gold
     line(x,z,R,z,gold,2.4);light(x,z,Math.min(r,step*.65),gold)
     c.shadowBlur=0;text(fmt(n),x,z,'#241724',Math.min(r*.85,step*.57));c.globalAlpha=1
   }
 }else if(type==='drum'||type==='pads'){
   const all=[...new Set(notes.map(e=>e[2]))].sort((a,b)=>a-b)
   const selected=all.length>12?[...new Set([...lit.keys(),...all])].slice(0,12):all
   const dx=w/Math.max(1,selected.length),size=Math.min(H*.33,dx*.4)
   selected.forEach((n,i)=>{
     const x=dx*(i+.5),z=y+H*.44,col=lit.has(n)?gold:blue
     const cym=p.drums&&[42,44,46,49,51].includes(n)
     if(lit.has(n)){c.shadowBlur=23;c.shadowColor=gold}
     if(type==='pads'){
       rect(x-size,z-size,size*2,size*2,9,lit.has(n)?gold:'#414568')
     }else{
       light(x,z+4,size+2,'#080911');light(x,z,size,col);c.shadowBlur=0
       light(x,z,size*.93,lit.has(n)?'#fff0bb':cym?'#876446':'#343548')
       for(let j=0;j<8;j++)light(x+size*.84*Math.cos(j*Math.PI/4),z+size*.84*Math.sin(j*Math.PI/4),1.7,'#a3a2af')
       if(cym)light(x,z,size*.31,'#ba935f')
     }
     c.shadowBlur=0;text(fmt(n),x,z,lit.has(n)?'#372333':'white',Math.min(size*.71,15))
     const caption=p.drums?kit[n]||'MIDI '+n:p.name
     const fontSize=Math.min(12,dx*1.55/caption.length)
     if(fontSize>=9)text(caption,x,h-H*.115,col,fontSize)
   })
 }else if(type==='voice'){
   const near=notes.filter(([a,b])=>b>t-3.5&&a<t+6.5)
   const toY=n=>y+H*(.84-.66*Math.min(1,Math.max(0,(n-45)/33)))
   const xx=a=>w*(.35+(a-t)/10)
   for(const key of [48,60,72]){line(0,toY(key),w,toY(key),'#ffffff22');text(fmt(key),20,toY(key)-7,'#b6b5cf',10)}
   for(const [a,b,n]of near){
      const active=a<=t&&b>t
      rect(xx(a),toY(n)-3,Math.max(3,(b-a)*w/10-2),6,3,active?gold:b<t?'#676381':blue)
      if(active){c.shadowColor=gold;c.shadowBlur=16;light(w*.35,toY(n),6,gold);c.shadowBlur=0;text(fmt(n),w*.35,toY(n)-14,gold)}
   }
   line(w*.35,y,w*.35,h,'#ffdfa675')
 }else{
   const keys=notes.map(n=>n[2]),lo=Math.min(54,...keys.slice(0,4000)),hi=Math.max(72,...keys.slice(0,4000)),dx=w/(hi-lo+2)
   if(type==='wind')rect(3,y+.27*H,w-6,.45*H,22,'#917549')
   for(let n=lo;n<=hi;n++){
     const x=dx*(n-lo+1),z=y+H*.5,col=lit.has(n)?gold:blue
     if(lit.has(n)){c.shadowColor=gold;c.shadowBlur=12}
     if(type==='wind')light(x,z,Math.min(dx*.37,H*.13),lit.has(n)?gold:'#221d28')
     if(type==='harp'){line(x,y+9,x,h-25,col,lit.has(n)?4:n%12===0?2:1);if(lit.has(n))light(x,z,5,gold)}
     if(type==='bars')rect(x-dx*.4,y+10,dx*.8,(H-38)*(1-.43*(n-lo)/(hi-lo)),4,lit.has(n)?gold:n%2?'#85644b':'#a78161')
     c.shadowBlur=0;if(n%12===0||lit.has(n))text(fmt(n),x,h-12,col)
   }
 }
 c.restore()
}
