import React,{useMemo,useEffect} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import {Physics,RigidBody,CuboidCollider,useRapier} from '@react-three/rapier'
import {PerspectiveCamera} from '@react-three/drei'
import * as T from 'three'
import {blocks,height,hall} from './hall'
import {people} from './people'
import {get,set,useGame} from './game'
import {effect,listener} from './audio'
import {stick} from './Touch'
const keys=new Set<string>()

let yaw=0,pitch=0,round=-1,steps=0
function World(){
 const room=useMemo(hall,[]),crowd=useMemo(people,[])
 const {world,rapier}=useRapier()
 const shape=useMemo(()=>new rapier.Ball(.21),[rapier])
 useEffect(()=>{
 const down=(e:KeyboardEvent)=>keys.add(e.code),up=(e:KeyboardEvent)=>keys.delete(e.code),blur=()=>keys.clear()
 function look(e:MouseEvent){
 const s=get();if(s.touch||s.home||s.panel||(!document.pointerLockElement&&!e.buttons))return
 yaw-=e.movementX*.002*s.sensitivity;pitch=T.MathUtils.clamp(pitch-e.movementY*.002*s.sensitivity,-1.41,1.41)
 }
 window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);window.addEventListener('mousemove',look)
 return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);window.removeEventListener('mousemove',look)}
 },[])
 useFrame(({camera,clock},dt)=>{
 const c=camera as T.PerspectiveCamera,s=get(),t=clock.elapsedTime,p=c.position
 if(!c.isPerspectiveCamera)return
 const d=Math.min(dt,.06),alpha=1-Math.exp(-5*d)
 if(s.home){
 p.set(.48*Math.sin(t*.13),4.55+.12*Math.sin(t*.21),9.7+.45*Math.sin(t*.11))
 c.rotation.set(-.065,0,0,'YXZ');c.filmOffset=-Math.min(6.4,4*c.aspect);c.fov=61
 if(s.touch&&c.aspect>=1)c.filmOffset=-Math.min(13,6.2*c.aspect)
 if(s.touch&&c.aspect<1){c.rotation.x=-.27;c.filmOffset=0;c.fov=71}
 }else{
 if(round!==s.round){round=s.round;yaw=0;pitch=0;p.x=0;p.z=9;keys.clear()}
 
 if(s.seated&&p.z>=-3.7&&p.z<14.25&&Math.abs(p.x)<1.35){
 p.set(1.9,p.y,-3+Math.round((p.z+3)/1.5)*1.5)
 }
 if(!s.seated&&p.x===1.9&&p.z>=-3&&p.z<14)p.x=1
 c.filmOffset*=1-alpha;c.fov+=(69-c.fov)*alpha
 if(s.touch&&!s.panel){
 const sensitivity=s.sensitivity*2.6/Math.min(innerWidth,innerHeight)
 yaw-=stick.dx*sensitivity
 pitch=T.MathUtils.clamp(pitch-stick.dy*sensitivity,-1.41,1.41)
 stick.dx=stick.dy=0
 }
 c.rotation.set(pitch,yaw,0,'YXZ')
 const axis=(a:string,b:string)=>Number(keys.has(a))-Number(keys.has(b))
 const f=axis('KeyW','KeyS')+stick.y,r=axis('KeyD','KeyA')+stick.x
 if(!s.panel&&!s.seated&&(f||r)){
 const run=keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(stick.x,stick.y)>.9
 const speed=d*(run?5.5:3.1)/Math.max(1,Math.hypot(f,r))
 function free(x:number,z:number){return Math.abs(x)<10.56&&z<16.18&&z>-11.6&&!world.intersectionWithShape({x,y:1,z},{x:0,y:0,z:0,w:1},shape)}
 const x=p.x+(r*Math.cos(yaw)-f*Math.sin(yaw))*speed,z=p.z-(f*Math.cos(yaw)+r*Math.sin(yaw))*speed
 if(free(x,p.z))p.x=x
 if(free(p.x,z))p.z=z
 steps+=speed*Math.hypot(f,r);if(steps>.99){steps=0;effect('step',p.x,p.z)}
 }
 p.y+=(height(p.z)+(s.seated?1.12:1.69)-p.y)*alpha
 listener(p.x,p.z,yaw)
 const near=p.z>14?'출입구':Math.hypot(p.x,p.z+8)<1.8?'연단':Math.hypot(Math.abs(p.x)-4,p.z+9)<2.8?'진행석':p.z<-3.95&&Math.abs(p.x)>8?'운영 스태프':p.z>-3.95&&p.z<14.4&&Math.abs(p.x)>.48?'학생':''
 if(near!==s.near)set({near})
 }
 c.updateProjectionMatrix();room.refresh();crowd.update(t,c)
 })
 return <>
 <primitive object={room.root}/><primitive object={crowd.root}/>
 <RigidBody type="fixed" colliders={false}>{blocks.map(([x,z,w,l],i)=><CuboidCollider key={i} args={[w/2,2,l/2]} position={[x,1,z]}/>)}</RigidBody>
 <hemisphereLight intensity={1.38} color="#ffeada" groundColor="#756480"/>
 <directionalLight position={[3,9,-5]} intensity={1.95} color="#fff0dc"/>
 {[-7,0,7].map(x=><pointLight key={x} position={[x,6,-6]} intensity={115} distance={13} color="#ffcb91"/>)}
 <pointLight position={[0,6,3]} intensity={62} color="#ffcb9c"/>
 </>
}
export default function Scene(){
 const q=useGame(s=>s.quality),touch=useGame(s=>s.touch)
 return <Canvas dpr={touch?[1,1.25,1.5][q]:[.75,1,1.5][q]} gl={{antialias:!get().touch}} onCreated={({gl})=>gl.domElement.addEventListener('webglcontextlost',()=>set({panel:'error'}))}>
 <PerspectiveCamera makeDefault position={[0,4,9]} near={.045} far={65}/>
 <React.Suspense fallback={null}><Physics timeStep={1/30}><World/></Physics></React.Suspense>
 </Canvas>
}


