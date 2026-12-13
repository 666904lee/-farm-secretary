import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "전국 농업인 농사정보 | 팜비서", description: "벼농사, 한우 사양 기록, 농장 경영비 계산을 위한 팜비서 농업 정보" };
const guides = [
  { href: "/guide/crop-calendar", title: "작물별 파종·수확 달력", desc: "벼·콩·옥수수·감자·고구마·채소의 파종, 정식, 수확 시기를 월별로 확인합니다.", tag: "재배 달력" },
  { href: "/guide/rice", title: "벼농사 작업 체크", desc: "육묘부터 이앙·물관리·수확 전 점검까지 작업 흐름을 정리합니다.", tag: "논농사" },
  { href: "/guide/hanwoo", title: "한우 사육 기록 관리", desc: "개체별 사료·체중·예방접종·건강 기록을 빠뜨리지 않는 방법입니다.", tag: "축산" },
  { href: "/guide/farm-costs", title: "농장 수익·비용 계산", desc: "매출, 변동비, 고정비를 나눠 농장 손익을 계산하는 기본 방법입니다.", tag: "경영관리" },
];
export default function GuideHome() {
 return <main style={{maxWidth:900,margin:"0 auto",padding:"28px 18px 56px",fontFamily:"system-ui,sans-serif",color:"#183326"}}>
  <Link href="/" style={{color:"#28734a",textDecoration:"none"}}>← 팜비서로 돌아가기</Link>
  <p style={{marginTop:28,color:"#39805a",fontWeight:700}}>FARM SECRETARY · 농업 정보</p>
  <h1 style={{fontSize:32,lineHeight:1.25,margin:"8px 0 12px"}}>농사 정보를 한곳에서, 팜비서</h1>
  <p style={{fontSize:17,lineHeight:1.7,color:"#52645a"}}>작업을 계획하고, 기록을 남기고, 농장 경영을 돌아보는 데 도움이 되는 실무 안내입니다. 작물·품종·지역·기상에 따라 실제 작업 시기는 달라질 수 있습니다.</p>
  <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))",gap:14,marginTop:28}}>
   {guides.map(g=><Link key={g.href} href={g.href} style={{display:"block",padding:20,border:"1px solid #dce8df",borderRadius:16,textDecoration:"none",color:"inherit",background:"#fbfdfb"}}>
    <span style={{fontSize:12,color:"#28734a",fontWeight:700}}>{g.tag}</span><h2 style={{fontSize:20,margin:"10px 0"}}>{g.title}</h2><p style={{fontSize:14,lineHeight:1.6,color:"#52645a"}}>{g.desc}</p><strong style={{color:"#28734a"}}>안내 읽기 →</strong>
   </Link>)}
  </section>
  <section style={{marginTop:30,padding:20,background:"#f1f7f2",borderRadius:16}}><h2 style={{marginTop:0}}>기록이 농장 경영의 시작입니다</h2><p style={{lineHeight:1.7,color:"#52645a"}}>작업일, 투입한 자재, 사용량, 작업 면적, 지출과 판매액을 꾸준히 남기면 다음 작기와 다음 해의 의사결정에 도움이 됩니다.</p><Link href="/" style={{color:"#28734a",fontWeight:700}}>무료 팜비서 사용하기 →</Link></section>
  <footer style={{marginTop:34,fontSize:12,color:"#738078"}}>팜비서 농업 정보는 일반적인 참고 자료입니다. 지역 농업기술센터, 제품 표시사항, 관계 기관의 최신 안내를 함께 확인하세요.</footer>
 </main>;
}