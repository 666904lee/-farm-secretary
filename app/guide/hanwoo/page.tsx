import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "한우 사육 기록 관리 방법 | 팜비서", description: "한우 개체별 사료, 체중, 예방접종과 건강 기록 관리 안내" };
const items = [
 ["개체 식별", "개체번호, 출생일, 성별, 입식일과 구입 정보를 개체별로 정리합니다. 기록의 기준이 되는 개체번호를 일관되게 사용합니다."],
 ["사료 급여", "사료 종류, 급여일, 급여량, 단가와 총비용을 기록합니다. 사료 변경은 급격히 진행하지 말고 사양관리 전문가의 지도를 받습니다."],
 ["체중 변화", "측정일, 체중, 측정 방법과 특이사항을 함께 기록해 개체별 성장 흐름을 비교합니다."],
 ["건강·예방접종", "진료·처치 날짜, 관찰 증상, 수의사 안내, 접종명과 다음 확인일을 기록합니다. 질병 진단과 치료는 수의사에게 문의합니다."],
 ["출하·판매", "출하일, 출하체중, 정산금액, 운송·수수료 등 관련 비용을 기록해 실제 개체별 손익을 계산합니다."]
];
export default function HanwooGuide(){return <main style={{maxWidth:820,margin:"0 auto",padding:"26px 18px 54px",fontFamily:"system-ui,sans-serif",color:"#183326"}}>
 <Link href="/guide" style={{color:"#28734a"}}>← 농업 정보</Link><p style={{marginTop:28,color:"#39805a",fontWeight:700}}>축산 경영</p><h1 style={{fontSize:30,lineHeight:1.3}}>한우 사육 기록 관리 방법</h1><p style={{lineHeight:1.75,color:"#52645a"}}>한우 농장 기록은 개체별 변화를 파악하고 사료비와 출하 성적을 비교하는 기초 자료입니다. 모든 기록은 날짜와 개체번호를 기준으로 정리하는 것이 좋습니다.</p>
 <ol style={{paddingLeft:22}}>{items.map(([title,desc])=><li key={title} style={{margin:"20px 0",paddingLeft:5}}><h2 style={{fontSize:19,margin:"0 0 6px"}}>{title}</h2><p style={{lineHeight:1.7,color:"#52645a",margin:0}}>{desc}</p></li>)}</ol>
 <section style={{background:"#f1f7f2",padding:18,borderRadius:14}}><h2 style={{marginTop:0,fontSize:18}}>매주 확인할 항목</h2><p style={{lineHeight:1.7,color:"#52645a"}}>미기록 급여 내역, 체중 측정 예정, 접종·진료 일정, 사료 재고와 비용, 출하 예정 개체를 확인합니다.</p><Link href="/" style={{color:"#28734a",fontWeight:700}}>팜비서에서 한우 관리하기 →</Link></section>
 <p style={{fontSize:12,color:"#738078",marginTop:26}}>본 자료는 기록 관리 안내이며 진단·치료·사료 배합 처방이 아닙니다. 개체의 건강 이상은 수의사와 상담하세요.</p></main>}
