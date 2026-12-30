import {isSpeaking} from './audio'
import React,{useEffect,useState} from 'react'
import {get,useGame,next,waits,duration} from './game'

// 이 컴포넌트만 갱신해 시계 때문에 강당 전체가 다시 그려지지 않게 한다.
export function Clock(){
 const s=useGame(),manual=waits(s),seconds=duration(s)
 const [fraction,update]=useState(0)
 useEffect(()=>{
 if(s.panel||manual||s.pace===0)return
 let last=performance.now(),elapsed=fraction*seconds
 const tick=setInterval(()=>{
 const now=performance.now()
 if(!document.hidden)elapsed+=Math.min(now-last,1000)/1000
 last=now
 update(Math.min(1,elapsed/seconds))
 if(elapsed<seconds)return
 if(isSpeaking()&&elapsed<seconds+5)return
 clearInterval(tick)
 const g=get();if(!g.panel&&g.pace&&g.phase===s.phase&&g.beat===s.beat&&g.reply===s.reply&&g.agenda===s.agenda)next()
 },200)
 return ()=>clearInterval(tick)
 },[s.panel,s.pace,manual,seconds])
 if(s.touch)return <div className="clock">{s.phase===11?'내 표를 선택하세요':manual?s.speaker==='나'?'다음 버튼으로 발언 마치기':'시간 제한 없음 · 손들기로 발언 신청':!s.pace?'다음을 눌러 진행':fraction>=1?'음성 재생 중':Math.ceil(seconds*(1-fraction))+'초 후 자동 진행'}</div>
 if(s.speaker==='나'&&s.log.at(-1)?.voice)return <div className="clock">녹음 발언　·　R 다시 듣기　/　Enter 발언 마치기</div>
 if(manual)return <div className="clock">{s.phase===11?'내 표를 선택하세요':'시간 제한 없음　·　Space 발언 신청　/　Enter '+(s.phase===7?'토론으로':'표결로')}</div>
 return <div className="clock">{s.pace===0?'수동 진행　·　Enter 다음 대사':fraction>=1?'음성 재생 중':'다음 대사까지 '+Math.ceil(seconds*(1-fraction))+'초'}　·　T {s.pace?'자동 진행 끄기':'자동 진행 켜기'}</div>
}



