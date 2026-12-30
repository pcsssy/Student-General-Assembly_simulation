import original from './agendas.json'
import scripts from './discussion.json'

const key='assembly.school.v1'
export const defaultSchool='수원대학교'
export const builtin=original.length
export const agendas=original.slice(),discussion=scripts.slice()
export const limits=[42,220,100,160,150,150]
export let school=defaultSchool,selected=0,sessionLength=3
export const suggestions=['','','실행에 필요한 비용과 인력은 어떻게 마련하나요?','담당 부서와 협의해 소요 비용과 인력을 산정한 뒤 공개하겠습니다.','학생이 직접 제안한 문제인 만큼 구체적인 개선을 요구할 필요가 있습니다.','비용과 다른 사업에 미칠 영향을 먼저 검토해야 합니다.']

export function writeAgenda(fields:string[],index=agendas.length){
 const row=fields.map((v,i)=>v.trim()||suggestions[i])
 agendas[index]=row
 discussion[index]=[
 '오늘 논의할 범위는 제안서의 내용입니다. 예산이나 시행 일정은 별도 협의가 필요합니다.',
 '의결 후 진행 상황은 어디에서 확인할 수 있나요?',
 '총학생회 게시판에 회의록을 올리고 후속 협의 결과도 같은 곳에 공지하겠습니다.',
 '학과별로 참여할 학생을 모집해 시행 과정을 점검하는 방법도 제안합니다.',
 '이해관계가 다른 학우들의 의견이 충분히 반영됐는지 확인하고 싶습니다.',
 '표결할 안건은 '+row[0]+'입니다. 처음 제안한 내용으로 표결합니다.'
 ]
}
try{
 const saved=JSON.parse(localStorage.getItem(key)||'{}')
 if(typeof saved.school==='string'&&saved.school.trim()&&(saved.version===2||saved.school.trim()!=='해온대학교'))school=saved.school.trim().slice(0,24)
 if(Array.isArray(saved.rows))for(const row of saved.rows){
 if(Array.isArray(row)&&row.length===6&&row.every((v,i)=>typeof v==='string'&&v.length<=limits[i])&&row[0].trim()&&row[1].trim())writeAgenda(row)
 }
if(Number.isInteger(saved.selected)&&agendas[saved.selected])selected=saved.selected
 if([1,3,5].includes(saved.length))sessionLength=saved.length
}catch{}
export function persist(name:string,selected:number,length:number){
 try{localStorage.setItem(key,JSON.stringify({version:2,school:name,selected,length,rows:agendas.slice(builtin)}));return true}catch{return false}
}

