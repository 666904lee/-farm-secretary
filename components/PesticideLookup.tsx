"use client";

import { useState } from "react";

type SearchKind = "cropName" | "pestiKorName" | "pestiBrandName" | "diseaseWeedName";

export default function PesticideLookup() {
  const [kind, setKind] = useState<SearchKind>("cropName");
  const [term, setTerm] = useState("벼");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{totalCount:number;items:Record<string,string>[]} | null>(null);
  const [crop,setCrop]=useState("벼");

  async function search() {
    if (!term.trim()) {
      setMessage("검색어를 입력해 주세요.");
      return;
    }
    setBusy(true);
    setMessage("");
    setResult(null);
    try {
      const response = await fetch(`/api/psis?${kind}=${encodeURIComponent(term.trim())}${kind!=="cropName"&&crop.trim()?"&cropName="+encodeURIComponent(crop.trim()):""}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || data?.ok !== true) {
        setMessage(data?.message || "농약정보를 불러오지 못했습니다.");
      } else {
        setResult({ totalCount: data.totalCount, items: data.items ?? [] });
        setMessage(`농약안전정보시스템 조회 완료: ${data.totalCount ?? data.items?.length ?? 0}건`);
      }
    } catch {
      setMessage("연결에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="planList" style={{ marginTop: 18 }}>
      <h3>🌿 농약 등록정보 바로 검색</h3>
      <p className="hint">작물명, 병해충·잡초명 또는 농약 제품명을 검색합니다. 실제 등록 여부와 사용 기준은 제품 라벨과 공식 최신 정보를 함께 확인하세요.</p>
      <div className="form">
        <label>검색 기준
          <select value={kind} onChange={e => setKind(e.target.value as SearchKind)}>
            <option value="cropName">작물명</option>
            <option value="diseaseWeedName">병해충·잡초명</option>
            <option value="pestiKorName">농약 품목명</option>
            <option value="pestiBrandName">농약 상표명</option>
          </select>
        </label>
        {kind!=="cropName"&&<label>적용 작물 (선택)<input value={crop} onChange={e=>setCrop(e.target.value)} placeholder="예: 벼"/></label>}
        <label>검색어
          <input value={term} onChange={e => setTerm(e.target.value)} placeholder="예: 벼, 살충제 제품명" onKeyDown={e => { if (e.key === "Enter") search(); }} />
        </label>
        <button type="button" className="primary full" disabled={busy} onClick={search}>{busy ? "조회 중..." : "농약 등록정보 검색"}</button>
      </div>
      {message && <p className="hint" role="status">{message}</p>}
      {result && <div style={{display:"grid",gap:12}}>
        <p className="hint">전체 {result.totalCount}건 중 {result.items.length}건 표시 (최대 50건). 검색 조건을 좁혀 보세요.</p>
        {result.items.length===0&&<p>조회 결과가 없습니다. 공식 시스템에서 다시 확인하세요.</p>}
        {result.items.map((item,i)=><article key={i} style={{border:"1px solid #dce5d9",borderRadius:12,padding:14}}>
          <strong>{item.pestiBrandName||item.pestiKorName||"농약 등록정보"}</strong>
          <dl>{[["작물","cropName"],["병해충·잡초","diseaseWeedName"],["품목명","pestiKorName"],["제조사","compName"],["사용방법","pestiUse"],["희석·사용량","dilutUnit"],["사용적기","useSuittime"],["사용횟수","useNum"],["독성","toxicName"],["어독성","fishToxicGubun"]].map(([label,key])=><div key={key} style={{display:"grid",gridTemplateColumns:"100px 1fr",gap:8,margin:"6px 0"}}><dt>{label}</dt><dd style={{margin:0,overflowWrap:"anywhere"}}>{item[key]||"공식 정보 확인"}</dd></div>)}</dl>
        </article>)}
      </div>}
      <a href="https://psis.rda.go.kr/psis/agc/res/agchmRegistStusLst.ps" target="_blank" rel="noopener noreferrer">농촌진흥청 공식 농약 등록정보 확인</a>
      <p className="warning">검색 결과가 없거나 연결되지 않으면 공식 농약안전정보시스템에서 직접 확인하세요. 검색 결과만으로 살포하지 말고 작물·병해충·사용 시기·횟수·수확 전 안전사용기한을 반드시 대조하세요.</p>
    </div>
  );
}
