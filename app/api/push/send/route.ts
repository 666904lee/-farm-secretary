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
  // The browser and server use the same VAPID public key.
  const publicKey = process.env.VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:admin@farm-secretary.app";
  if (!url || !serviceKey || !publicKey || !privateKey) {
    return NextResponse.json({ error: "푸시 발송 환경변수가 설정되지 않았습니다." }, { status: 503 });
  }

  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);
  } catch {
    return NextResponse.json({ error: "VAPID 키 설정을 확인해 주세요." }, { status: 503 });
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  // Use the farm’s local calendar date, including when the cron is delayed.
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const localTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
  const { data: tasks, error: taskError } = await admin
    .from("farm_tasks")
    .select("id,user_id,title,due_date,category,memo,reminder_time")
    .eq("completed", false)
    .lte("due_date", today)
    .or(`due_date.lt.${today},and(due_date.eq.${today},reminder_time.lte.${localTime}:59),and(due_date.eq.${today},reminder_time.is.null)`)
    .limit(500);
  if (taskError) return NextResponse.json({ error: "작업 일정을 불러오지 못했습니다." }, { status: 500 });

  let sent = 0;
  let failed = 0;
  for (const task of tasks || []) {
    const repeat = /^\[repeat:(daily|weekly|monthly|yearly)\]/.exec(task.memo || "")?.[1];
    if (repeat) {
      const start = new Date(task.due_date+"T00:00:00Z"), now = new Date(today+"T00:00:00Z");
      const days = Math.round((now.getTime()-start.getTime())/86400000);
      const last = new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+1,0)).getUTCDate();
      const matchingDay = now.getUTCDate()===Math.min(start.getUTCDate(),last);
      if(days<0 || (repeat==="weekly"&&days%7!==0) || (repeat==="monthly"&&!matchingDay) || (repeat==="yearly"&&(!matchingDay||now.getUTCMonth()!==start.getUTCMonth())))continue;
      if(localTime < (task.reminder_time?.slice(0,5)||"09:00"))continue;
    }
    if (task.memo === "[weekly-feed-monday]" && (new Date(today+"T00:00:00Z").getUTCDay() !== 1 || localTime < "09:00")) continue;
    if (!task.reminder_time && localTime < "09:00") continue;
    if (task.due_date === today && task.reminder_time && task.reminder_time.slice(0,5) > localTime) continue;
    // One delivery record represents the task notification for this user/day.
    const { data: existing, error: logError } = await admin
      .from("farm_push_delivery_log")
      .select("id")
      .eq("user_id", task.user_id)
      .eq("task_id", task.id)
      .eq("due_date", today)
      .maybeSingle();
    if (logError) { failed++; continue; }
    if (existing) continue;

    const { data: subscriptions, error: subError } = await admin
      .from("farm_push_subscriptions")
      .select("id,subscription")
      .eq("user_id", task.user_id);
    if (subError) { failed++; continue; }

    let delivered = false;
    for (const row of subscriptions || []) {
      try {
        await webpush.sendNotification(row.subscription, JSON.stringify({
          title: task.memo === "[weekly-feed-monday]" ? "팜비서 정기 사료 주문" : repeat ? "팜비서 반복 일정" : task.due_date < today ? "팜비서 미완료 일정" : "팜비서 오늘 일정",
          body: task.title + (task.category ? " · " + task.category : ""),
          url: "/",
          tag: "farm-task-" + task.id,
        }));
        delivered = true;
        sent++;
      } catch (error: any) {
        failed++;
        if (error?.statusCode === 404 || error?.statusCode === 410) {
          await admin.from("farm_push_subscriptions").delete().eq("id", row.id);
        }
      }
    }

    // Write once after attempting every device, so all registered devices can receive it.
    if (delivered) {
      const { error: insertError } = await admin.from("farm_push_delivery_log").insert({
        user_id: task.user_id, task_id: task.id, due_date: today,
      });
      if (insertError) failed++;
    }
  }

  return NextResponse.json({ ok: true, sent, failed, tasks: tasks?.length || 0 });
}
