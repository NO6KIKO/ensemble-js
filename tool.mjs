import {instruments,render,wav,midi,compile} from './ensemble.mjs'

// Provider-neutral tool definition. The host supplies the bank and keeps audio local.
const num={type:'number'},value={type:'integer',minimum:0,maximum:127}
const tuple=(items,description)=>({type:'array',description,prefixItems:items,minItems:items.length,maxItems:items.length})
const key={anyOf:[value,{type:'string',pattern:'^[A-Ga-g][#b]?-?[0-9]$'}]}
const events=(items)=>({type:'array',items})
export const tool={
  name:'perform_score',
  description:'Write an instrumental score in concert pitch. A beat is a quarter note, starting at zero. Put melodic voices on separate tracks. One drum kit maximum. Use rests, phrasing and dynamics.',
  parameters:{type:'object',additionalProperties:false,required:['title','bpm','tracks'],properties:{
    title:{type:'string'},bpm:{type:'number',minimum:10,maximum:500},
    tempo:events(tuple([num,num],'[beat, new BPM] in ascending order after beat 0')),
    tracks:{type:'array',minItems:1,maxItems:16,items:{type:'object',additionalProperties:false,required:['instrument','notes'],properties:{
      instrument:{type:'string',enum:instruments.map(x=>x.name)},
      volume:value,pan:value,reverb:value,chorus:value,
      notes:events(tuple([num,{anyOf:[key,{type:'array',items:key,minItems:1}]},num,{type:'integer',minimum:1,maximum:127}],'[beat, pitch like Bb3 or chord or drum number, duration in beats, velocity]')),
      cc:events(tuple([num,value,value],'[beat, controller, value] e.g. 11 expression, 64 pedal')),
      bend:events(tuple([num,{type:'number',minimum:-2,maximum:2}],'[beat, pitch bend in semitones] for this entire track'))
    }}}
  }}
}
export async function perform_score(score,bank){
  const {duration,events}=compile(score)
  const sound=await render(score,bank)
  return {duration,notes:events.filter(e=>e.op==='noteOn').length,audio:wav(sound),sequence:midi(score)}
}
