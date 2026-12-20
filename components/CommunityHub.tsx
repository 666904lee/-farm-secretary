"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { getSupabaseBrowserClient } from "../lib/supabase/client";

type SupabaseClient = NonNullable<ReturnType<typeof getSupabaseBrowserClient>>;
type Post = { id: string; user_id: string; author_name: string; region: string; category: string; title: string; body: string; created_at: string };
type Profile = { points: number; rank_name: string; display_name: string; region: string };

const rankSteps = [
  { name: "새싹 농부", points: 100 },
  { name: "초보 농부", points: 500 },
  { name: "숙련 농부", points: 1500 },
  { name: "전문 농부", points: 3000 },
  { name: "마스터 농부", points: 7000 },
  { name: "명예 농부", points: 15000 },
];

export default function CommunityHub({ user, supabase, attendanceOnly = false }: { user: User | null; supabase: SupabaseClient | null; attendanceOnly?: boolean }) {
  const [profile, setProfile] = useState<Profile>({ points: 0, rank_name: "씨앗 회원", display_name: "농업인", region: "" });
  const [posts, setPosts] = useState<Post[]>([]);
  const [attendance, setAttendance] = useState<string[]>([]);
  const [category, setCategory] = useState("자유게시판");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!supabase || !user) return;
    const [profileRes, postsRes, attendanceRes] = await Promise.all([
      supabase.from("farm_community_profiles").select("points,rank_name,display_name,region").eq("user_id", user.id).maybeSingle(),
      supabase.from("farm_community_posts").select("id,user_id,author_name,region,category,title,body,created_at").order("created_at", { ascending: false }).limit(50),
      supabase.from("farm_attendance").select("attended_on").eq("user_id", user.id).order("attended_on", { ascending: false }).limit(60),
    ]);
    if (profileRes.data) setProfile(profileRes.data);
    else {
      const meta = user.user_metadata || {};
      setProfile(p => ({ ...p, display_name: meta.display_name || user.email?.split("@")[0] || "농업인", region: meta.region || "" }));
    }
    if (postsRes.error) setNotice("게시글을 불러오지 못했습니다. Supabase에 커뮤니티 DB 설정을 적용했는지 확인해 주세요.");
    else setPosts(postsRes.data || []);
    if (attendanceRes.data) setAttendance(attendanceRes.data.map(x => x.attended_on));
  }, [supabase, user]);

  useEffect(() => { void load(); }, [load]);

  async function checkIn() {
    if (!supabase || !user || busy) return;
    setBusy(true);
    const { data, error } = await supabase.rpc("farm_check_in");
    setBusy(false);
    if (error) { setNotice("출석체크 기능을 사용하려면 Supabase 커뮤니티 DB 설정이 필요합니다: " + error.message); return; }
    setNotice(data?.checked_in ? "출석 완료! 10포인트를 적립했어요." : "오늘은 이미 출석했어요. 내일 다시 만나요!");
    await load();
  }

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

  const nextRank = rankSteps.find(x => x.points > profile.points);
  const earnedRanks = rankSteps.filter(x => x.points <= profile.points);
  const progressStart = earnedRanks.length ? earnedRanks[earnedRanks.length - 1].points : 0;
  const progress = nextRank ? Math.max(0, Math.min(100, ((profile.points - progressStart) / (nextRank.points - progressStart)) * 100)) : 100;
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const checkedToday = attendance.includes(todayKey);

  if (!supabase || !user) {
    return <section className="panel" style={{ marginTop: 16 }}>
      <h2>{attendanceOnly ? "오늘의 출석체크" : "농업인 커뮤니티"}</h2>
      <p className="hint">출석체크와 커뮤니티는 회원 로그인 후 이용할 수 있습니다. Supabase 연결과 로그인을 먼저 완료해 주세요.</p>
    </section>;
  }

  return <section style={{ display: "grid", gap: 16, marginTop: 16 }}>
    <section className="panel">
      <div className="sectionHead"><h2>오늘의 출석체크</h2><span className="count">{attendance.length}일 출석 기록</span></div>
      <div style={{ padding: 18, borderRadius: 18, background: "linear-gradient(135deg, #e8f5e9, #f6fbef)", border: "1px solid #cfe5ce", color: "#245b32" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span aria-hidden="true" style={{ fontSize: 36 }}>{["🏅","🏆"].includes(profile.rank_name) ? "🏆" : profile.points >= 3000 ? "🏆" : profile.points >= 500 ? "🌾" : "🌱"}</span>
          <div style={{ flex: 1 }}><small>나의 농부 계급</small><div style={{ fontSize: 21, fontWeight: 800 }}>{profile.rank_name}</div></div>
          <strong style={{ fontSize: 24 }}>{profile.points.toLocaleString("ko-KR")} P</strong>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginTop: 18, fontSize: 13 }}><span>{nextRank ? "다음 계급 · " + nextRank.name : "최고 계급 달성!"}</span><strong>{Math.floor(progress)}%</strong></div>
        <div role="progressbar" aria-label="다음 계급 진행률" aria-valuenow={Math.floor(progress)} style={{ height: 9, marginTop: 8, background: "#d3e5d3", borderRadius: 20, overflow: "hidden" }}><div style={{ height: "100%", width: progress + "%", background: "#39834b", borderRadius: 20 }} /></div>
        <p style={{ fontSize: 13, margin: "8px 0 0" }}>{nextRank ? (nextRank.points - profile.points).toLocaleString("ko-KR") + "P 남았어요!" : "축하합니다!"}</p>
      </div>
      <button className="primary full" style={{ marginTop: 14, minHeight: 50, borderRadius: 14, fontWeight: 800, fontSize: 16 }} type="button" onClick={checkIn} disabled={busy || checkedToday}>{busy ? "처리 중..." : checkedToday ? "✓ 오늘 출석 완료" : "✓ 오늘 출석하기 +10P"}</button>
      <p className="hint" style={{ textAlign: "center", marginTop: 8 }}>매일 출석하고 농부 계급을 올려보세요!</p>
      {attendanceOnly && notice && <p className="notice" role="status">{notice}</p>}
    </section>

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
