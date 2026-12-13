"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

const crops = [
 {name:"벼",kind:"식량작물",seed:"4월 하순~5월 중순(육묘)",plant:"5월 중순~6월 상순(모내기)",harvest:"9월 하순~10월 하순",sowMonths:[4,5],harvestMonths:[9,10],note:"품종·이앙 시기·지역에 따라 수확기가 달라집니다."},
 {name:"콩",kind:"밭작물",seed:"5월 중순~6월 중순",plant:"직파",harvest:"10월 상순~중순",sowMonths:[5,6],harvestMonths:[10],note:"중북부 단작 기준. 논콩·이모작은 파종 시기가 달라집니다."},
 {name:"옥수수(봄)",kind:"밭작물",seed:"4월 중순~하순",plant:"직파 또는 육묘 이식",harvest:"7월 하순~8월",sowMonths:[4],harvestMonths:[7,8],note:"풋옥수수·사료용·품종에 따라 수확 시기가 다릅니다."},
 {name:"감자(봄)",kind:"밭작물",seed:"3월 하순~4월 상순",plant:"씨감자 파종",harvest:"6월 하순~7월",sowMonths:[3,4],harvestMonths:[6,7],note:"중부 노지 봄감자 기준의 대략적인 범위입니다."},
 {name:"고구마",kind:"밭작물",seed:"씨고구마 육묘 3~4월",plant:"5월 중순~6월 중순(순 심기)",harvest:"9월 하순~10월",sowMonths:[3,4,5,6],harvestMonths:[9,10],note:"서리 오기 전 수확하고 저장 조건을 확인합니다."},
 {name:"참깨",kind:"특용작물",seed:"5월 중순~6월 상순",plant:"직파",harvest:"8월 하순~9월",sowMonths:[5,6],harvestMonths:[8,9],note:"배수와 초기 생육 관리가 중요합니다."},
 {name:"들깨",kind:"특용작물",seed:"6월 중순~하순(직파 기준)",plant:"직파 또는 6~7월 모종 정식",harvest:"9월~10월",sowMonths:[6,7],harvestMonths:[9,10],note:"잎들깨와 종실용 들깨의 재배 일정은 다릅니다."},
 {name:"마늘",kind:"채소",seed:"9월 하순~10월 중순",plant:"쪽마늘 심기",harvest:"5월 하순~6월",sowMonths:[9,10],harvestMonths:[5,6],note:"한지형·난지형 및 지역에 따라 파종·수확기가 다릅니다."},
 {name:"양파",kind:"채소",seed:"8월 하순~9월(육묘)",plant:"10월 중순~11월(정식)",harvest:"5월 하순~6월",sowMonths:[8,9,10,11],harvestMonths:[5,6],note:"품종과 지역에 따라 육묘·정식 일정이 달라집니다."},
 {name:"김장배추",kind:"채소",seed:"8월 상순~중순(육묘)",plant:"8월 하순~9월 상순(정식)",harvest:"11월",sowMonths:[8,9],harvestMonths:[11],note:"고온기 육묘 관리와 정식 후 물 관리가 중요합니다."},
 {name:"김장무",kind:"채소",seed:"8월 중순~하순",plant:"직파",harvest:"10월 하순~11월",sowMonths:[8],harvestMonths:[10,11],note:"파종이 늦어지면 뿌리 비대와 수확량에 영향을 줄 수 있습니다."},
 {name:"고추",kind:"채소",seed:"1~2월(육묘)",plant:"4월 하순~5월 중순(정식)",harvest:"7월~10월(수확)",sowMonths:[1,2,4,5],harvestMonths:[7,8,9,10],note:"고추는 수확 기간이 길며 늦서리와 야간 저온을 피합니다."},
 {name:"상추",kind:"채소",seed:"봄 3~4월 / 가을 8~9월",plant:"봄·가을 모종 정식 또는 직파",harvest:"파종·정식 후 약 30~50일(재배환경에 따라)",sowMonths:[3,4,8,9],harvestMonths:[4,5,6,9,10,11],note:"고온기에는 추대와 품질 저하가 생길 수 있습니다."}
];
const monthNames=["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"];
export default function CropCalendarPage(){
 const [month,setMonth]=useState(new Date().getMonth()+1);
 const [kind,setKind]=useState("전체");
 const filtered=useMemo(()=>crops.filter(c=>(kind==="전체"||c.kind===kind)&&(c.sowMonths.includes(month)||c.harvestMonths.includes(month))),[month,kind]);
 return <main style={{maxWidth:960,margin:"0 auto",padding:"24px 16px 56px",fontFamily:"system-ui,sans-serif",color:"#183326"}}>
  <Link href="/guide" style={{color:"#28734a",textDecoration:"none"}}>← 농업 정보</Link>
  <p style={{marginTop:26,color:"#39805a",fontWeight:700}}>FARM SECRETARY · 작물 재배 달력</p>
  <h1 style={{fontSize:30,lineHeight:1.3,margin:"8px 0 12px"}}>작물별 파종·정식·수확 시기</h1>
  <p style={{fontSize:15,lineHeight:1.75,color:"#52645a"}}>중부지방 평야지 노지재배를 중심으로 정리한 일반적인 참고 일정입니다. 파종은 씨앗을 뿌리는 시기, 정식은 모종을 밭에 옮겨 심는 시기입니다.</p>
  <section style={{padding:16,background:"#f1f7f2",borderRadius:16,marginTop:20}}>
   <label style={{display:"block",fontWeight:700,marginBottom:8}}>확인할 달</label>
   <div style={{display:"grid",gridTemplateColumns:"repeat(6,minmax(0,1fr))",gap:7}}>
    {monthNames.map((m,i)=><button key={m} onClick={()=>setMonth(i+1)} style={{padding:"9px 2px",borderRadius:9,border:month===i+1?"2px solid #28734a":"1px solid #d4e1d7",background:month===i+1?"#28734a":"white",color:month===i+1?"white":"#294536",fontWeight:700}}>{m}</button>)}
   </div>
   <label style={{display:"block",fontWeight:700,margin:"16px 0 8px"}}>작물 종류</label>
   <select value={kind} onChange={e=>setKind(e.target.value)} style={{width:"100%",padding:12,borderRadius:9,border:"1px solid #d4e1d7",background:"white"}}>
    {["전체","식량작물","밭작물","특용작물","채소"].map(x=><option key={x}>{x}</option>)}
   </select>
  </section>
  <section style={{marginTop:20,padding:16,background:"#eaf5ec",borderRadius:14}}><b style={{display:"block",fontSize:17}}>내 농장 작업 일정 만들기</b><p style={{fontSize:13,lineHeight:1.6,color:"#52645a"}}>작물을 선택하고 파종·정식·수확 예정일을 조정한 뒤 팜비서 일정에 한 번에 등록할 수 있습니다.</p><Link href="/guide/crop-planner" style={{display:"inline-block",padding:"11px 15px",borderRadius:9,background:"#28734a",color:"white",fontWeight:700,textDecoration:"none"}}>작물 일정 자동 등록하기 →</Link></section>\n  <h2 style={{fontSize:21,marginTop:26}}>{month}월 작업 작물</h2>
  {filtered.length? <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:12}}>
   {filtered.map(c=><article key={c.name} style={{border:"1px solid #dce8df",borderRadius:14,padding:16,background:"white"}}>
    <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"center"}}><h3 style={{fontSize:19,margin:0}}>{c.name}</h3><span style={{fontSize:11,color:"#28734a",fontWeight:700}}>{c.kind}</span></div>
    <p style={{fontSize:14,lineHeight:1.6,margin:"12px 0 4px"}}><b>파종·육묘</b>　{c.seed}</p>
    <p style={{fontSize:14,lineHeight:1.6,margin:"4px 0"}}><b>정식·심기</b>　{c.plant}</p>
    <p style={{fontSize:14,lineHeight:1.6,margin:"4px 0"}}><b>수확</b>　{c.harvest}</p>
    <p style={{fontSize:12,lineHeight:1.6,color:"#68786e",margin:"10px 0 0"}}>{c.note}</p>
   </article>)}
  </div>:<p style={{padding:20,background:"#f7faf7",borderRadius:12,color:"#65766b"}}>선택한 조건에 해당하는 대표 작업이 없습니다. 다른 달이나 작물 종류를 선택해 보세요.</p>}
  <h2 style={{fontSize:21,marginTop:30}}>전체 작물 일정표</h2>
  <div style={{overflowX:"auto",border:"1px solid #dce8df",borderRadius:12}}>
   <table style={{borderCollapse:"collapse",width:"100%",minWidth:650,fontSize:13}}>
    <thead><tr style={{background:"#f1f7f2"}}>{["작물","파종·육묘","정식·심기","수확"].map(x=><th key={x} style={{textAlign:"left",padding:11,borderBottom:"1px solid #dce8df"}}>{x}</th>)}</tr></thead>
    <tbody>{crops.map(c=><tr key={c.name}>{[c.name,c.seed,c.plant,c.harvest].map((v,i)=><td key={i} style={{padding:11,borderBottom:"1px solid #edf2ee",verticalAlign:"top"}}>{v}</td>)}</tr>)}</tbody>
   </table>
  </div>
  <section style={{marginTop:24,padding:17,background:"#fff8e9",borderRadius:14}}>
   <b>중요한 점</b><p style={{fontSize:13,lineHeight:1.7,color:"#65583d",marginBottom:0}}>실제 적기는 위도·고도·해발, 평야/산간, 품종, 시설·노지, 파종 방식, 그해 기온과 강수량에 따라 달라집니다. 특히 충북 내륙의 산간·고지대와 남부 해안은 일정 차이가 날 수 있습니다. 달력만 보고 일괄 파종하지 말고 지역 농업기술센터의 해당 연도 재배력을 확인하세요.</p>
  </section>
  <p style={{fontSize:12,color:"#738078",lineHeight:1.7,marginTop:20}}>참고: 농촌진흥청 농사로의 텃밭 작물별 파종·수확 예시와 농촌진흥청 전략작물 논 재배 자료를 바탕으로 대표적인 범위를 간략화했습니다. 실제 농작업 의사결정은 최신 지역 재배지침을 우선하세요.</p>
  <p style={{display:"flex",gap:14,flexWrap:"wrap",fontSize:13}}><a href="https://nongsaro.go.kr/portal/ps/psz/psza/contentMain.ps?menuId=PS65328" target="_blank" rel="noreferrer" style={{color:"#28734a"}}>농사로 텃밭 매뉴얼 ↗</a><a href="https://www.rda.go.kr/board/board.do?dataNo=100000802285&mode=view&prgId=con_cardnews" target="_blank" rel="noreferrer" style={{color:"#28734a"}}>농촌진흥청 전략작물 재배기술 ↗</a></p>
  <Link href="/" style={{display:"inline-block",marginTop:18,padding:"12px 16px",background:"#28734a",color:"white",borderRadius:10,textDecoration:"none",fontWeight:700}}>팜비서로 돌아가기</Link>
 </main>;
}
