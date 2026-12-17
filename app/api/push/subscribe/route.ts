import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anonKey || !serviceKey) {
    return NextResponse.json({ error: "서버의 Supabase 관리자 설정이 아직 완료되지 않았습니다." }, { status: 503 });
  }

  const authClient = createClient(url, anonKey, { auth: { persistSession: false } });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return NextResponse.json({ error: "로그인을 확인할 수 없습니다." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const subscription = body?.subscription;
  if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
    return NextResponse.json({ error: "올바른 알림 구독 정보가 아닙니다." }, { status: 400 });
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await admin.from("farm_push_subscriptions").upsert({
    user_id: authData.user.id,
    endpoint: subscription.endpoint,
    subscription,
    updated_at: new Date().toISOString(),
  }, { onConflict: "endpoint" });

  if (error) {
    // Expose only the database error code, never connection details or secrets.
    console.error("push subscription upsert failed", { code: error.code, message: error.message });
    return NextResponse.json({ error: "알림 구독 저장에 실패했습니다. 오류 코드: " + (error.code || "UNKNOWN") }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
