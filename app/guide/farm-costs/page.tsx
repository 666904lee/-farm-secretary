import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "농장 수익과 비용 계산 방법 | 팜비서", description: "농업 매출, 변동비, 고정비를 구분해 농장 손익을 계산하는 방법" };
export default function FarmCostsGuide(){return <main style={{maxWidth:820,margin:"0 auto",padding:"26px 18px 54px",fontFamily:"system-ui,sans-serif",color:"#183326"}}>
 <Link href="/guide" style={{color:"#28734a"}}>← 농업 정보</Link><p style={{marginTop:28,color:"#39805a",fontWeight:700}}>농장 경영</p><h1 style={{fontSize:30,lineHeight:1.3}}>농장 수익과 비용 계산 방법</h1><p style={{lineHeight:1.75,color:"#52645a"}}>매출만 보면 실제 농장 수익을 알기 어렵습니다. 작목이나 축종별로 비용을 구분하고, 같은 기준으로 기록해야 해마다 비교할 수 있습니다.</p>
 <h2 style={{fontSize:20,marginTop:26}}>기본 손익 계산</h2><div style={{padding:18,background:"#f1f7f2",borderRadius:14,fontSize:18,fontWeight:700,lineHeight:1.9}}>매출액 − 총비용 = 장부상 손익</div>
 <h2 style={{fontSize:20,marginTop:26}}>비용을 나누는 방법</h2><ul style={{paddingLeft:22,lineHeight:1.9,color:"#52645a"}}><li><b>종자·비료·농약·사료:</b> 생산량이나 사육두수에 따라 달라지는 비용</li><li><b>임작업·운송·포장:</b> 작업량과 출하량에 따라 발생하는 비용</li><li><b>기계 감가·수리·보험·이자:</b> 장기간 또는 정기적으로 발생하는 비용</li><li><b>인건비·임차료:</b> 실제 지급액과 자가 노동의 기회비용을 구분해 기록</li></ul>
 <h2 style={{fontSize:20,marginTop:26}}>기록할 때 주의할 점</h2><p style={{lineHeight:1.75,color:"#52645a"}}>현금 지출일과 비용이 발생한 시점이 다를 수 있습니다. 미수금, 재고, 보조금, 세금, 대출 원금과 이자도 각각 구분하세요. 농장 간 손익을 비교할 때는 면적, 생산량, 사육 기간 등 계산 기준을 맞춰야 합니다.</p>
 <section style={{background:"#f1f7f2",padding:18,borderRadius:14,marginTop:24}}><h2 style={{marginTop:0,fontSize:18}}>월말 점검 5가지</h2><ol style={{paddingLeft:22,lineHeight:1.8,color:"#52645a"}}><li>이번 달 매출과 실제 입금액 확인</li><li>미수금과 미지급금 확인</li><li>작목·축종별 사료·자재·작업비 분류</li><li>기계 수리비와 이자 등 고정비 확인</li><li>지난달·지난해 같은 기간과 비교</li></ol><Link href="/" style={{color:"#28734a",fontWeight:700}}>팜비서에서 수입·지출 기록하기 →</Link></section>
 <p style={{fontSize:12,color:"#738078",marginTop:26}}>이 계산은 경영 참고용 단순 장부 손익이며 세무상 소득이나 회계상 이익과 다를 수 있습니다.</p></main>}
