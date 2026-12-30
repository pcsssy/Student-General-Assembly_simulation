import React,{useEffect,useRef,useState} from 'react'
import {useGame} from './game'
import {say} from './audio'

export function Recorder({submit}:{submit:(text:string,voice?:string,ext?:string)=>void}){
 const [clip,setClip]=useState(''),[error,message]=useState(''),[status,change]=useState('idle')
 const recorder=useRef<MediaRecorder|null>(null),cancelled=useRef(false),timer=useRef(0)
 const [seconds,time]=useState(0)
 function stop(){
 window.clearInterval(timer.current)
 const rec=recorder.current
 if(rec&&rec.state!=='inactive')rec.stop()
 rec?.stream.getTracks().forEach(t=>t.stop())
 }
 useEffect(()=>()=>{cancelled.current=true;stop()},[])
 useEffect(()=>()=>{if(clip)URL.revokeObjectURL(clip)},[clip])
 const data=useRef<Blob|null>(null)
 async function record(){
 message('');change('pending');setClip('');time(0)
 window.speechSynthesis?.cancel()
 let stream:MediaStream|undefined
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(cancelled.current){stream.getTracks().forEach(t=>t.stop());return}
 const rec=recorder.current=new MediaRecorder(stream),parts:Blob[]=[]
 rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
 rec.onerror=()=>{message('녹음에 실패했습니다. 입력 장치를 확인해 주세요.');stop()}
 rec.onstop=()=>{
 stop()
 if(cancelled.current)return
 change('idle')
 if(!parts.length){message('녹음된 소리가 없습니다. 다시 녹음해 주세요.');return}
 data.current=new Blob(parts,{type:rec.mimeType||parts[0].type})
 setClip(URL.createObjectURL(data.current))
 }
 rec.start();change('recording')
 const start=performance.now()
 timer.current=window.setInterval(()=>{
 const n=Math.floor((performance.now()-start)/1000)
 time(n);if(n>=120)stop()
 },250)
 }catch{
 stream?.getTracks().forEach(t=>t.stop())
 change('idle');message('마이크를 사용할 수 없습니다. 브라우저 권한과 입력 장치를 확인하거나 아래에 발언을 입력하세요.')
 }
 }
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return <p>마이크 녹음은 지원되는 브라우저의 HTTPS 또는 로컬 환경에서 사용해 주세요.</p>
 return <div className="recorder">
 <button disabled={status==='pending'} onClick={status==='recording'?stop:record}>{status==='pending'?'마이크 허용 대기 중':status==='recording'?'■ 녹음 끝내기 · '+seconds+'초 / 120초':clip?'다시 녹음':'● 내 목소리 녹음'}</button>
 {clip&&<><audio aria-label="녹음 미리 듣기" src={clip} controls/><button className="primary" onClick={()=>{if(data.current)submit('내 목소리로 발언',URL.createObjectURL(data.current),data.current.type.includes('mp4')?'.mp4':data.current.type.includes('ogg')?'.ogg':'.webm')}}>녹음으로 발언하기</button></>}
 <small>녹음은 이번 회차에만 보관하며 내용은 자동 채점하지 않습니다.</small>
 {error&&<p role="alert">{error}</p>}</div>
}

export function Replay(){
 const s=useGame(),[info,show]=useState('')
 const current=useRef<HTMLAudioElement|null>(null)
 function stop(){
 window.speechSynthesis?.cancel()
 current.current?.pause();current.current=null
 }
 useEffect(()=>()=>stop(),[])
 return <><p>이번 회차의 발언입니다. 처음으로 돌아가면 기록이 사라집니다.</p>
 {!s.log.length&&<p>아직 발언이 없습니다. 질의응답이나 자유발언에서 {s.touch?'손들기를':'Space를'} 눌러 주세요.</p>}
 {info&&<p role="status">{info}</p>}
 {s.log.map((entry,i)=><div className="record" key={i}><small>{i+1} · {entry.title} / {entry.question?'질문':'의견'}</small>
 {entry.voice?<><audio controls src={entry.voice} onPlay={e=>{if(current.current!==e.currentTarget)stop();current.current=e.currentTarget;show('')}}/><a download={'발언-'+(i+1)+entry.ext} href={entry.voice}>녹음 저장</a></>:<>
 <p>{entry.text}</p>
 <div className="row"><button onClick={()=>{
 stop()
 if(!window.speechSynthesis){show('이 브라우저에서는 음성 읽기를 지원하지 않습니다.');return}
 if(!s.master||s.muted||!s.voice){show('음소거를 해제하고 음성 볼륨을 확인해 주세요.');return}
 show('');say('나',entry.text,()=>show('한국어 음성을 재생하지 못했습니다. 기기의 음성 설정을 확인해 주세요.'))
 }}>▷ 다시 듣기</button><button onClick={stop}>정지</button></div></>}
 </div>)}</>
}

