"use client";
import {useState} from "react";
export default function FertilizerAmount({area}:{area:string}){
 const [rate,setRate]=useState(""),[unit,setUnit]=useState("10a"),[bag,setBag]=useState("20"),[price,setPrice]=useState("");
 const a=Number(area),r=Number(rate),b=Number(bag),p=Number(price);
 const valid=area.trim()!==""&&rate.trim()!==""&&bag.trim()!==""&&[a,r,b].every(Number.isFinite)&&a>0&&r>=0&&b>0;
 const kg=valid?a*(400/121)/ (unit==="10a"?1000:unit==="100평"?100*(400/121):10000)*r:0;
 const bags=Math.ceil(kg/b);
 const costValid=price.trim()!==""&&Number.isFinite(p)&&p>=0;
 const fmt=(n:number)=>n.toLocaleString("ko-KR",{maximumFractionDigits:2});
 return <div className="planList"><h3>비료 필요량·구매비 계산</h3><p className="hint">위 재배 면적과 토양검정 처방 또는 제품 기준의 실제 비료 제품량을 입력하세요. 질소·인산·칼리 성분량을 제품량으로 간주하지 마세요.</p><div className="form"><label>기준 면적<select value={unit} onChange={e=>setUnit(e.target.value)}><option value="10a">10a (1,000㎡)</option><option value="100평">100평</option><option value="ha">1ha (10,000㎡)</option></select></label><label>기준 면적당 비료 제품량 (kg)<input type="number" min="0" step="any" value={rate} onChange={e=>setRate(e.target.value)} placeholder="처방에 따른 제품량"/></label><label>한 포대 무게 (kg)<input type="number" min="0.01" step="any" value={bag} onChange={e=>setBag(e.target.value)}/></label><label>포대당 가격 (원, 선택)<input type="number" min="0" value={price} onChange={e=>setPrice(e.target.value)}/></label></div>{valid?<div className="stats two"><article><span>총 필요량</span><b>{fmt(kg)} kg</b></article><article><span>구매 포대 수 (올림)</span><b>{fmt(bags)} 포대</b></article><article><span>구매 후 남는 양</span><b>{fmt(Math.max(0,bags*b-kg))} kg</b></article>{costValid&&<article><span>예상 구매비</span><b>{fmt(bags*p)} 원</b></article>}</div>:<p className="hint">재배 면적, 기준 제품량, 포대 무게를 입력하세요.</p>}<p className="warning">구매량 계산이며 시비 처방이 아닙니다. 포대 단위로 올림한 잔량까지 전부 살포하지 마세요.</p></div>;
}
