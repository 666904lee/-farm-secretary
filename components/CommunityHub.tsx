"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { getSupabaseBrowserClient } from "../lib/supabase/client";

type SupabaseClient = NonNullable<ReturnType<typeof getSupabaseBrowserClient>>;
type Post = { id: string; user_id: string; author_name: string; region: string; category: string; title: string; body: string; created_at: string };
type Profile = { points: number; rank_name: string; display_name: string; region: string };


export default function CommunityHub({ user, supabase, attendanceOnly = false }: { user: User | null; supabase: SupabaseClient | null; attendanceOnly?: boolean }) {
  const [profile, setProfile] = useState<Profile>({ points: 0, rank_name: "씨앗 회원", display_name: "농업인", region: "" });
  const [posts, setPosts] = useState<Post[]>([]);
  
  const [category, setCategory] = useState("자유게시판");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!supabase || !user) return;
    const [profileRes, postsRes] = await Promise.all([
      supabase.from("farm_community_profiles").select("points,rank_name,display_name,region").eq("user_id", user.id).maybeSingle(),
      supabase.from("farm_community_posts").select("id,user_id,author_name,region,category,title,body,created_at").order("created_at", { ascending: false }).limit(50),
    ]);
    if (profileRes.data) setProfile(profileRes.data);
    else {
      const meta = user.user_metadata || {};
      setProfile(p => ({ ...p, display_name: meta.display_name || user.email?.split("@")[0] || "농업인", region: meta.region || "" }));
    }
    if (postsRes.error) setNotice("게시글을 불러오지 못했습니다. Supabase에 커뮤니티 DB 설정을 적용했는지 확인해 주세요.");
    else setPosts(postsRes.data || []);
  }, [supabase, user]);

  useEffect(() => { void load(); }, [load]);

  const attempted = useRef("");
  const userId = user?.id;
  const [checkStatus, setCheckStatus] = useState("");
  const [showAttendance, setShowAttendance] = useState(false);
  useEffect(() => {
    if (!supabase || !userId) return;
    const run = async () => {
      const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      const key = userId + ":" + day;
      if (attempted.current === key) return;
      attempted.current = key;
      setCheckStatus("자동 출석 확인 중");
      try {
        const { error } = await supabase.rpc("farm_check_in");
        if (error) throw error;
        setCheckStatus("오늘 출석 완료");
        if (attendanceOnly) {
          try {
            const popupKey = "farm-attendance-popup:" + key;
            if (!localStorage.getItem(popupKey)) { localStorage.setItem(popupKey, "1"); setShowAttendance(true); }
          } catch { /* Storage unavailable: keep automatic check-in without popup. */ }
        }
        await load();
      } catch {
        attempted.current = "";
        setCheckStatus("출석 확인 실패 · 다시 접속하면 재시도");
      }
    };
    void run();
    const onVisible = () => { if (document.visibilityState === "visible") void run(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [supabase, userId, load, attendanceOnly]);

  async function publish() {
    if (!supabase || !user || busy) return;
    if (!title.trim() || !body.trim()) { setNotice("제목과 내용을 입력해 주세요."); return; }
    setBusy(true);
    const payload = {
      user_id: user.id,
      author_name: profile.display_name || user.email?.split("@")[0] || "농업인",
      region: profile.region || "",
      category,
      title: title.trim(),
      body: body.trim(),
    };
    const { error } = await supabase.from("farm_community_posts").insert(payload);
    setBusy(false);
    if (error) { setNotice("게시글 등록 실패: " + error.message); return; }
    setTitle(""); setBody(""); setNotice("게시글을 등록했어요.");
    await load();
  }

  if (attendanceOnly) {
    if (!user || !supabase || !showAttendance) return null;
    return <div style={{position:"fixed",inset:0,zIndex:10000,background:"#152b4266",display:"grid",placeItems:"center",padding:20}} onClick={()=>setShowAttendance(false)}>
      <section role="dialog" aria-modal="true" aria-label="오늘 출석 완료" onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:340,background:"#fff",borderRadius:24,padding:24,textAlign:"center",boxShadow:"0 16px 48px #152b4240"}}>
        <div aria-hidden="true" style={{fontSize:56}}>🎉</div><h2 style={{color:"#173f32",fontSize:24}}>오늘도 출석 완료!</h2><p style={{color:"#52645a"}}>{profile.rank_name}</p><strong style={{display:"block",fontSize:26,color:"#946515",margin:"12px 0 20px"}}>누적 {profile.points.toLocaleString("ko-KR")} P</strong><button autoFocus type="button" className="primary full" onClick={()=>setShowAttendance(false)} onKeyDown={e=>{if(e.key==="Escape")setShowAttendance(false)}}>확인</button>
      </section></div>;
  }
  if (!supabase || !user) {
    return <section className="panel" style={{ marginTop: 16 }}>
      <h2>{attendanceOnly ? "오늘의 출석체크" : "농업인 커뮤니티"}</h2>
      <p className="hint">출석체크와 커뮤니티는 회원 로그인 후 이용할 수 있습니다. Supabase 연결과 로그인을 먼저 완료해 주세요.</p>
    </section>;
  }

  return <section style={{ display: "grid", gap: 16, marginTop: 16 }}>
    <div role="status" style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,padding:"8px 12px",borderRadius:12,background:"#edf5e9",color:"#245b32",fontSize:13,flexWrap:"wrap"}}>
      <span>{checkStatus || "자동 출석"} · {profile.rank_name}</span>
      <strong>{profile.points.toLocaleString("ko-KR")} P</strong>
    </div>

    {!attendanceOnly && <section className="panel">
      <div className="sectionHead"><h2>농업인 커뮤니티</h2><span className="count">최근 게시글</span></div>
      <div className="formGrid">
        <label>게시판<select value={category} onChange={e => setCategory(e.target.value)}><option>자유게시판</option><option>벼농사</option><option>밭작물</option><option>과수·원예</option><option>축산·한우</option><option>농기계</option><option>농산물 직거래</option><option>질문·답변</option></select></label>
        <label>제목<input value={title} onChange={e => setTitle(e.target.value)} placeholder="게시글 제목" maxLength={100}/></label>
        <label>내용<textarea value={body} onChange={e => setBody(e.target.value)} placeholder="농사 경험이나 궁금한 점을 나눠보세요." rows={4} maxLength={5000}/></label>
      </div>
      <button type="button" className="primary" onClick={publish} disabled={busy}>게시글 등록</button>
      {notice && <p className="notice" role="status">{notice}</p>}
      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        {posts.map(post => <article key={post.id} style={{ border: "1px solid #e4e9e2", borderRadius: 12, padding: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <strong>{post.title}</strong><small style={{ color: "#647064" }}>{post.category}</small>
          </div>
          <p style={{ whiteSpace: "pre-wrap", margin: "10px 0" }}>{post.body}</p>
          <small style={{ color: "#647064" }}>{post.author_name} {post.region ? "· " + post.region : ""} · {new Date(post.created_at).toLocaleString("ko-KR")}</small>
        </article>)}
        {posts.length === 0 && <p className="empty">아직 게시글이 없습니다. 첫 글을 작성해 보세요!</p>}
      </div>
    </section>}
  </section>;
}
