import {readFileSync,writeFileSync} from 'node:fs'
import {midi,render,wav,bankURL} from './ensemble.mjs'
import ferry from './ferry.mjs'
const [path,output='ferry']=process.argv.slice(2)
const score=path?JSON.parse(readFileSync(path,'utf8')):ferry
const bytes=readFileSync(bankURL)
const sound=await render(score,bytes)
writeFileSync(output+'.wav',wav(sound))
writeFileSync(output+'.mid',midi(score))
console.log(score.title, sound.left.length/sound.sampleRate, 'seconds')
