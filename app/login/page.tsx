"use client";

import { FormEvent, useEffect, useState } from "react";
import {FarmLogo} from "../../components/FarmDashboard";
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

  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    let active = true;
    const check = async () => {
      const { data } = await client.auth.getSession();
      if (active && data.session) window.location.replace("/");
    };
    void check();
    const onPageShow = () => { void check(); };
    window.addEventListener("pageshow", onPageShow);
    return () => { active = false; window.removeEventListener("pageshow", onPageShow); };
  }, []);

  async function kakaoLogin() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) { setMessage("서버 연결을 확인해 주세요."); return; }
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.signInWithOAuth({ provider: "kakao", options: { redirectTo: window.location.origin + "/", scopes: "profile_nickname profile_image" } });
      if (error) throw error;
    } catch { setMessage("카카오 로그인 연결을 확인해 주세요."); setBusy(false); }
  }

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

    const id = email.trim().toLowerCase();
    if ((mode === "signup" || !id.includes("@")) && !/^[a-z0-9]{4,32}$/.test(id)) { setMessage("아이디는 영문 또는 숫자 4~32자로 입력해 주세요."); return; }
    if (mode === "signup" && /^(123456|654321|000000|111111|12345678)$/.test(password)) { setMessage("다른 비밀번호를 사용해 주세요."); return; }
    const authEmail = id.includes("@") ? id : `${id}@farm-secretary.invalid`;
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail,
          password,
          options: { data: { display_name: name.trim() || "농업인", farm_name: farmName.trim(), region: region.trim() } },
        });
        if (error) throw error;
        if (data.session) window.location.replace("/");
        else setMessage("가입 인증 서버 설정이 필요합니다. 관리자에게 문의해 주세요.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password,
        });
        if (error) throw error;
        window.location.replace("/");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "요청을 처리하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="app fb-app fb-auth" style={{ maxWidth: 520, margin: "0 auto", padding: 24 }}>
      <header className="top">
        <FarmLogo/>
        <Link href="/" style={{ color: "inherit" }}>홈으로</Link>
      </header>
      <div className="fb-auth-art" aria-hidden="true"/>
      <section className="panel" style={{ marginTop: 14 }}>
        <h1>{mode === "login" ? "로그인" : "농업인 회원가입"}</h1>
        <p className="hint">{mode === "login" ? "내 농장 기록을 안전하게 관리하세요." : "간단히 가입하고 내 농장 정보를 등록하세요. 농장 이름과 지역은 나중에 입력해도 됩니다."}</p>
        <button type="button" disabled={busy} onClick={kakaoLogin} style={{background:"#FEE500",color:"#191919",border:0,borderRadius:12,padding:16,width:"100%",fontWeight:700,fontSize:16,marginBottom:20}}>💬 카카오로 시작하기</button>
        <details><summary>기존 계정 로그인</summary>
        <form className="form" onSubmit={submit}>
          {mode === "signup" && <><label>닉네임<input value={name} onChange={e => setName(e.target.value)} placeholder="예: 홍길동" autoComplete="name" /></label><label>농장 이름 <span style={{fontWeight:400,color:"#718276"}}>(선택)</span><input value={farmName} onChange={e => setFarmName(e.target.value)} placeholder="예: 행복농장" /></label><label>농장 지역 <span style={{fontWeight:400,color:"#718276"}}>(선택)</span><input value={region} onChange={e => setRegion(e.target.value)} placeholder="예: 충북 음성군 삼성면" /></label></>}
          <label>아이디<input type="text" value={email} onChange={e => setEmail(e.target.value)} placeholder="영문 또는 숫자 4자 이상" autoComplete="username" autoCapitalize="none" required /></label>
          <label>비밀번호<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="6자 이상 (숫자 가능)" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={6} required /></label>
          <button className="primary full" type="submit" disabled={busy}>{busy ? "처리 중..." : mode === "login" ? "로그인" : "회원가입"}</button>
        </form></details>
        {message && <p className="notice" role="status">{message}</p>}
        <p style={{ display:"none" }}>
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
