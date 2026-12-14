"use client";

import { useState } from "react";

type SearchKind = "cropName" | "pestiKorName" | "pestiBrandName";

export default function PesticideLookup() {
  const [kind, setKind] = useState<SearchKind>("cropName");
  const [term, setTerm] = useState("벼");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<unknown>(null);

  async function search() {
    if (!term.trim()) {
      setMessage("검색어를 입력해 주세요.");
      return;
    }
    setBusy(true);
    setMessage("");
    setResult(null);
    try {
      const response = await fetch(`/api/psis?${kind}=${encodeURIComponent(term.trim())}`, { cache: "no-store" });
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
      <p className="hint">작물명 또는 농약 제품명을 검색합니다. 실제 등록 여부와 사용 기준은 제품 라벨과 공식 최신 정보를 함께 확인하세요.</p>
      <div className="form">
        <label>검색 기준
          <select value={kind} onChange={e => setKind(e.target.value as SearchKind)}>
            <option value="cropName">작물명</option>
            <option value="pestiKorName">농약 품목명</option>
            <option value="pestiBrandName">농약 상표명</option>
          </select>
        </label>
        <label>검색어
          <input value={term} onChange={e => setTerm(e.target.value)} placeholder="예: 벼, 살충제 제품명" onKeyDown={e => { if (e.key === "Enter") search(); }} />
        </label>
        <button type="button" className="primary full" disabled={busy} onClick={search}>{busy ? "조회 중..." : "농약 등록정보 검색"}</button>
      </div>
      {message && <p className="hint" role="status">{message}</p>}
      {result !== null && <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", maxHeight: 360, overflow: "auto", padding: 12, borderRadius: 10, background: "var(--surface, #f5f7f4)", fontSize: 12 }}>{JSON.stringify(result, null, 2)}</pre>}
      <p className="warning">검색 결과가 없거나 연결되지 않으면 공식 농약안전정보시스템에서 직접 확인하세요. 검색 결과만으로 살포하지 말고 작물·병해충·사용 시기·횟수·수확 전 안전사용기한을 반드시 대조하세요.</p>
    </div>
  );
}
