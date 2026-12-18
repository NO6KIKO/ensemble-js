import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {SpessaSynthProcessor,SoundBankLoader} from './vendor/core.mjs'
import {instruments,pitch,compile,patch,bankURL,attachBanks} from './ensemble.mjs'
import {perform_score} from './tool.mjs'
import ferry from './ferry.mjs'
import {mode,labels} from './views.mjs'
const views=new Set(instruments.map(mode))
assert.deepEqual(views,new Set(Object.keys(labels)))
const bank=readFileSync(bankURL)
const s=new SpessaSynthProcessor(44100)
await s.ready
await attachBanks(s,bank)
const failed=[]
for(const x of instruments){
  assert.equal(patch(x.zh).name,x.name)
  assert.equal(patch(x.name).name,x.name)
  assert.match(x.family,/^[A-Za-z ]+$/)
  assert.ok(labels[mode(x)])
  const c=x.drums?9:0
  s.controllerChange(c,0,x.bank);s.controllerChange(c,32,0);s.programChange(c,x.program)
  assert.equal(s.midiChannels[c].preset.name,x.name)
  const note=x.drums?38:60
  const l=new Float32Array(12032),r=new Float32Array(12032)
  s.noteOn(c,note,92)
  for(let i=0;i<l.length;i+=128)s.process(l,r,i,128)
  if(!l.some(y=>Math.abs(y)>1e-5)&&!r.some(y=>Math.abs(y)>1e-5))failed.push(x.name)
  s.stopAll(true)
}
s.destroy()
assert.equal(instruments.length,479)
assert.deepEqual(failed,[])
assert.equal(pitch('Bb3'),58)
assert.equal(patch('萨克斯').program,66)
assert.throws(()=>patch('unknown'))
assert.throws(()=>pitch('C12'))
assert.equal(compile(ferry).events.filter(x=>x.op==='noteOn').length,921)
const {audio,sequence,notes}=await perform_score(JSON.parse(readFileSync(new URL('example.json',import.meta.url))),bank)
assert.equal(Buffer.from(audio.subarray(0,4)).toString(),'RIFF')
assert.equal(Buffer.from(sequence.subarray(0,4)).toString(),'MThd')
assert.ok(audio.subarray(44).some(x=>x!==0))
console.log('OK',instruments.length,'patches,',notes,'test notes, WAV and MIDI')
