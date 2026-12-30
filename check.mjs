import {createServer} from 'vite'
import assert from 'node:assert/strict'
const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom',optimizeDeps:{noDiscovery:true}})
const random=Math.random
try{
 const {set,get,start,vote,next,outcome,speak,agendas,waits,duration,lengths}=await vite.ssrLoadModule('/game.ts')
 for(const length of lengths)for(let agenda=0;agenda<agendas.length;agenda++)for(const scenario of [0,1,2])for(const seed of [0,.999]){
 set({agenda,scenario,length});start();next();next();next()
 if(scenario===1){assert.equal(get().phase,16);next();assert.equal(outcome(get()),'무산');continue}
 if(scenario===2){assert.equal(get().phase,15);next()}
 assert.equal(get().phase,2)
 for(let i=0;i<length;i++){
 while(!waits(get()))next()
 assert.equal(get().agenda,(agenda+i)%5)
 assert.equal(get().phase,7);speak(agendas[agenda][2]);next();next()
 assert.equal(get().qa,i+1);assert.equal(get().phase,7);next();assert.equal(get().phase,8)
 while(!waits(get()))next();assert.equal(get().phase,10);next();assert.equal(get().phase,11)
 Math.random=()=>seed;vote(1);Math.random=random
 const s=get();assert.equal(s.yes+s.pass+s.no,s.count)
 assert.equal(outcome(s),seed?'가결':'부결')
 next()}
 assert.equal(get().history.length,length);next();assert.equal(get().phase,14)
 }
 console.log('90 scenario checks passed')
 for(const length of lengths){
 set({length,scenario:0,pace:2,agenda:0});start();let seconds=0
 while(get().phase!==14){if(!waits(get()))seconds+=duration(get());if(get().phase===11)vote(1);else next()}
 console.log(length,seconds)
 }
}finally{Math.random=random;await vite.close()}

