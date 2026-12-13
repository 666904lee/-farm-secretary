"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";

type Stage = { label: string; month: number; day: number; category: string; memo: string };
const plans: Record<string, Stage[]> = {
 "벼":[{label:"벼 종자 준비·육묘",month:4,day:25,category:"논농사",memo:"종자 소독·침종·파종과 못자리 상태를 지역 재배력에 맞춰 확인하세요."},{label:"모내기",month:5,day:25,category:"논농사",memo:"논 정지·물관리와 모 상태를 확인하고 지역 적기에 이앙하세요."},{label:"벼 수확",month:10,day:15,category:"논농사",memo:"품종별 수확 적기와 수분·기상·건조장 상황을 확인하세요."}],
 "콩":[{label:"콩 파종",month:5,day:25,category:"밭농사",memo:"토양 온도와 배수 상태를 확인하고 파종하세요."},{label:"콩 생육·잡초 점검",month:6,day:20,category:"밭농사",memo:"결주·잡초·병해충을 살펴보세요."},{label:"콩 수확",month:10,day:15,category:"밭농사",memo:"꼬투리와 종실 수분 상태를 확인해 수확하세요."}],
 "옥수수(봄)":[{label:"봄 옥수수 파종",month:4,day:20,category:"밭농사",memo:"지온과 서리 위험을 확인하세요."},{label:"옥수수 생육 점검",month:6,day:15,category:"밭농사",memo:"웃거름·배수·병해충을 점검하세요."},{label:"봄 옥수수 수확",month:8,day:1,category:"밭농사",memo:"풋옥수수는 이삭 여뭄과 품질을 확인해 수확하세요."}],
 "감자(봄)":[{label:"봄감자 파종",month:3,day:25,category:"밭농사",memo:"씨감자 절단면과 토양 수분·온도를 확인하세요."},{label:"봄감자 북주기·생육 점검",month:5,day:10,category:"밭농사",memo:"북주기와 병해충 발생을 살펴보세요."},{label:"봄감자 수확",month:6,day:30,category:"밭농사",memo:"줄기 상태와 감자 표피를 확인해 수확하세요."}],
 "고구마":[{label:"고구마 순 심기",month:5,day:25,category:"밭농사",memo:"서리 위험과 토양 수분을 확인하세요."},{label:"고구마 덩굴·배수 점검",month:7,day:15,category:"밭농사",memo:"과습과 생육 상태를 확인하세요."},{label:"고구마 수확",month:10,day:1,category:"밭농사",memo:"서리 전에 수확하고 상처와 저장 조건을 관리하세요."}],
 "참깨":[{label:"참깨 파종",month:5,day:25,category:"밭농사",memo:"배수와 파종 깊이를 확인하세요."},{label:"참깨 꽃·병해충 점검",month:7,day:15,category:"밭농사",memo:"도복과 병해충 발생을 살펴보세요."},{label:"참깨 수확",month:9,day:5,category:"밭농사",memo:"꼬투리 성숙과 탈립 위험을 확인하세요."}],
 "들깨":[{label:"들깨 파종·육묘",month:6,day:20,category:"밭농사",memo:"재배 목적에 따라 직파·육묘 일정을 조정하세요."},{label:"들깨 모종 정식",month:7,day:10,category:"밭농사",memo:"활착과 초기 잡초를 확인하세요."},{label:"들깨 수확",month:10,day:5,category:"밭농사",memo:"종실 성숙과 탈립 위험을 확인하세요."}],
 "마늘":[{label:"마늘 파종(쪽 심기)",month:10,day:10,category:"밭농사",memo:"한지형·난지형 및 지역에 맞는 파종 적기를 확인하세요."},{label:"마늘 생육·월동 점검",month:3,day:15,category:"밭농사",memo:"배수·웃거름·병해충을 확인하세요."},{label:"마늘 수확",month:6,day:5,category:"밭농사",memo:"잎 상태와 구 비대를 확인해 수확하세요."}],
 "양파":[{label:"양파 육묘",month:9,day:1,category:"밭농사",memo:"품종과 지역에 맞춰 파종·육묘 상태를 관리하세요."},{label:"양파 모종 정식",month:10,day:25,category:"밭농사",memo:"모종 크기와 활착 조건을 확인하세요."},{label:"양파 수확",month:6,day:1,category:"밭농사",memo:"도복과 구의 성숙 상태를 확인하세요."}],
 "김장배추":[{label:"김장배추 육묘",month:8,day:10,category:"밭농사",memo:"고온기 육묘와 물관리를 주의하세요."},{label:"김장배추 정식",month:9,day:1,category:"밭농사",memo:"본밭 준비와 활착 상태를 확인하세요."},{label:"김장배추 수확",month:11,day:10,category:"밭농사",memo:"결구 상태와 한파 예보를 확인하세요."}],
 "김장무":[{label:"김장무 파종",month:8,day:20,category:"밭농사",memo:"토양 수분과 파종 간격을 확인하세요."},{label:"김장무 솎음·생육 점검",month:9,day:10,category:"밭농사",memo:"솎음과 배수·병해충을 살펴보세요."},{label:"김장무 수확",month:11,day:1,category:"밭농사",memo:"뿌리 비대와 기온을 확인해 수확하세요."}],
 "고추":[{label:"고추 육묘·모종 준비",month:2,day:15,category:"밭농사",memo:"육묘 온도와 모종 상태를 관리하세요."},{label:"고추 모종 정식",month:5,day:5,category:"밭농사",memo:"늦서리와 야간 저온 위험을 확인하세요."},{label:"고추 수확 시작",month:7,day:20,category:"밭농사",memo:"착색과 품질을 확인하며 여러 차례 수확하세요."}],
 "상추":[{label:"상추 파종·육묘",month:3,day:15,category:"밭농사",memo:"봄·가을 재배에 맞춰 파종 시기를 조절하세요."},{label:"상추 정식",month:4,day:5,category:"밭농사",memo:"활착과 토양 수분을 확인하세요."},{label:"상추 첫 수확",month:5,day:10,category:"밭농사",memo:"잎 크기와 품질을 확인해 수확하세요."}]
};
const fertilizerStages: Record<string, Stage[]> = {
 "벼":[
  {label:"벼 밑거름 주기",month:5,day:15,category:"시비",memo:"이앙 전 토양검정과 비료 처방을 확인하고 밑거름을 줍니다."},
  {label:"벼 가지거름 주기",month:6,day:8,category:"시비",memo:"이앙 후 활착·분얼 상태와 논의 질소 잔량을 확인해 처방량을 시용합니다."},
  {label:"벼 이삭거름 주기",month:7,day:15,category:"시비",memo:"출수 전 생육 상태와 품종별 출수기를 확인해 처방량을 줍니다. 과번무 논은 감량 여부를 상담하세요."}
 ],
 "콩":[{label:"콩 밑거름 주기",month:5,day:25,category:"시비",memo:"파종 전 토양검정 후 밑거름을 줍니다. 일반 밭콩은 웃거름이 보통 필요하지 않으며, 논콩은 생육·개화 상태에 따라 농업기술센터 처방을 확인하세요."}],
 "옥수수(봄)":[{label:"옥수수 밑거름 주기",month:4,day:15,category:"시비",memo:"파종 전 토양검정과 작물별 시비처방에 따라 밑거름을 줍니다."},{label:"옥수수 웃거름 점검",month:6,day:10,category:"시비",memo:"잎색과 생육을 확인하고 품종·재배 목적별 시비처방에 따라 웃거름을 줍니다."}],
 "감자(봄)":[{label:"봄감자 밑거름 주기",month:3,day:20,category:"시비",memo:"파종 전 토양검정 후 밑거름을 줍니다. 감자는 기본적으로 밑거름 중심이며 웃거름은 처방 없이 추가하지 마세요."}],
 "고구마":[{label:"고구마 밑거름 주기",month:5,day:20,category:"시비",memo:"순 심기 전 토양검정 후 밑거름을 줍니다. 질소 과다 시 덩굴만 무성해질 수 있어 표준 처방을 따르세요."}],
 "참깨":[{label:"참깨 밑거름 주기",month:5,day:20,category:"시비",memo:"파종 전 토양검정과 표준 시비처방에 따라 밑거름을 줍니다."}],
 "들깨":[{label:"들깨 밑거름 주기",month:6,day:15,category:"시비",memo:"파종 또는 정식 전 토양검정 후 재배 목적에 맞는 밑거름을 줍니다."}],
 "마늘":[{label:"마늘 밑거름 주기",month:10,day:5,category:"시비",memo:"파종 전 토양검정 후 퇴비와 밑거름을 처방량에 맞춰 줍니다."},{label:"마늘 봄 웃거름 1차",month:2,day:25,category:"시비",memo:"생육 재생기와 뿌리 활동, 지역 기온을 확인해 웃거름을 줍니다."},{label:"마늘 봄 웃거름 마감",month:3,day:15,category:"시비",memo:"지역·품종별 생육에 따라 마지막 웃거름 시기를 확인하세요. 늦은 질소 시비는 저장성에 영향을 줄 수 있습니다."}],
 "양파":[{label:"양파 밑거름 주기",month:10,day:20,category:"시비",memo:"정식 전 토양검정 후 밑거름을 줍니다."},{label:"양파 봄 웃거름 1차",month:2,day:20,category:"시비",memo:"월동 후 생육 재생기와 토양 수분을 확인해 처방량을 줍니다."},{label:"양파 봄 웃거름 마감",month:3,day:10,category:"시비",memo:"지역·품종별 생육에 맞춰 마지막 웃거름을 마칩니다. 늦은 시비는 저장성에 영향을 줄 수 있습니다."}],
 "김장배추":[{label:"김장배추 밑거름 주기",month:8,day:25,category:"시비",memo:"정식 전 토양검정 후 밑거름을 줍니다."},{label:"김장배추 결구기 웃거름",month:10,day:1,category:"시비",memo:"결구 시작과 생육 상태를 확인해 웃거름을 줍니다. 비료가 잎에 닿지 않도록 주의하세요."}],
 "김장무":[{label:"김장무 밑거름 주기",month:8,day:15,category:"시비",memo:"파종 전 토양검정 후 밑거름을 줍니다. 생육기간과 토양 상태에 따라 웃거름 필요 여부를 확인하세요."}],
 "고추":[{label:"고추 밑거름 주기",month:4,day:25,category:"시비",memo:"정식 전 토양검정 후 밑거름을 줍니다."},{label:"고추 웃거름 시작·반복 점검",month:7,day:20,category:"시비",memo:"첫 수확 이후 착과·수확 상태를 보며 웃거름을 나누어 줍니다. 비료 종류와 간격은 토양검정·처방을 따르세요."}],
 "상추":[{label:"상추 밑거름 주기",month:3,day:25,category:"시비",memo:"정식 전 토양검정 후 밑거름을 줍니다. 재배기간이 길거나 반복 수확하면 생육을 보고 웃거름을 조정하세요."}]
};
const cropNames = Object.keys(plans);
const iso = (year:number, month:number, day:number) => `${year}-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
export default function CropPlannerPage(){
 const [crop,setCrop]=useState("벼");
 const [year,setYear]=useState(new Date().getFullYear());
 const [region,setRegion]=useState("충북·경기 중부 평야");
 const [dates,setDates]=useState<Record<string,string>>({});
 const [fertilizerDetails,setFertilizerDetails]=useState<Record<string,{product:string;amount:string;unit:string;unitPrice:string}>>({});
 const [message,setMessage]=useState("");
 const [saving,setSaving]=useState(false);
 const stages=useMemo(()=>[...plans[crop],...fertilizerStages[crop]].map((stage,i)=>{
  let month=stage.month,day=stage.day;
  // 농사로 콩 재배력의 중부·남부 파종/수확 시기를 반영한 참고 일정
  if(crop==="콩"){
   const southern=["경북·경남 내륙","전남·경남 남부","제주"].includes(region);
   if(i===0){month=6;day=southern?10:1;}
   if(i===1){month=6;day=southern?25:20;}
   if(i===2){month=10;day=southern?25:15;}
  }
  return {...stage,date:dates[String(i)]||iso(year,month,day)};
 }),[crop,year,region,dates]);
 function changeCrop(value:string){setCrop(value);setDates({});setFertilizerDetails({});setMessage("");}
 function updateFertilizer(index:number,field:"product"|"amount"|"unit"|"unitPrice",value:string){
  setFertilizerDetails(prev=>({...prev,[String(index)]:{product:prev[String(index)]?.product||"",amount:prev[String(index)]?.amount||"",unit:prev[String(index)]?.unit||"kg", unitPrice:prev[String(index)]?.unitPrice||"", [field]:value}}));
 }
 async function saveTasks(){
  const client=getSupabaseBrowserClient();
  if(!client){setMessage("로그인 연결을 확인할 수 없습니다. 팜비서 계정으로 로그인한 뒤 다시 시도해 주세요.");return;}
  setSaving(true);setMessage("");
  const {data:{user},error:authError}=await client.auth.getUser();
  if(authError||!user){setSaving(false);setMessage("먼저 팜비서에 로그인해 주세요.");return;}
  const rows=stages.map((x,i)=>{
   const detail=fertilizerDetails[String(i)];
   const fertilizerNote=x.category==="시비"&&detail&&(detail.product.trim()||detail.amount.trim())
    ? ` 비료 기록: 종류 ${detail.product.trim()||"미입력"}, 사용량 ${detail.amount.trim()||"미입력"} ${detail.unit||"kg"}.`
    : "";
   return {user_id:user.id,title:`${crop} ${x.label}`,due_date:x.date,category:x.category,memo:`[작물 일정 · ${region}] ${x.memo}${fertilizerNote}`,completed:false};
  });
  const {data:existing,error:readError}=await client.from("farm_tasks").select("title,due_date").eq("user_id",user.id).in("title",rows.map(x=>x.title));
  if(readError){setSaving(false);setMessage("기존 일정을 확인하지 못했습니다: "+readError.message);return;}
  const existingKeys=new Set((existing||[]).map(x=>x.title+"|"+x.due_date));
  const fresh=rows.filter(x=>!existingKeys.has(x.title+"|"+x.due_date));
  if(fresh.length){
   const {error}=await client.from("farm_tasks").insert(fresh);
   if(error){setSaving(false);setMessage("일정 저장에 실패했습니다: "+error.message);return;}
  }
  // 일정 저장이 이미 끝난 뒤 비료 원장 저장만 실패했더라도 재시도하면 누락분을 보충합니다.
  const fertilizerStagesToSave=stages.flatMap((stage,i)=>{
   const d=fertilizerDetails[String(i)];
   const quantity=Number(d?.amount||0);
   const unitPrice=Number(d?.unitPrice||0);
   if(stage.category!=="시비"||!d?.product?.trim()||quantity<=0)return [];
   return [{user_id:user.id,applied_on:stage.date,field_name:"",crop_name:crop,input_type:"비료",product_name:d.product.trim(),quantity,unit:d.unit||"kg",unit_price:unitPrice,total_cost:Math.round(quantity*unitPrice),target:"",memo:"작물 일정 자동 등록 · "+region}];
  });
  let savedFertilizerCount=0;
  if(fertilizerStagesToSave.length){
   const {data:existingInputs,error:inputReadError}=await client.from("farm_input_records").select("applied_on,crop_name,product_name,quantity").eq("user_id",user.id).eq("input_type","비료").eq("crop_name",crop).in("applied_on",fertilizerStagesToSave.map(x=>x.applied_on));
   if(inputReadError){setSaving(false);setMessage("작업 일정은 저장했지만 기존 비료 기록을 확인하지 못했습니다: "+inputReadError.message);return;}
   const inputKeys=new Set((existingInputs||[]).map(x=>x.applied_on+"|"+x.crop_name+"|"+x.product_name+"|"+Number(x.quantity)));
   const missingInputs=fertilizerStagesToSave.filter(x=>!inputKeys.has(x.applied_on+"|"+x.crop_name+"|"+x.product_name+"|"+Number(x.quantity)));
   if(missingInputs.length){
    const {error:inputError}=await client.from("farm_input_records").insert(missingInputs);
    if(inputError){setSaving(false);setMessage("작업 일정은 저장했지만 비료 원장 저장에 실패했습니다. 비용 컬럼 SQL 적용 여부를 확인해 주세요. "+inputError.message);return;}
    savedFertilizerCount=missingInputs.length;
   }
  }
  setSaving(false);
  setMessage(fresh.length+"개 새 작업과 비료 기록 "+savedFertilizerCount+"건을 저장했습니다."+(fresh.length<rows.length?" 기존 작업 일정은 중복 저장하지 않았습니다.":"")+(fertilizerStagesToSave.length>savedFertilizerCount?" 이미 등록된 비료 기록은 중복 저장하지 않았습니다.":""));
 }
 return <main style={{maxWidth:760,margin:"0 auto",padding:"24px 16px 56px",fontFamily:"system-ui,sans-serif",color:"#183326"}}>
  <Link href="/guide/crop-calendar" style={{color:"#28734a",textDecoration:"none"}}>← 작물 재배 달력</Link>
  <p style={{marginTop:26,color:"#39805a",fontWeight:700}}>FARM SECRETARY · 작물 일정 등록</p>
  <h1 style={{fontSize:28,lineHeight:1.3}}>작물별 농작업 일정 자동 만들기</h1>
  <p style={{color:"#52645a",lineHeight:1.7}}>작물과 지역을 선택하면 파종·정식·수확·비료 작업일을 제안합니다. 날짜와 비료 종류·사용량을 입력한 뒤 팜비서 일정에 저장할 수 있습니다.</p>
  <section style={{padding:16,background:"#f1f7f2",borderRadius:14,display:"grid",gap:12}}>
   <label style={{display:"grid",gap:6,fontWeight:700}}>작물 선택<select value={crop} onChange={e=>changeCrop(e.target.value)} style={{padding:12,borderRadius:8,border:"1px solid #ccd9ce",background:"white"}}>{cropNames.map(x=><option key={x}>{x}</option>)}</select></label>
   <label style={{display:"grid",gap:6,fontWeight:700}}>재배 연도<select value={year} onChange={e=>{setYear(Number(e.target.value));setDates({});}} style={{padding:12,borderRadius:8,border:"1px solid #ccd9ce",background:"white"}}>{[new Date().getFullYear(),new Date().getFullYear()+1].map(x=><option key={x} value={x}>{x}년</option>)}</select></label>
   <label style={{display:"grid",gap:6,fontWeight:700}}>재배 지역<select value={region} onChange={e=>setRegion(e.target.value)} style={{padding:12,borderRadius:8,border:"1px solid #ccd9ce",background:"white"}}>{["충북·경기 중부 평야","강원 산간","충남·전북 평야","경북·경남 내륙","전남·경남 남부","제주"].map(x=><option key={x}>{x}</option>)}</select></label>
  </section>
  <p style={{marginTop:18}}><Link href="/guide/fertilizer-summary" style={{color:"#28734a",fontWeight:700}}>비료 사용량·비용 집계 보기 →</Link></p>
  <h2 style={{fontSize:20,marginTop:24}}>등록할 작업 날짜</h2>
  <div style={{display:"grid",gap:10}}>{stages.map((x,i)=><article key={i} style={{border:"1px solid #dce8df",borderRadius:12,padding:14,background:"white"}}><b>{x.label}</b><p style={{fontSize:13,color:"#68786e",lineHeight:1.5,margin:"6px 0 10px"}}>{x.memo}</p><label style={{display:"grid",gap:6,fontSize:13}}>예정일<input type="date" value={x.date} onChange={e=>setDates(prev=>({...prev,[String(i)]:e.target.value}))} style={{padding:10,border:"1px solid #ccd9ce",borderRadius:8}}/></label>
   {x.category==="시비"&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginTop:10}}>
    <label style={{display:"grid",gap:5,fontSize:13}}>비료 종류<input value={fertilizerDetails[String(i)]?.product||""} onChange={e=>updateFertilizer(i,"product",e.target.value)} placeholder="예: 복합비료 21-17-17" style={{minWidth:0,padding:10,border:"1px solid #ccd9ce",borderRadius:8}}/></label>
    <label style={{display:"grid",gap:5,fontSize:13}}>사용량<input value={fertilizerDetails[String(i)]?.amount||""} onChange={e=>updateFertilizer(i,"amount",e.target.value)} placeholder="예: 20" style={{minWidth:0,padding:10,border:"1px solid #ccd9ce",borderRadius:8}}/></label>
    <label style={{display:"grid",gap:5,fontSize:13}}>단위<select value={fertilizerDetails[String(i)]?.unit||"kg"} onChange={e=>updateFertilizer(i,"unit",e.target.value)} style={{padding:10,border:"1px solid #ccd9ce",borderRadius:8,background:"white"}}>{["kg","포","g","L","ml","톤"].map(unit=><option key={unit}>{unit}</option>)}</select></label><label style={{display:"grid",gap:5,fontSize:13}}>단위당 가격(원)<input inputMode="numeric" value={fertilizerDetails[String(i)]?.unitPrice||""} onChange={e=>updateFertilizer(i,"unitPrice",e.target.value.replace(/[^0-9.]/g,""))} placeholder="예: 25000" style={{padding:10,border:"1px solid #ccd9ce",borderRadius:8}}/></label>
   </div>}</article>)}</div>
  <p style={{fontSize:12,color:"#6b776f",lineHeight:1.65,marginTop:16}}>콩은 농촌진흥청 농사로의 중부·남부 재배력에 맞춰 지역 선택에 따라 파종·생육 점검·수확 참고일을 다르게 제안합니다. 그 밖의 작물은 아직 중부 평야 기준 예시일을 사용합니다. 비료 종류·사용량·단위당 가격을 입력하면 비료 원장에도 자동 저장되어 비용 합계에 반영됩니다. 실제 시비량은 토양검정과 농업기술센터의 시비처방을 우선하세요. 모든 날짜는 품종·고도·작형·기상에 따라 달라질 수 있으므로 해당 연도 재배력을 확인하고 저장 전에 직접 조정하세요. 참고: 농사로 콩 농작업 일정(https://www.nongsaro.go.kr/portal/ps/psb/psbl/workScheduleDtl.ps?cntntsNo=30715&menuId=PS00087).</p>
  <button onClick={saveTasks} disabled={saving} style={{width:"100%",padding:14,border:0,borderRadius:10,background:"#28734a",color:"white",fontWeight:700,fontSize:16,opacity:saving?.65:1}}>{saving?"저장 중...":"이 작업들을 팜비서 일정에 등록"}</button>
  {message&&<p role="status" style={{padding:12,borderRadius:10,background:"#f1f7f2",lineHeight:1.6}}>{message}</p>}
  <Link href="/" style={{display:"inline-block",marginTop:18,color:"#28734a"}}>팜비서 홈으로 돌아가기</Link>
 </main>;
}
