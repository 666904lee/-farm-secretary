import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DATASETS: Record<string, { id: string; label: string }> = {
  weekly: { id: "14862", label: "주간농사정보" },
  pesticide: { id: "14860", label: "농약등록정보" },
};

export async function GET(request: NextRequest) {
  const apiKey = process.env.RDA_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, message: "서버에 농촌진흥청 API 키가 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  const kind = request.nextUrl.searchParams.get("kind") || "weekly";
  const dataset = DATASETS[kind];
  if (!dataset) {
    return NextResponse.json(
      { ok: false, message: "지원하지 않는 데이터 종류입니다." },
      { status: 400 },
    );
  }

  const today = new Date();
  const end = today.toISOString().slice(0, 10);
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 90);
  const start = startDate.toISOString().slice(0, 10);
  const params = new URLSearchParams({
    apiKey,
    dataId: dataset.id,
    searchStartDate: "2000-01-01",
    searchEndDate: end,
    latestFirst: "true",
    pageNo: "1",
    pageSize: "50",
  });

  try {
    const response = await fetch(
      `https://adp.rda.go.kr:8090/api/dataset/data?${params.toString()}`,
      { headers: { Accept: "application/json" }, cache: "no-store" },
    );
    const raw = await response.text();
    let data: unknown;
    if (!raw.trim()) {
      return NextResponse.json(
        {
          ok: false,
          dataset: dataset.label,
          message: "농촌진흥청 서버가 응답 본문 없이 응답했습니다.",
          upstreamStatus: response.status,
          upstreamContentType: response.headers.get("content-type"),
          upstreamContentLength: response.headers.get("content-length"),
        },
        { status: 502 },
      );
    }
    try {
      data = JSON.parse(raw);
    } catch {
      data = { raw: raw.slice(0, 2000) };
    }

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, dataset: dataset.label, upstreamStatus: response.status, data },
        { status: 502 },
      );
    }

    return NextResponse.json(
      { ok: true, source: "농촌진흥청 농업기술 데이터 플랫폼", dataset: dataset.label, data },
      { headers: { "Cache-Control": "s-maxage=900, stale-while-revalidate=3600" } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, dataset: dataset.label, message: "농촌진흥청 서버에 연결하지 못했습니다." },
      { status: 502 },
    );
  }
}
