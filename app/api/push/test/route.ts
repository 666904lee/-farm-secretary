import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const publicKey = process.env.VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!url || !anonKey || !serviceKey || !publicKey || !privateKey) {
    return NextResponse.json({ error: "서버 알림 설정이 부족합니다." }, { status: 503 });
  }
  const auth = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error: authError } = await auth.auth.getUser(token);
  if (authError || !data.user) return NextResponse.json({ error: "로그인이 만료되었습니다." }, { status: 401 });
  try {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@farm-secretary.app", publicKey, privateKey);
  } catch {
    return NextResponse.json({ error: "서버 알림 키가 올바르지 않습니다." }, { status: 503 });
  }
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: subscriptions, error } = await admin.from("farm_push_subscriptions").select("id,subscription").eq("user_id", data.user.id);
  if (error) {
    console.error("push subscription lookup failed", { code: error.code, message: error.message });
    return NextResponse.json({ error: "알림 구독 조회 실패 (오류 코드: " + (error.code || "UNKNOWN") + "). 데이터베이스 설정을 확인해 주세요." }, { status: 500 });
  }
  if (!subscriptions?.length) return NextResponse.json({ error: "등록된 기기가 없습니다. 먼저 '푸시 알림 연결하기'를 눌러 주세요." }, { status: 409 });
  let sent = 0;
  let failed = 0;
  for (const row of subscriptions) {
    try {
      await webpush.sendNotification(row.subscription, JSON.stringify({
        title: "팜비서 테스트 알림", body: "알림 발송 테스트가 완료됐어요. 🌾", url: "/", tag: "farm-test-" + Date.now()
      }));
      sent++;
    } catch (error: unknown) {
      failed++;
      const status = (error as {statusCode?:number})?.statusCode;
      if (status === 404 || status === 410) await admin.from("farm_push_subscriptions").delete().eq("id", row.id);
    }
  }
  return NextResponse.json({ ok: sent > 0, sent, failed, error: sent ? undefined : "발송에 실패했습니다. 푸시 알림을 다시 연결해 주세요." }, { status: sent ? 200 : 502 });
}
