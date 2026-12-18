import {loadBank,render,play} from './ensemble.mjs'
import ferry from './ferry.mjs'

// Create/resume the AudioContext from a user gesture in the host application.
export async function prepare(score=ferry){
  const bytes=await loadBank()
  return render(score,bytes)
}
export function perform(context,audio,when=context.currentTime){
  return play(context,audio,when)
}
