import React,{useEffect,useState,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {Clock} from './Clock'
import {School,AgendaList} from './Setup'
import {Recorder,Replay} from './Speech'
import {clearSpeech,paceNames,get,set,useGame,line,phases,agendas,next,vote,speak,start,outcome} from './game'
import {enable,say,effect} from './audio'
import './style.css'
import './mobile.css'
import {Touch,touchHelp} from './Touch'
const Scene=lazy(()=>import('./Scene'))
const paths={
 sound:'M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8 M18 5q7 7 0 14',
 mute:'M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6',
 full:'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
 agenda:'M5 4h14v17H5z M9 2v4m6-4v4M9 11h6m-6 5h5',
 keys:'M2 5h20v14H2zM6 9h.3m3.7 0h.3m3.7 0h.3m3.7 0h.3M6 12h.3m3.7 0h.3m3.7 0h.3m3.7 0h.3M9 15h6',
 settings:'M3 6h3m5 0h10M3 12h11m5 0h2M3 18h4m5 0h9M6 4h5v4H6zm8 6h5v4h-5zm-7 6h5v4H7z',
 arrow:'M4 12h16m-7-7 7 7-7 7',close:'M5 5l14 14M19 5 5 19',pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 play:'M6 4v16l13-8z'
}
function Icon({id}:{id:keyof typeof paths}){return <svg width="21" height="21" viewBox="0 0 24 24" fill={id==='play'?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d={paths[id]}/></svg>}
function lock(){
 if(get().touch)return
 try{document.querySelector('canvas')?.requestPointerLock()?.catch(()=>{})}catch{}
}
function resume(){set({panel:''});if(get().phase!==11)lock()}
function open(panel:string){set({panel});document.exitPointerLock?.()}
function back(){if(get().home||get().phase===14)set({panel:''});else if(['settings','keys','exit'].includes(get().panel))open('pause');else resume()}
function home(){clearSpeech();set({agenda:get().first,home:true,panel:'',phase:0,reply:'',reaction:''});document.exitPointerLock?.()}
function request(){
 const s=get()
 if([7,10].includes(s.phase)&&s.speaker!=='나'){effect('mic');open('talk')}
 else open('notice')
}
function key(e:KeyboardEvent){
 const s=get()
 if(e.repeat||e.isComposing)return
 if(e.code==='Escape'){
 if(s.panel==='error')return
 if(s.panel)back()
 else if(!s.home&&s.phase!==14)open('pause')
 return
 }
 if(s.home||s.panel||s.phase===14)return
 if(['Space','Enter'].includes(e.code))e.preventDefault()
 act(e.code)
 if(s.phase===11&&['1','2','3'].includes(e.key)){vote(+e.key-1);lock()}
}
function act(code:string){
 const s=get()
 if(code==='KeyR'){open('replay');return}
 if(code==='Space')request()
 if(code==='KeyT')set({pace:s.pace?0:s.lastPace,lastPace:s.pace||s.lastPace})
 if(code==='KeyF'){effect('chair');set({seated:!s.seated})}
 if(code==='KeyE'&&s.near){if(s.near==='연단')request();else open(s.near==='출입구'?'exit':'npc')}
 if(code==='Enter')next()
}
const controls=[['W A S D','이동'],['마우스','둘러보기 · 잠금 불가 시 드래그'],['Shift','빠르게 이동'],['E','근처 학생·연단·출입구 이용'],['Space','손들기 · 질의응답과 자유발언에서 사용'],['F','앉기 / 일어서기'],['Enter','다음 대사 또는 순서'],['R','내 발언 다시 듣기'],['T','자동 진행 끄기 / 켜기'],['1 2 3','찬성 / 반대 / 기권'],['Esc','일시정지 / 돌아가기']]
function Panel(){
 const s=useGame(),a=agendas[s.agenda],p=s.panel,[value,change]=useState('')
 const titles:Record<string,string>={school:'학교 설정',replay:'내 발언 다시 듣기',settings:'환경설정',agenda:'안건 선택',keys:'조작법',pause:'일시정지',talk:'발언권을 받았습니다',notice:'발언 순서 안내',npc:s.near,exit:'강당을 나갈까요?'}
 const choices=s.phase===7?[a[2],'시행 전에 필요한 예산과 일정을 공개해 주실 수 있나요?']:['찬성합니다. '+a[4],'반대합니다. '+a[5],'양측의 우려를 줄이기 위해 한 학기 시범 운영 후 다시 논의합시다.']
 function submit(v:string,voice?:string,ext?:string){if(v.trim()){speak(v.trim(),voice,ext);lock()}}
 return <div className="veil"><section className={p==='agenda'?'wide':''}><header><h2>{titles[p]}</h2><button aria-label="닫기" onClick={back}><Icon id="close"/></button></header>
 {p==='agenda'&&<AgendaList/>}
 {p==='school'&&<School/>}
 {p==='replay'&&<Replay/>}
 
 {p==='keys'&&(s.touch?touchHelp:controls).map(([k,t])=><label key={k}><kbd>{k}</kbd>{t}</label>)}
 {p==='settings'&&<>
 {s.home&&<button onClick={()=>open('school')}>학교 설정 · {s.school}</button>}
 <label>회의 진행<select value={s.pace} onChange={e=>set({pace:+e.target.value,lastPace:+e.target.value||s.lastPace})}>{paceNames.map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>
 {(['master','voice','fx','sensitivity'] as const).map((k,i)=><label key={k}>{['전체 음량','음성','효과음','시점 감도'][i]}<input type="range" min={i===3?.2:0} max={i===3?3:100} step={i===3?.1:1} value={s[k]} onChange={e=>set({[k]:+e.target.value,muted:false})}/>{s[k]}</label>)}
 <label>터치 조작<input type="checkbox" checked={s.touch} onChange={e=>set({touch:e.target.checked})}/></label>
 <label>그래픽<select value={s.quality} onChange={e=>set({quality:+e.target.value})}>{['낮음','보통','높음'].map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>
 {s.home&&<label>회의 상황<select value={s.scenario} onChange={e=>set({scenario:+e.target.value})}>{['정상 진행','정족수 미달','인증 지연'].map((x,i)=><option key={x} value={i}>{x}</option>)}</select></label>}
 <button className="primary" onClick={back}>확인</button></>}
 {p==='pause'&&<><button className="primary" onClick={resume}>계속하기</button><button onClick={()=>open('replay')}>내 발언 다시 듣기</button><button onClick={()=>open('keys')}>조작법</button><button onClick={()=>open('settings')}>환경설정</button><button onClick={()=>open('exit')}>처음으로</button></>}
 {p==='exit'&&<><p>진행 중인 회의 기록이 사라집니다.</p><button className="primary" onClick={home}>퇴장하기</button></>}
 {p==='notice'&&<p>사회자　질의응답이나 자유발언 순서에 손을 들어 주세요. 연단에서도 발언할 수 있습니다.</p>}
 {p==='npc'&&<p>{s.near==='학생'?'학우　'+a[s.phase%2?4:5]:s.near==='진행석'?'서기　현장 인증 '+s.count+'명입니다. 출석 과반이 찬성하면 가결됩니다.':'스태프　중앙 계단으로 올라가면 무대에서 직접 발언할 수 있어요.'}</p>}
 {p==='talk'&&<><p>사회자　{s.near==='연단'?'연단':'현장'}에서 발언해 주세요.</p><Recorder submit={submit}/>{choices.map(v=><button className="choice" key={v} onClick={()=>submit(v)}>{v}</button>)}<textarea maxLength={220} placeholder="직접 발언 입력 (최대 220자)" value={value} onChange={e=>change(e.target.value)}/><button className="primary" disabled={!value.trim()} onClick={()=>submit(value)}>발언하기</button></>}
 </section></div>
}
function Result(){
 const s=get(),graded=s.log.filter(e=>!e.voice).length,score=Math.round(s.total/(graded||1)),title=!s.speeches?'조용한 참관인':s.qa?'학생사회의 논객':score>=80?'강당의 연설가':'자유발언 장인'
 function save(){
 const c=document.createElement('canvas');c.width=1000;c.height=980;const g=c.getContext('2d')!;g.fillStyle='#101825';g.fillRect(0,0,1000,c.height);g.fillStyle='#ffca68';g.font='bold 40px Malgun Gothic'
 Array.from(document.querySelectorAll('section small,section h2,section p,section label'),el=>el.textContent||'').forEach((t,i)=>g.fillText(t,65,80+i*49,880))
 const a=document.createElement('a');a.download='학생총회.png';a.href=c.toDataURL();a.click()
 }
 return <div className="veil"><section><small>{s.school}　/　참여 기록</small><h2>{title}</h2>{!s.history.length?<p>정족수 미달 · 무산</p>:s.history.map(r=><div className="record" key={r.id}><p>{agendas[r.id][0]} · {r.result}</p><small>찬성 {r.yes}　반대 {r.no}　기권 {r.pass}</small></div>)}<label>발언 횟수 <b>{s.speeches}회</b></label><label>관중 호응도 <b>{graded?Math.min(100,Math.round(score*.8)+graded*6)+'%':'미평가'}</b></label><label>발언 전달력 <b>{graded?score+'점':'미평가'}</b></label><label>질의응답 참여 <b>{s.qa}회</b></label>{s.log.length>0&&<button onClick={()=>open('replay')}>내 발언 다시 듣기</button>}<button className="primary" onClick={save}>결과 이미지 저장</button><button onClick={home}>처음으로</button></section></div>
}
function App(){
 const s=useGame(),p=s.phase,[name,msg]=line(s)
 useEffect(()=>{document.title='학생총회 시뮬레이터 | '+s.school},[s.school])
 useEffect(()=>{
 function hidden(){
 const g=get()
 if(document.hidden&&g.touch&&!g.home&&!g.panel&&g.phase!==14)open('pause')
 }
 document.addEventListener('visibilitychange',hidden)
 function unlock(){const g=get();if(!document.pointerLockElement&&!g.panel&&!g.home&&g.phase!==14&&g.phase!==11)open('pause')}
 window.addEventListener('keydown',key);document.addEventListener('pointerlockchange',unlock)
 return ()=>{document.removeEventListener('visibilitychange',hidden);window.removeEventListener('keydown',key);document.removeEventListener('pointerlockchange',unlock)}
 },[])
 useEffect(()=>{
 window.speechSynthesis?.cancel()
 if(s.home)return
 if(s.panel==='talk'){say('사회자','발언권을 드립니다. 말씀해 주세요.');return}
 if(s.panel)return
 if(p===14){document.exitPointerLock?.();return}
 if(p===11)document.exitPointerLock?.()
 const url=name==='나'?s.log.at(-1)?.voice:undefined
 const playback=url?new Audio(url):null
 if(playback){playback.volume=s.muted?0:s.master*s.voice/10000;void playback.play().catch(()=>{})}
 else say(name,msg)
 if([3,12,13].includes(p))effect('gavel')
 if(s.reaction==='환호'||s.reaction==='박수'||p===4)effect(s.reaction||'박수')
 if(p===11&&document.activeElement instanceof HTMLElement)document.activeElement.blur()
 const ambient=setInterval(()=>{if([0,1,15].includes(p)||s.reaction==='웅성거림')effect('crowd',Math.random()*14-7,6)},480)
 
 return ()=>{playback?.pause();clearInterval(ambient)}
 },[p,s.panel,s.home,msg,s.muted,s.speeches])
 if(s.panel==='error')return <Failure/>
 return <div className={s.touch?'mobile':'desktop'}><div className="scene"><Suspense fallback={null}><Scene/></Suspense></div>
 {s.home?<main>
 <button className="brand" aria-label="학교 이름 변경" onClick={()=>open('school')}><svg viewBox="0 0 44 50" width="42" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M3 4h38v21Q40 38 22 46 4 38 3 25Z"/><path d="M13 12v17l9 7 9-7V12M13 21l9 6 9-6M22 10v17"/></svg><div>{s.school}<small>학교 이름 변경　✎</small></div></button>
 <aside><button aria-label="소리" onClick={()=>set({muted:!s.muted})}><Icon id={s.muted?'mute':'sound'}/></button>{document.fullscreenEnabled&&<button aria-label="전체 화면" onClick={()=>void (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}><Icon id="full"/></button>}</aside>
 {s.touch&&<div className="rotateHint">가로로 돌리면 강당이 더 넓게 보여요</div>}
 <article><div className="eyebrow">STUDENT ASSEMBLY SIMULATOR</div>
 <h1>학생총회<br/>시뮬레이터</h1>
 <button className="primary" onClick={()=>{enable();start();lock()}}><Icon id="play"/>학생총회 참가하기<Icon id="arrow"/></button>
 <button onClick={()=>open('agenda')}><Icon id="agenda"/>안건 선택</button>
 <button onClick={()=>open('keys')}><Icon id="keys"/>조작법</button>
 <button onClick={()=>open('settings')}><Icon id="settings"/>환경설정</button></article>
 {!s.stored&&<div role="alert" className="storage">저장 공간을 사용할 수 없어 새로고침하면 설정이 사라집니다.</div>}<footer><span>총 {s.length}건　·　첫 안건</span>{agendas[s.agenda][0]}</footer>
 <div className="location"><Icon id="pin"/>{s.school} 대강당</div>
 </main>:p===14?<Result/>:<div className="hud" onClick={()=>{if(p!==11&&!s.panel)lock()}}>
 {s.touch&&!s.panel&&p!==11&&<Touch act={act}/>}
 <div className="status"><b>{phases[p]}</b>　{Math.min(s.length,s.history.length+(p>=12?0:1))||1} / {s.length}　{agendas[s.agenda][0]}　·　{s.count}명</div>
 {s.touch&&p!==11&&<button className="pace" aria-label="진행 방식 변경" onClick={()=>act('KeyT')}>{s.pace?'자동':'수동'}</button>}
 <button aria-label="일시정지" className="pause" onClick={e=>{e.stopPropagation();open('pause')}}>Ⅱ</button>
 <i/> <div className="caption"><strong>{name}　{s.reaction&&'객석 · '+s.reaction}</strong><div>{msg}</div><Clock key={[s.round,s.agenda,p,s.beat,s.speaker,s.speeches].join('-')}/>
 {p===11?<div className="votes">{['찬성','반대','기권'].map((v,i)=><button key={v} onClick={()=>{vote(i);lock()}}>{!s.touch&&(i+1)+'　'}{v}</button>)}</div>:!s.touch&&<small>{s.near&&'E '+s.near+'　'}{[7,10].includes(p)?'':'WASD 이동'}　 F {s.seated?'일어서기':'앉기'}　 Enter 다음　{s.log.length>0?'R 다시 듣기　':''} Esc 일시정지</small>}</div></div>}
 {s.panel&&<Panel key={s.panel}/>}</div>
}
function Failure(){return <div className="veil"><section><h2>강당을 열 수 없습니다</h2><p>WebGL 2와 하드웨어 가속을 지원하는 최신 브라우저에서 다시 시도해 주세요.</p><button onClick={()=>location.reload()}>다시 시도</button></section></div>}
class Boundary extends React.Component<React.PropsWithChildren>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}render(){return this.state.failed?<Failure/>:this.props.children}}
createRoot(document.getElementById('root')!).render(<Boundary><App/></Boundary>)







