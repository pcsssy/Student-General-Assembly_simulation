import {create} from 'zustand'
import {school,selected,sessionLength,agendas,discussion,persist} from './profile'
export {agendas}
type RecordEntry={id:number,yes:number,no:number,pass:number,result:string}
export const lengths=[1,3,5]
export const paceNames=['수동','빠르게','보통','여유롭게']
export const phases=['입장 대기','출석 집계','성원 보고','개회 선언','인사말','안건 상정','제안 설명','질의응답','찬성 토론','반대 토론','자유발언','전자 표결','결과 발표','폐회','참여 기록','정회 · 인증 지연','정족수 미달']
export type Speech={title:string,text:string,voice?:string,ext?:string,question:boolean}
const initial={log:[] as Speech[],beat:0,history:[] as RecordEntry[],phase:0,panel:'',seated:false,near:'',count:0,speeches:0,qa:0,total:0,yes:0,no:0,pass:0,reply:'',speaker:'',reaction:'',bias:0,round:0}
const touch=typeof window!=='undefined'&&(window.matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0&&window.matchMedia('(hover: none)').matches)
export const useGame=create(()=>({...initial,school,stored:true,home:true,agenda:selected,first:0,length:sessionLength,pace:2,lastPace:2,touch,quality:touch?0:1,master:75,voice:85,fx:60,muted:false,scenario:0,speed:1,sensitivity:1}))
export const get=useGame.getState,set=useGame.setState
export function saveProfile(name:string,index:number){
 set({school:name,agenda:index,stored:persist(name,index,get().length),panel:''})
}
export function clearSpeech(){
 for(const entry of get().log)if(entry.voice)URL.revokeObjectURL(entry.voice)
 set({log:[]})
}
export function start(){
 clearSpeech()
 const s=get()
 set({...initial,first:s.agenda,home:false,count:s.scenario===1?186:s.scenario===2?193:226,round:s.round+1})
}
type Game=ReturnType<typeof get>
function dialogue(s:Game):string[][]{
 const a=agendas[s.agenda],d=discussion[s.agenda]
 switch(s.phase){
 case 0:return [['운영 스태프',s.school+' 대강당에 오신 것을 환영합니다. 입장하시는 동안 강당을 자유롭게 둘러보세요.'],['사회자','오늘은 안건 '+s.length+'건을 심의합니다. 통로에서 '+(s.touch?'앉기를':'F를')+' 누르면 빈자리에 앉을 수 있습니다.']]
 case 4:return [['총학생회장','늦은 시간까지 남아 주신 학우 여러분, 고맙습니다. 오늘 결정된 사항은 다음 주 대학 본부와의 간담회에서 전달하겠습니다.'],['사회자','안건마다 질의와 토론을 거쳐 투표합니다. 질의응답과 자유발언 순서에는 여러 번 발언하셔도 됩니다.']]
 case 6:return [['부총학생회장',a[1]],['부총학생회장',d[0]]]
 case 7:return [['질문 학생',a[2]],['부총학생회장',a[3]],['질문 학생',d[1]],['부총학생회장',d[2]],['사회자','더 궁금한 점이 있으신가요? 질문을 마치면 찬반 토론을 시작하겠습니다.']]
 case 8:return [['찬성 학생',a[4]],['찬성 학생',d[3]]]
 case 9:return [['반대 학생',a[5]],['반대 학생',d[4]],['사회자',d[5]]]
 default:return []
 }
}
export function waits(s:Game){
 return (s.speaker==='나'&&!!s.log.at(-1)?.voice)||s.phase===11||(!s.reply&&(s.phase===10||(s.phase===7&&s.beat===dialogue(s).length-1)))
}
export function duration(s:Game){
 const base=s.phase===0&&!s.beat?30:s.phase===1?18:12
 const reading=line(s)[1].length*.27+1.8
 return Math.ceil(Math.max(reading,base*([1,.5,1,1.75][s.pace])))
}
export function line(s:ReturnType<typeof get>){
 const a=agendas[s.agenda]
 if(s.reply)return [s.speaker,s.reply]
 const scripted=dialogue(s)[s.beat]
 if(scripted)return scripted
 return [
 ['운영 스태프',s.school+' 대강당에 오신 것을 환영합니다. 잠시 후 총회를 시작합니다.'],
 ['서기','지금부터 현장 인증을 마친 회원 수를 집계하겠습니다.'],
 ['서기','총 '+s.count+'명 출석으로 개의 정족수 200명을 충족했습니다.'],
 ['총학생회장','지금부터 '+s.school+' 정기 학생총회 개회를 선언합니다.'],
 ['사회자','반갑습니다. 질문이나 의견이 있으신 분은 해당 순서에 손을 들어 주세요.'],
 ['총학생회장','제'+(s.history.length+1)+'호 안건, '+a[0]+'을 상정합니다.'],
 ['부총학생회장',a[1]],
 ['질문 학생',a[2]],
 ['찬성 학생',a[4]],
 ['반대 학생',a[5]],
 ['사회자','자유발언을 받겠습니다. 손을 드시면 자리에서 마이크를 드립니다.'],
 ['사회자','표결을 시작합니다. 출석 회원 과반이 찬성하면 가결됩니다.'],
 ['서기','찬성 '+s.yes+'표, 반대 '+s.no+'표, 기권 '+s.pass+'표로 '+outcome(s)+'되었습니다.'],
 ['총학생회장','함께해 주신 학우 여러분께 감사드립니다. 폐회를 선언합니다.'],
 ['',''],['사회자','현재 '+s.count+'명입니다. 인증 지연으로 잠시 정회합니다.'],
 ['총학생회장','출석 인원이 200명에 못 미쳐 오늘 총회는 무산되었습니다.']
 ][s.phase]
}
export function outcome(s:ReturnType<typeof get>){return !s.yes&&!s.no?'무산':s.yes>s.count/2?'가결':'부결'}
export function next(){
 const s=get(),p=s.phase
 if(s.panel||s.home||p===11||p===14)return
 if(s.speaker==='나'){
 const question=s.phase===7
 if(s.reaction==='반론'){set({speaker:'토론 학생',reply:'구체적인 실행 방법도 궁금합니다. '+agendas[s.agenda][2],reaction:''});return}
 set({speaker:question?'부총학생회장':'사회자',reply:question?s.reply===agendas[s.agenda][2]?agendas[s.agenda][3]:'질문을 회의록에 남기고 해당 부서에 확인한 뒤 답변을 공지하겠습니다.':'발언 감사합니다. 추가 의견이 있으시면 다시 손을 들어 주세요.',reaction:''})
 return
 }
 if(s.reply){
 set({speaker:'',reply:'',reaction:''})
 return
 }
 if(s.beat+1<dialogue(s).length){set({beat:s.beat+1});return}
 if(p===12&&s.history.length<s.length){
 set({phase:5,beat:0,agenda:(s.agenda+1)%agendas.length,bias:0,yes:0,no:0,pass:0})
 return
 }
 set({beat:0,phase:p===1&&s.count<200?(s.scenario===1?16:15):p===15?2:p===16?14:p+1,count:p===15?209:s.count,reply:'',speaker:'',reaction:''})
}
export function vote(v:number){
 const s=get(),pass=9+(v===2?1:0),yes=Math.round(s.count*(.46+Math.random()*.08)+s.bias)+(v===0?1:0)
 if(s.phase!==11||s.panel)return
 const no=s.count-pass-yes
 const record={id:s.agenda,yes,no,pass,result:yes>s.count/2?'가결':'부결'}
 set({phase:12,beat:0,pass,yes,no,history:[...s.history,record],reply:'',speaker:''})
}
export function speak(t:string,voice?:string,ext?:string){
 const s=get(), q=s.phase===7, why=/때문|그래서|근거|예산|비용|경우|하면|위해|므로|부담|필요|\d/.test(t)
 const score=voice?0:Math.min(100,Math.min(40,new Set(t).size*2)+(why?35:0)+(/[.?!요다]$/.test(t)?15:0)+(t.length<140?10:0))
 const reaction=voice?'발언 기록':q?'추가 질문':score>=90?'환호':score>=68?'박수':score>=50?'반론':score>=35?'웅성거림':'침묵'
 const bias=/반대/.test(t)?-1:/찬성/.test(t)?1:0
 const entry={title:agendas[s.agenda][0],text:t,voice,ext,question:q}
 set({log:[...s.log,entry],panel:'',speaker:'나',reply:t,reaction,speeches:s.speeches+1,total:s.total+score,qa:s.qa+Number(q),bias:Math.max(-20,Math.min(20,s.bias+bias*Math.floor(score/12)))})
}





