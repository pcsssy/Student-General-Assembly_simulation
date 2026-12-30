import React,{useEffect,useRef} from 'react'
import {useGame,next,waits} from './game'

// Camera and movement are consumed independently by the render loop.
export const stick={x:0,y:0,dx:0,dy:0}
export const touchHelp=[
 ['왼쪽 패드','밀어서 이동 · 끝까지 밀면 달리기'],
 ['화면 드래그','빈 화면을 쓸어 시점 조작'],
 ['앉기','착석 또는 일어서기'],
 ['대화','학생·진행석·연단 근처에서 상호작용'],
 ['손들기','질의응답과 자유발언에서 발언 신청'],
 ['다음','다음 대사 또는 회의 순서로 이동'],
 ['자동 / 수동','자동 진행 켜기 또는 끄기'],
 ['Ⅱ 메뉴','발언 다시 듣기 · 환경설정 · 나가기']
]
type Pointer=React.PointerEvent<HTMLDivElement>
export function Touch({act}:{act:(code:string)=>void}){
 const s=useGame(), pad=useRef<HTMLDivElement>(null)
 const move=useRef(-1), look=useRef({id:-1,x:0,y:0})
 function resetMove(){
 move.current=-1
 stick.x=stick.y=0
 if(pad.current)pad.current.style.transform=''
 }
 function reset(){
 resetMove()
 look.current.id=-1
 stick.dx=stick.dy=0
 }
 useEffect(()=>{
 window.addEventListener('blur',reset)
 window.addEventListener('resize',reset)
 document.addEventListener('visibilitychange',reset)
 return ()=>{
 reset()
 window.removeEventListener('blur',reset)
 window.removeEventListener('resize',reset)
 document.removeEventListener('visibilitychange',reset)
 }
 },[])
 useEffect(()=>{if(s.seated)resetMove()},[s.seated])
 function steer(e:Pointer){
 if(move.current!==e.pointerId)return
 const box=e.currentTarget.getBoundingClientRect()
 const dx=e.clientX-box.left-box.width/2,dy=e.clientY-box.top-box.height/2
 const r=box.width*.35,n=Math.hypot(dx,dy)
 const scale=n<r*.09?0:1/Math.max(n,r)
 stick.x=dx*scale;stick.y=-dy*scale
 if(pad.current)pad.current.style.transform='translate('+stick.x*r+'px,'+(-stick.y*r)+'px)'
 }
 function release(e:Pointer){
 if(move.current===e.pointerId)resetMove()
 if(look.current.id===e.pointerId)look.current.id=-1
 }
 const releaseEvents={onPointerUp:release,onPointerCancel:release,onLostPointerCapture:release}
 const canTalk=[7,10].includes(s.phase)&&s.speaker!=='나'
 const near=s.near
 return <>
 <div className="swipe" aria-label="시점 조작" {...releaseEvents}
 onPointerDown={e=>{
 if(look.current.id!==-1)return
 e.currentTarget.setPointerCapture(e.pointerId)
 look.current={id:e.pointerId,x:e.clientX,y:e.clientY}
 }}
 onPointerMove={e=>{
 const pos=look.current
 if(e.pointerId!==pos.id)return
 stick.dx+=e.clientX-pos.x;stick.dy+=e.clientY-pos.y
 pos.x=e.clientX;pos.y=e.clientY
 }}/>
 <div className={'pad'+(s.seated?' disabled':'')} aria-label="이동 패드" {...releaseEvents}
 onPointerDown={e=>{
 if(move.current!==-1||s.seated)return
 e.currentTarget.setPointerCapture(e.pointerId);move.current=e.pointerId;steer(e)
 }} onPointerMove={steer}>
 <svg viewBox="0 0 100 100" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round"><path d="M44 13l6-6 6 6M44 87l6 6 6-6M13 44l-6 6 6 6M87 44l6 6-6 6"/></svg>
 <div ref={pad}/>
 </div>
 <div className="actions">
 {near&&!(near==='연단'&&canTalk)&&<button onClick={()=>act('KeyE')}>{near==='출입구'?'나가기':near==='연단'?'연단': '대화'}</button>}
 <button onClick={()=>act('KeyF')}>{s.seated?'일어나기':'앉기'}</button>
 {canTalk&&<button className="hand" onClick={()=>act('Space')}>손들기</button>}
 <button className="advance" onClick={next}>{waits(s)&&canTalk?(s.phase===7?'토론으로':'표결로'):'다음'} ›</button>
 </div>
 </>
}
