import * as T from 'three'
import {get,phases,agendas,outcome} from './game'

export const seats=Array.from({length:240},(_,i)=>{
 const r=Math.floor(i/10)%12
 return {x:(i<120?-1:1)*(1.9+i%10*.84),y:r*.21,z:-3+r*1.5}
})
export const blocks=seats.map(({x,z})=>[x,z,.82,.79]).concat([[0,-8,1.2,.8],[4,-9,4,1.6],[-4,-9,4,1.6],[-9,-9,1.4,1.4],[9,-9,1.4,1.4],[0,-12.3,22,1]])
export const height=(z:number)=>z<-7?1.05:z<-5.5?Math.floor((-5.5-z)/.25)*.175:Math.max(0,Math.min(11,Math.floor((z+3.75)/1.5)))*.21
export function batch(root:T.Group){
 const packs=new Map<string,{geo:T.BufferGeometry,m:T.Matrix4[],c:T.Color[],lit:boolean}>(),d=new T.Object3D()
 return {
 add(shape:string,color:string,x:number,y:number,z:number,w:number,h:number,l:number,rx=0,ry=0,rz=0){
 if(!packs.has(shape))packs.set(shape,{geo:shape==='oval'?new T.SphereGeometry(.5,12,9):shape==='pole'?new T.CylinderGeometry(.5,.5,1,14):new T.BoxGeometry(),m:[],c:[],lit:shape==='light'})
 const p=packs.get(shape)!
 d.position.set(x,y,z);d.rotation.set(rx,ry,rz);d.scale.set(w,h,l);d.updateMatrix()
 p.m.push(d.matrix.clone());p.c.push(new T.Color(color))
 },
 finish(){for(const {geo,m,c,lit} of packs.values()){
 const mesh=new T.InstancedMesh(geo,lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.79}),m.length)
 m.forEach((v,i)=>{mesh.setMatrixAt(i,v);mesh.setColorAt(i,c[i])});root.add(mesh)
 }}
 }
}
export function paint(draw:(c:CanvasRenderingContext2D)=>void,w=1536,h=640){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d')!)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
export function hall(){
 const flags:T.CanvasTexture[]=[]
 const root=new T.Group(),b=batch(root),a=b.add.bind(b)
 function plane(tex:T.Texture,x:number,y:number,z:number,w:number,h:number,ry=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
 m.position.set(x,y,z);m.rotation.y=ry;root.add(m);return m
 }
 function label(str:string,bg:string,fg='#ffffff'){
 return paint(c=>{c.fillStyle=bg;c.fillRect(0,0,1536,160);c.fillStyle=fg;c.textAlign='center';c.font='bold 90px Malgun Gothic';c.fillText(str,768,111,1450)},1536,160)
 }
 const glow=paint(c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fffbe9');g.addColorStop(.1,'#ffdfa68c');g.addColorStop(.38,'#ffc38228');g.addColorStop(1,'#ffb86200');c.fillStyle=g;c.fillRect(0,0,128,128)},128,128)
 const sm=new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false})
 function lamp(x:number,y:number,z:number,w:number){
 const s=new T.Sprite(sm);s.position.set(x,y,z);s.scale.setScalar(w);root.add(s)
 }
 a('box','#2d2831',0,-.14,2,23,.25,32)
 a('box','#201c20',0,11.4,2,23,.4,32)
 a('box','#392221',0,5,-13.3,23,12,.4)
 a('box','#994f2b',0,.48,-10,22.8,1.03,6)
 for(let i=0;i<92;i++)a('box',['#c5874f','#b67844','#ad7141','#bc7e49'][i%4],i*.25-11.375,1,-10,.246,.1,6)
 a('light','#ffd599',0,.94,-6.99,22,.046,.03)
 for(let i=0;i<6;i++){
 a('box','#b57642',0,.175*i+.08,-5.625-i*.25,21.8,.17,.25)
 a('light','#ffc580',0,.175*i+.153,-5.49-i*.25,21.8,.016,.015)
 }
 for(let r=0;r<12;r++){
 const z=-3+r*1.5
 a('box','#47404a',0,r*.21-.17,z,23,.34,1.5)
 a('box','#61262c',0,r*.21+.01,z,2.83,.02,1.5)
 for(const k of [-1,1])a('light','#ffd497',1.32*k,r*.21+.025,z,.032,.012,1.49)
 }
 a('box','#423843',0,2.2,15.5,23,.22,2.5)
 a('box','#724733',0,6,16.8,23,12,.4)
 for(let i=-22;i<=22;i++){
 a('box','#19191e',i*.5,10.98,2,.44,.3,30)
 a('box',i%2?'#7f4430':'#6d3823',i*.5,5.6,-12.95,.477,11,.22)
 }
 for(let i=0;i<9;i++){
 const z=-10+i*3
 a('box','#161923',0,10.64,z,23,.34,.5)
 for(let j=-4;j<=4;j++){
 a('light','#fff5d4',j*2.4,10.45,z,.46,.05,.25);lamp(j*2.4,10.38,z,1.95)
 }}
 for(const k of [-1,1]){
 for(let i=0;i<60;i++){
 const z=i*.5-13
 a('box',i%2?'#965334':'#80442f',11.37*k,5.5,z,.25,11,.489)
 if(i%6===0){
 a('box','#382529',11.12*k,5.5,z,.4,11,.23)
 a('light','#ffcb81',10.9*k,6.1,z,.05,5.8,.066)
 lamp(10.85*k,7,z,2)
 }}
 for(let j=0;j<18;j++)a('pole',j%2?'#5d121f':'#821e2a',k*(6.75+j*.27),5.8,-12,.39,10,.58)
 for(let i=0;i<5;i++)a('box','#191b20',k*9.5,6.8-i*.49,-10,.98,.46,.9,.08)
 a('box','#202129',9*k,1.78,-9,1.4,1.5,1.36)
 a('box','#673920',4*k,1.53,-9,4,.97,1)
 a('box','#c68c56',4*k,2.04,-9,4.1,.09,1.1)
 plane(label(k<0?'총 학생 회 장     ·     부 회 장':'사 회 자     ·     회 의 서 기','#172645'),k*4,1.68,-8.486,3.8,.4)
 a('box','#362728',k*5,3.8,16.49,3,3,.2)
 plane(label('←    나가는 곳    EXIT','#08735d'),k*5,5.6,16.35,2.5,.36,Math.PI)
 for(let j=0;j<4;j++){
 const z=-3+j*5
 const flag=paint(c=>{c.fillStyle=j%2?'#871f30':'#142d58';c.fillRect(0,0,320,1024);c.textAlign='center';c.fillStyle='#f7d897';c.font='bold 155px Georgia';c.fillText('H',160,198);c.fillStyle='white';c.font='bold 85px Malgun Gothic';[...'해온대학교'].forEach((ch,i)=>c.fillText(ch,160,388+i*124))},320,1024)
 flags.push(flag);plane(flag,k*10.84,6.3,z,1.6,4.95,-k*Math.PI/2)
 }
 }
 a('box','#793c20',0,1.62,-8,1.08,1.14,.65)
 a('box','#c4864e',0,2.22,-8,1.22,.1,.8)
 a('pole','#171921',0,2.44,-8,.038,.44,.038,-.5)
 a('oval','#181819',0,2.64,-8.12,.1,.1,.19)
 a('box','#0e121b',0,5.19,-12.22,13.26,5.68,.35)
 const banner=plane(label('정기 학생총회','#f3e7ce','#112954'),0,8.95,-11.93,13.5,1.18)
 const screen=plane(paint(()=>{}),0,5.19,-12,12.96,5.4)
 let last='',previous=''
 function refresh(){
 const s=get(),p=s.home?0:s.phase,title=p===0?'정기 학생총회':p===12?outcome(s):phases[p]
 if(s.school!==previous){
 previous=s.school;last=''
 const old=banner.material.map
 banner.material.map=label('2026학년도   '+s.school+'   정기 학생총회','#f3e7ce','#112954')
 old?.dispose()
 flags.forEach((tex,j)=>{
 const c=(tex.image as HTMLCanvasElement).getContext('2d')!
 c.fillStyle=j%2?'#871f30':'#142d58';c.fillRect(0,0,320,1024)
 c.textAlign='center';c.fillStyle='#f7d897';c.font='bold 104px Malgun Gothic';c.fillText('◆',160,170)
 c.fillStyle='white';const letters=Array.from(s.school.replace(/\s/g,''))
 if(letters.length<=9){
 const step=Math.min(126,700/letters.length);c.font='bold '+Math.floor(step*.76)+'px Malgun Gothic'
 letters.forEach((ch,i)=>c.fillText(ch,160,650+(i-(letters.length-1)/2)*step))
 }else{
 c.save();c.translate(160,586);c.rotate(Math.PI/2);c.font='bold 96px Malgun Gothic';c.fillText(s.school,0,30,770);c.restore()
 }
 tex.needsUpdate=true
 })
 }
 const sub=p===0?'STUDENT ASSEMBLY    /    2026':p===12?'찬성  '+s.yes+'      반대  '+s.no+'      기권  '+s.pass:agendas[s.agenda][0]
 if(last===title+sub)return
 last=title+sub
 const t=screen.material.map!,c=(t.image as HTMLCanvasElement).getContext('2d')!
 const g=c.createLinearGradient(0,0,1450,500);g.addColorStop(0,'#11224e');g.addColorStop(.53,'#204c96');g.addColorStop(1,'#091b49');c.fillStyle=g;c.fillRect(0,0,1536,640)
 for(let i=0;i<40;i++){c.strokeStyle='#75beff55';c.lineWidth=2;c.beginPath();c.moveTo(0,320+i*9);c.bezierCurveTo(510,950,1280,390+i*12,1536,112+i*14);c.stroke()}
 c.textAlign='center';c.fillStyle='#ffdda0';c.font='bold 52px Malgun Gothic';c.fillText('2 0 2 6    '+s.school,768,176,1390)
 c.fillStyle='white';c.font='bold 156px Malgun Gothic';c.fillText(title,768,381,1380);c.font='bold 39px Malgun Gothic';c.fillText(sub,768,495,1420);t.needsUpdate=true
 }
 for(const {x,y,z} of seats){
 a('box','#351e27',x,y+.3,z,.7,.58,.55)
 a('box','#762431',x,y+.68,z+.26,.75,.89,.17,-.09)
 a('oval','#9a3340',x,y+1.1,z+.295,.748,.18,.17)
 a('box','#aa6640',x+.386,y+.58,z,.085,.08,.72)
 a('box','#211a21',x+.386,y+.29,z,.08,.54,.5)
 }
 for(let i=-5;i<=5;i++){a('pole','#202025',i*1.85,9.98,-7,.48,.75,.48,.48);lamp(i*1.85,9.62,-7.16,3.75)}
 const shade=paint(c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#130906ee');g.addColorStop(.54,'#180b0799');g.addColorStop(1,'#19090500');c.fillStyle=g;c.fillRect(0,0,128,128)},128,128)
 for(const [x,z,w,l] of blocks.slice(240,-1)){
 const sh=plane(shade,x,1.055,z,w*1.9,l*2.7)
 sh.rotation.x=-Math.PI/2;sh.material.transparent=true;sh.material.depthWrite=false
 }
 b.finish();refresh()
 return {root,refresh}
}


