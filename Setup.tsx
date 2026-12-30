import React,{useState} from 'react'
import {agendas,saveProfile,useGame,set,lengths} from './game'
import {defaultSchool,limits,builtin,discussion,writeAgenda,suggestions} from './profile'

export function School(){
 const s=useGame()
 const [name,change]=useState(s.school)
 return <form className="editor" onSubmit={e=>{e.preventDefault();if(name.trim())saveProfile(name.trim(),s.agenda)}}>
 <label>대학교 이름<input autoFocus placeholder={'예) '+defaultSchool} value={name} maxLength={24} onChange={e=>change(e.target.value)}/></label>
 <p>강당 현수막과 전광판, 진행자의 안내, 결과 카드에 표시됩니다. 학교와 안건은 이 브라우저에 저장됩니다.</p>
 <button className="primary" disabled={!name.trim()}>학교 이름 적용</button>
 <button type="button" onClick={()=>change(defaultSchool)}>기본 이름으로 되돌리기</button></form>
}
export function AgendaList(){
 const s=useGame(),[editing,edit]=useState(-1)
 if(editing>=0)return <Editor index={editing} cancel={()=>edit(-1)}/>
 return <>
 <button className="primary" onClick={()=>edit(agendas.length)}>＋ 새 안건 만들기</button>
 <label>한 회차 안건 수<select value={s.length} onChange={e=>set({length:+e.target.value})}>{lengths.map(n=><option key={n} value={n}>{n}건 · 보통 약 {2+n*3}분</option>)}</select></label>
 <p>첫 안건부터 목록 순서대로 진행합니다. 마지막 안건 다음에는 첫 번째로 돌아갑니다.</p>
 {agendas.map(([t,d],i)=><div key={i} className="row">
 <button className={'choice '+(i===s.agenda?'active':'')} onClick={()=>saveProfile(s.school,i)}>{i>=builtin?'내 안건':String(i+1).padStart(2,'0')}　{t}<small>{d}</small></button>
 {i>=builtin&&<button onClick={()=>edit(i)}>편집</button>}
 </div>)}
 </>
}
function Editor({index,cancel}:{index:number,cancel:()=>void}){
 const s=useGame(),exists=index<agendas.length
 const [fields,update]=useState(agendas[index]||['','','','','',''])
 const [confirm,ask]=useState(false)
 return <form className="editor" onSubmit={e=>{
 e.preventDefault()
 if(!fields[0].trim()||!fields[1].trim())return
 writeAgenda(fields,index)
 saveProfile(s.school,index)
 }}>
 <label>한 회차 안건 수<select value={s.length} onChange={e=>set({length:+e.target.value})}>{lengths.map(n=><option key={n} value={n}>{n}건</option>)}</select></label>
 <div className="fieldGrid">{fields.map((v,i)=><label key={i}>{['안건 제목 *','제안 설명 *','학생 질문','제안자 답변','찬성 의견','반대 의견'][i]}
 {i===0?<input required autoFocus value={v} placeholder="예) 기숙사 통금 폐지안" maxLength={limits[i]} onChange={e=>update(fields.map((f,j)=>j===i?e.target.value:f))}/>:
 <textarea value={v} required={i===1} maxLength={limits[i]} placeholder={suggestions[i]||'변경할 내용과 제안 이유를 적어 주세요.'} onChange={e=>update(fields.map((f,j)=>j===i?e.target.value:f))}/>}</label>)}
 </div><p>제목과 설명만 필수입니다. 나머지 칸은 비우면 예시 문장이 적용됩니다.</p>
 <button className="primary" disabled={!fields[0].trim()||!fields[1].trim()}>저장하고 첫 안건으로 선택</button>
 <div className="row"><button type="button" onClick={cancel}>목록으로</button>{exists&&<button type="button" onClick={()=>{
 if(!confirm){ask(true);return}
 agendas.splice(index,1);discussion.splice(index,1)
 saveProfile(s.school,s.agenda===index?0:s.agenda-Number(s.agenda>index))
 }}>{confirm?'정말 삭제하기':'안건 삭제'}</button>}</div>
 </form>
}


