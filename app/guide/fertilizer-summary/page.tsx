"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";
type RecordRow={id:string;applied_on:string;crop_name:string;product_name:string;quantity:number;unit:string;unit_price:number;total_cost:number};
const won=(n:number)=>new Intl.NumberFormat("ko-KR").format(Math.round(n||0))+"원";
export default function FertilizerSummaryPage(){
 const [rows,setRows]=useState<RecordRow[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[period,setPeriod]=useState("year");
 useEffect(()=>{let active=true;(async()=>{const client=getSupabaseBrowserClient();if(!client){if(active){setError("로그인 연결을 확인해 주세요.");setLoading(false);}return;}const {data:{user}}=await client.auth.getUser();if(!user){if(active){setError("로그인 후 이용해 주세요.");setLoading(false);}return;}const result=await client.from("farm_input_records").select("id,applied_on,crop_name,product_name,quantity,unit,unit_price,total_cost").eq("user_id",user.id).eq("input_type","비료").order("applied_on",{ascending:false}).limit(1000);if(active){if(result.error)setError(result.error.message);else setRows((result.data||[]) as RecordRow[]);setLoading(false);}})();return()=>{active=false;};},[]);
 const filtered=useMemo(()=>{const now=new Date();const start=period==="month"?new Date(now.getFullYear(),now.getMonth(),1):period==="year"?new Date(now.getFullYear(),0,1):new Date(2000,0,1);return rows.filter(r=>new Date(r.applied_on+"T00:00:00")>=start);},[rows,period]);
 const total=filtered.reduce((sum,r)=>sum+Number(r.total_cost||0),0),qty=filtered.reduce((sum,r)=>sum+Number(r.quantity||0),0);
 const crops=Object.entries(filtered.reduce<Record<string,number>>((a,r)=>{a[r.crop_name]=(a[r.crop_name]||0)+Number(r.total_cost||0);return a;},{})).sort((a,b)=>b[1]-a[1]);
 const products=Object.entries(filtered.reduce<Record<string,number>>((a,r)=>{a[r.product_name]=(a[r.product_name]||0)+Number(r.total_cost||0);return a;},{})).sort((a,b)=>b[1]-a[1]);
 return <main style={{maxWidth:760,margin:"0 auto",padding:"24px 16px 56px",fontFamily:"system-ui,sans-serif",color:"#183326"}}>
 <Link href="/guide/crop-planner" style={{color:"#28734a"}}>← 작물 일정 만들기</Link><p style={{marginTop:26,color:"#39805a",fontWeight:700}}>FARM SECRETARY · FERTILIZER</p><h1 style={{fontSize:28}}>비료 사용량·비용 집계</h1><p style={{color:"#52645a",lineHeight:1.7}}>저장된 비료 기록을 모아 기간별·작물별·제품별 비용을 확인합니다.</p>
 <div style={{display:"flex",gap:8,margin:"18px 0"}}>{[["month","이번 달"],["year","올해"],["all","전체"]].map(([v,l])=><button key={v} onClick={()=>setPeriod(v)} style={{padding:"9px 14px",borderRadius:20,border:"1px solid #cbd9ce",background:period===v?"#28734a":"white",color:period===v?"white":"#284b36"}}>{l}</button>)}</div>
 {loading?<p>기록을 불러오는 중...</p>:error?<p role="alert" style={{color:"#a33"}}>{error}</p>:<>
 <section style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}><article style={{padding:16,borderRadius:12,background:"#f1f7f2"}}><small>비료 사용 비용</small><h2 style={{fontSize:23,margin:"8px 0"}}>{won(total)}</h2></article><article style={{padding:16,borderRadius:12,background:"#f1f7f2"}}><small>기록 사용량 합계</small><h2 style={{fontSize:23,margin:"8px 0"}}>{qty.toLocaleString("ko-KR",{maximumFractionDigits:2})}</h2><small>단위가 다를 수 있음</small></article></section>
 <h2 style={{fontSize:19,marginTop:26}}>작물별 비용</h2>{crops.length?crops.map(([name,cost])=><div key={name} style={{display:"flex",justifyContent:"space-between",padding:"10px 2px",borderBottom:"1px solid #e4ece6"}}><b>{name}</b><span>{won(cost)}</span></div>):<p style={{color:"#68786e"}}>집계할 비료 기록이 없습니다.</p>}
 <h2 style={{fontSize:19,marginTop:26}}>제품별 비용</h2>{products.length?products.map(([name,cost])=><div key={name} style={{display:"flex",justifyContent:"space-between",padding:"10px 2px",borderBottom:"1px solid #e4ece6"}}><span>{name}</span><b>{won(cost)}</b></div>):<p style={{color:"#68786e"}}>제품 기록이 없습니다.</p>}
 <h2 style={{fontSize:19,marginTop:26}}>최근 사용 내역</h2>{filtered.slice(0,30).map(r=><article key={r.id} style={{padding:12,border:"1px solid #e1e9e3",borderRadius:10,marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",gap:8}}><b>{r.crop_name} · {r.product_name}</b><b>{won(Number(r.total_cost||0))}</b></div><p style={{margin:"6px 0 0",fontSize:13,color:"#65756a"}}>{r.applied_on} · {Number(r.quantity).toLocaleString("ko-KR")} {r.unit} · 단가 {won(Number(r.unit_price||0))}</p></article>)}
 </>}
 <p style={{fontSize:12,color:"#6b776f",lineHeight:1.6,marginTop:20}}>비용은 사용량 × 단위당 가격으로 계산합니다. 단가를 입력하지 않은 기록은 비용이 0원으로 표시됩니다. 서로 다른 단위의 사용량 합계는 참고용입니다.</p><Link href="/" style={{display:"inline-block",marginTop:14,color:"#28734a"}}>팜비서 홈으로</Link></main>;
}
