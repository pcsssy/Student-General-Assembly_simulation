import {get} from './game'
let ctx:AudioContext,noise:AudioBuffer,echo:DelayNode
export function enable(){
 if(!window.AudioContext)return
 if(!ctx){
 ctx=new AudioContext()
 noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 echo=ctx.createDelay();echo.delayTime.value=.16
 const gain=ctx.createGain();gain.gain.value=.16;echo.connect(gain).connect(ctx.destination)
 }
 void ctx.resume()
}
export function effect(type:string,x=0,z=-8){
 const s=get()
 if(!ctx||s.muted||s.home||s.panel==='pause')return
 const clap=['박수','환호','폐회'].includes(type)
 if(type==='환호')for(let j=0;j<16;j++){
 const osc=ctx.createOscillator(),env=ctx.createGain(),at=ctx.currentTime+Math.random()*.5
 osc.frequency.setValueAtTime(220+Math.random()*140,at);osc.frequency.linearRampToValueAtTime(350+Math.random()*280,at+.33);osc.frequency.linearRampToValueAtTime(250,at+1)
 env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(.013*s.master*s.fx/10000,at+.23);env.gain.linearRampToValueAtTime(0,at+1.1)
 osc.connect(env).connect(ctx.destination);env.connect(echo);osc.start(at);osc.stop(at+1.1)
 }
 const [hz,len,vol]=({step:[180,.15,.45],chair:[600,.31,.21],mic:[1100,.09,.055],gavel:[520,.35,1],crowd:[370,.96,.24]} as Record<string,number[]>)[type]||[1700,.12,.15]
 for(let i=0;i<(clap?76:type==='gavel'?3:1);i++){
 const at=ctx.currentTime+(clap?Math.random()*1.9:i*.31)
 const g=ctx.createGain(),pos=ctx.createPanner(),f=ctx.createBiquadFilter()
 pos.refDistance=5;pos.rolloffFactor=.5;pos.positionX.value=clap?Math.random()*18-9:x;pos.positionZ.value=clap?Math.random()*14-3:z
 g.gain.setValueAtTime(Math.max(.00001,vol*s.master*s.fx/10000),at);g.gain.exponentialRampToValueAtTime(.00001,at+len)
 f.frequency.value=hz+Math.random()*hz
 const src=type==='mic'?ctx.createOscillator():ctx.createBufferSource()
 if('buffer' in src)src.buffer=noise
 src.connect(f).connect(g).connect(pos);pos.connect(ctx.destination);pos.connect(echo);src.start(at);src.stop(at+len)
 }
}
export function listener(x:number,z:number,yaw:number){
 if(ctx?.listener.forwardX){const l=ctx.listener;l.positionX.value=x;l.positionZ.value=z;l.forwardX.value=-Math.sin(yaw);l.forwardZ.value=-Math.cos(yaw)}
}
let active:SpeechSynthesisUtterance|undefined
export const isSpeaking=()=>Boolean(active&&window.speechSynthesis?.speaking)
export function say(name:string,msg:string,onFailure?:()=>void){
 const s=get()
 if(!window.speechSynthesis)return
 active=undefined
 speechSynthesis.cancel()
 if(!s.voice||s.muted||!s.master||!msg)return
 const u=new SpeechSynthesisUtterance(msg);u.lang='ko-KR';u.volume=s.master*s.voice/10000;u.pitch=name==='총학생회장'?.86:name==='사회자'?1.12:1;u.rate=s.speed
 const voices=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('ko'))
 if(voices.length)u.voice=voices[name.length%voices.length]
 u.onstart=()=>{active=u}
 u.onend=()=>{if(active===u)active=undefined}
 u.onerror=e=>{if(active===u)active=undefined;if(!['canceled','interrupted'].includes(e.error))onFailure?.()}
 speechSynthesis.speak(u)
}



