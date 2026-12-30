import * as T from 'three'
import {seats} from './hall'
import {get} from './game'
export function people(){
 const root=new T.Group(),dummy=new T.Object3D(),part=new T.Object3D()
 const bodies=[...seats,...[-5,-3,3,5].map(x=>({x,y:1.05,z:-9.55})),{x:10,y:0,z:-4.9},{x:-10,y:0,z:-4.9}]
 const meshes=[1,0].map(n=>{
 const mesh=new T.InstancedMesh(new T.SphereGeometry(.5,n?12:7,n?10:5),new T.MeshStandardMaterial(),6500)
 mesh.frustumCulled=false;root.add(mesh);return mesh
 })
 const forward=new T.Vector3()
 let time=-1
 function update(t:number,cam:T.Camera){
 const s=get()
 if(t-time<1/[10,19,28][s.quality])return
 time=t
 cam.getWorldDirection(forward)
 meshes.forEach(m=>m.count=0)
 bodies.forEach(({x,y,z},i)=>{
 if(i>=120&&i%10===0&&i<240)return
 const seed=i*37%101,staff=i>=240,stage=staff&&i<244,p=s.home?0:s.phase
 if(i>=244)z+=Math.min(19,p===13?(t%10)*2:p===0?Math.max(0,15-(t%20)*2):0)
 const dx=cam.position.x-x,dz=cam.position.z-z,near=dx*dx+dz*dz<[20,57,110][s.quality]||staff
 if(s.touch&&dx*forward.x+dz*forward.z>1.5&&Math.abs(forward.y)<.5)return
 const mesh=meshes[+near],beat=t*(3+seed%4)+seed
 const speaking=i===({7:123,8:41,9:171,3:240,4:242,5:240,6:241,1:243,12:243} as Record<number,number>)[p]
 const clap=(p===4||p===13||['박수','환호'].includes(s.reaction))&&seed%3!==1
 const raised=(p===10||p===7||p===11)&&seed%5===1
 const stood=staff||speaking||((p===13||s.reaction==='환호')&&seed%4===0&&Math.sin(beat*.25)>-.5)
 const skin=['#eab089','#f4c69e','#bd8164','#e7a07b'][seed%4],hair=['#241a19','#171719','#372420','#19151a','#50352b'][seed%5],coat=staff?'#182541':['#172646','#233255','#66212b','#294336','#1b1d26','#9b8879','#293764','#e4d5c2','#422036'][seed%9]
 dummy.position.set(x,y+(stood?.39:0)+(i>=244?Math.max(0,(z+3)*.14):0),z)
 dummy.rotation.y=stage?0:Math.PI
 if(i>=244)dummy.rotation.y=p===13?0:Math.PI
 dummy.updateMatrix()
 function add(col:string,X:number,Y:number,Z:number,w:number,h:number,d:number,rz=0,ry=0){
 part.position.set(X,Y,Z);part.rotation.set(0,ry,rz);part.scale.set(w,h,d);part.updateMatrix();part.matrix.premultiply(dummy.matrix)
 const idx=mesh.count++;mesh.setMatrixAt(idx,part.matrix);mesh.setColorAt(idx,new T.Color(col))
 }
 const head=1.285+seed*.00085+Math.sin(beat*.45)*.012,turn=near&&(s.speaker==='나'||dx*dx+dz*dz<4)?Math.atan2(dx,dz)-dummy.rotation.y:.32*Math.sin(beat*.28)
 add(coat, .0,.831,0,.54,.83,.385)
 add(coat,0,1.064,0,.62,.29,.36)
 add(skin,0,head,0,.345,.442,.37)
 add(hair,0,head+.111,-.045,.407,.355,.402)
 add(hair,-.061*Math.sin(turn),head-.004,-.115*Math.cos(turn),.39,seed%3?.37:.69,.262,0,turn)
 if(seed%4===0)add(hair,0,head+.17,-.202,.236,.239,.23)
 if(near){
 for(const k of [-1,1]){
 add('#231c20',.17*Math.sin(turn)+k*.067*Math.cos(turn),head,.17*Math.cos(turn)-k*.067*Math.sin(turn),.029,.024,.027)
 add(skin,k*.172,head-.02,0,.053,.085,.062)
 }
 add('#813f36',.168*Math.sin(turn),head-.092,.168*Math.cos(turn),.076,speaking?.035+.026*Math.sin(beat*3):.013,.026,0,turn)
 add('#eee0c9',0,1.12,0,.4,.075,.382)
 }
 for(const k of [-1,1]){
 const up=(raised&&k===1)||clap
 const X=clap?.13+.09*Math.sin(beat*2):.34
 add(seed%5?'#ded5ca':coat,k*.29,up?1.085:.87,up?.125:.04,.177,.49,.18,k*(up?-.32:.13))
 if(near||up)add(skin,k*X,up?(clap?1.18:1.53):.68,clap?.378:up?.15:.22,.126,.178,.137)
 if(up)add('#ece0cc',k*(clap?.21:.36),clap?1.12:1.36,clap?.25:.14,.14,.357,.157,k*(clap?.69:0))
 if(!stood&&near){add('#31313b',k*.132,.53,.19,.22,.21,.48);add('#222431',k*.132,.291,.343,.18,.51,.2)}
 if(stood)add('#242430',k*.123,.03,0,.212,.91,.24,k*(i>=244?.12*Math.sin(beat):0))
 }
 })
 meshes.forEach(m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})
 }
 return {root,update}
}

