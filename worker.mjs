import {loadBank,render,wav} from './ensemble.mjs'
const data=loadBank()
self.onmessage=async ({data:score})=>{
  try{
    const audio=await render(score,await data,{sampleRate:32000})
    const result=wav(audio)
    self.postMessage({result},[result.buffer])
  }catch(error){self.postMessage({error:error.message})}
}
