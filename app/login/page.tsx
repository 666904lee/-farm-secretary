"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [region, setRegion] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setMessage("아직 서버 연결 전입니다. Supabase 프로젝트 설정을 먼저 진행해야 합니다.");
      return;
    }
    if (password.length < 6) {
      setMessage("비밀번호는 6자 이상 입력해 주세요.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: name.trim() || "농업인", farm_name: farmName.trim(), region: region.trim() } },
        });
        if (error) throw error;
        setMessage(data.session
          ? "회원가입이 완료됐습니다. 팜비서로 이동해 주세요."
          : "가입 요청이 접수됐습니다. 이메일 인증 링크를 확인한 뒤 로그인해 주세요.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        window.location.href = "/";
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "요청을 처리하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="app" style={{ maxWidth: 520, margin: "0 auto", padding: 24 }}>
      <header className="top">
        <div className="brand"><span className="logo">🌱</span><div><b>팜비서</b><small>FARM SECRETARY</small></div></div>
        <Link href="/" style={{ color: "inherit" }}>홈으로</Link>
      </header>
      <section className="panel" style={{ marginTop: 32 }}>
        <h1>{mode === "login" ? "로그인" : "농업인 회원가입"}</h1>
        <p className="hint">{mode === "login" ? "내 농장 기록을 안전하게 관리하세요." : "간단히 가입하고 내 농장 정보를 등록하세요. 농장 이름과 지역은 나중에 입력해도 됩니다."}</p>
        <form className="form" onSubmit={submit}>
          {mode === "signup" && <><label>이름 또는 농장주명<input value={name} onChange={e => setName(e.target.value)} placeholder="예: 홍길동" autoComplete="name" /></label><label>농장 이름 <span style={{fontWeight:400,color:"#718276"}}>(선택)</span><input value={farmName} onChange={e => setFarmName(e.target.value)} placeholder="예: 행복농장" /></label><label>농장 지역 <span style={{fontWeight:400,color:"#718276"}}>(선택)</span><input value={region} onChange={e => setRegion(e.target.value)} placeholder="예: 충북 음성군 삼성면" /></label></>}
          <label>이메일<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" autoComplete="email" required /></label>
          <label>비밀번호<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="6자 이상" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={6} required /></label>
          <button className="primary full" type="submit" disabled={busy}>{busy ? "처리 중..." : mode === "login" ? "로그인" : "회원가입"}</button>
        </form>
        {message && <p className="notice" role="status">{message}</p>}
        <p style={{ textAlign: "center", marginTop: 20 }}>
          {mode === "login" ? "처음 오셨나요? " : "이미 계정이 있나요? "}
          <button type="button" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }} style={{ border: 0, background: "none", color: "#245b3b", fontWeight: 700 }}>
            {mode === "login" ? "회원가입" : "로그인"}
          </button>
        </p>
      </section>
      <p className="warning">농장 이름과 지역은 선택 입력입니다. 회원가입 후 농장 프로필에 저장됩니다. 비밀번호나 비밀키를 다른 사람과 공유하지 마세요.</p>
    </main>
  );
}
