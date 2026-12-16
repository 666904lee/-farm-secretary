import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "허용되지 않은 요청입니다." }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:admin@farm-secretary.app";
  if (!url || !serviceKey || !publicKey || !privateKey) {
    return NextResponse.json({ error: "푸시 발송 환경변수가 설정되지 않았습니다." }, { status: 503 });
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const today = new Date().toISOString().slice(0, 10);
  const { data: tasks, error: taskError } = await admin
    .from("farm_tasks")
    .select("id,user_id,title,due_date,category,memo")
    .eq("completed", false)
    .lte("due_date", today)
    .limit(500);
  if (taskError) return NextResponse.json({ error: "작업 일정을 불러오지 못했습니다." }, { status: 500 });

  let sent = 0;
  let failed = 0;
  for (const task of tasks || []) {
    const { data: subscriptions, error: subError } = await admin
      .from("farm_push_subscriptions")
      .select("id,subscription")
      .eq("user_id", task.user_id);
    if (subError) { failed++; continue; }

    for (const row of subscriptions || []) {
      const { data: existing } = await admin
        .from("farm_push_delivery_log")
        .select("id")
        .eq("user_id", task.user_id)
        .eq("task_id", task.id)
        .eq("due_date", today)
        .maybeSingle();
      if (existing) continue;

      try {
        await webpush.sendNotification(row.subscription, JSON.stringify({
          title: task.due_date < today ? "팜비서 미완료 작업" : "팜비서 오늘 작업",
          body: task.title + (task.category ? " · " + task.category : ""),
          url: "/",
          tag: "farm-task-" + task.id,
        }));
        await admin.from("farm_push_delivery_log").insert({
          user_id: task.user_id, task_id: task.id, due_date: today,
        });
        sent++;
      } catch (error: any) {
        failed++;
        if (error?.statusCode === 404 || error?.statusCode === 410) {
          await admin.from("farm_push_subscriptions").delete().eq("id", row.id);
        }
      }
    }
  }

  return NextResponse.json({ ok: true, sent, failed, tasks: tasks?.length || 0 });
}
