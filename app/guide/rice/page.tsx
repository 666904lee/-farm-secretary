import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "벼농사 작업 체크리스트 | 팜비서", description: "벼농사 주요 시기별 작업 기록과 점검 항목을 정리한 농업인 안내" };
const stages = [
 ["육묘 준비", "종자 준비와 소독 여부, 상토·육묘상자 수량, 파종일을 기록합니다. 종자 소독은 품종과 제품 등록사항 및 표시사항을 확인합니다."],
 ["모내기 전", "논 정지 상태, 물 관리, 이앙기 점검, 모 상태와 이앙 예정일을 확인합니다. 지역의 적기 이앙 지도와 기상 상황을 참고합니다."],
 ["이앙 후 활착기", "물 깊이와 모의 활착 상태, 결주·뜬모 여부를 살피고 보식 필요 여부를 기록합니다."],
 ["생육 중기", "논 물 관리, 잡초와 병해충 발생 여부, 비료 사용량과 살포 날짜를 필지별로 기록합니다. 방제는 해당 작물·대상에 등록된 제품인지 반드시 확인합니다."],
 ["출수·등숙기", "생육 상태와 도복 위험, 물 관리 상태를 점검합니다. 농약 사용 시 수확 전 안전사용기한과 사용 횟수를 확인합니다."],
 ["수확·건조 후", "수확일, 필지 면적, 수량, 건조 후 중량, 판매 단가와 비용을 기록해 작기별 손익을 비교합니다."]
];
export default function RiceGuide(){return <main style={{maxWidth:820,margin:"0 auto",padding:"26px 18px 54px",fontFamily:"system-ui,sans-serif",color:"#183326"}}>
 <Link href="/guide" style={{color:"#28734a"}}>← 농업 정보</Link><p style={{marginTop:28,color:"#39805a",fontWeight:700}}>논농사 실무</p><h1 style={{fontSize:30,lineHeight:1.3}}>벼농사 작업 체크리스트</h1><p style={{lineHeight:1.75,color:"#52645a"}}>벼농사는 지역, 품종, 모내기 시기, 토양과 기상 조건에 따라 작업 일정이 달라집니다. 아래 항목은 작업 누락을 줄이기 위한 기록 틀입니다.</p>
 <ol style={{paddingLeft:22}}>{stages.map(([title,desc])=><li key={title} style={{margin:"20px 0",paddingLeft:5}}><h2 style={{fontSize:19,margin:"0 0 6px"}}>{title}</h2><p style={{lineHeight:1.7,color:"#52645a",margin:0}}>{desc}</p></li>)}</ol>
 <section style={{background:"#f1f7f2",padding:18,borderRadius:14}}><h2 style={{marginTop:0,fontSize:18}}>필지별로 남길 기록</h2><p style={{lineHeight:1.7,color:"#52645a"}}>날짜 · 필지명 · 품종 · 작업 내용 · 투입 자재와 사용량 · 작업 면적 · 비용 · 생육 상태 · 사진을 함께 남기면 다음 해 비교가 쉬워집니다.</p><Link href="/" style={{color:"#28734a",fontWeight:700}}>팜비서에서 영농일지 작성하기 →</Link></section>
 <p style={{fontSize:12,color:"#738078",marginTop:26}}>본 자료는 일반적인 작업 기록 안내입니다. 구체적인 재배 처방이나 방제 약제 선택을 대신하지 않습니다. 농촌진흥기관과 지역 농업기술센터의 최신 지도를 확인하세요.</p></main>}
