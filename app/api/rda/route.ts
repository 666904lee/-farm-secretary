import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DATASETS: Record<string, { label: string }> = {
  weekly: { label: "주간농사정보" },
  pesticide: { label: "농약등록정보" },
};

function validDate(value: string | null): value is string {
  return !!value && /^\\d{4}-\\d{2}-\\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value));
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.RDA_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, message: "서버에 농촌진흥청 API 키가 설정되지 않았습니다." },
      { status: 500 },
    );
  }

  const search = request.nextUrl.searchParams;
  const kind = search.get("kind") || "weekly";
  const dataset = DATASETS[kind];
  if (!dataset) {
    return NextResponse.json(
      { ok: false, message: "지원하지 않는 데이터 종류입니다." },
      { status: 400 },
    );
  }

  // Search a broad date window by default; optional dates allow safe diagnostics.
  const startDate = search.get("from") || "2000-01-01";
  const endDate = search.get("to") || "2026-12-31";
  if (!validDate(startDate) || !validDate(endDate) || startDate > endDate) {
    return NextResponse.json(
      { ok: false, message: "조회 날짜는 YYYY-MM-DD 형식이며 시작일은 종료일보다 빠르거나 같아야 합니다." },
      { status: 400 },
    );
  }

  const params = new URLSearchParams({
    apiKey,
    searchStartDate: startDate,
    searchEndDate: endDate,
    latestFirst: "true",
    pageNo: "1",
    pageSize: "100",
  });

  try {
    const response = await fetch(
      `https://adp.rda.go.kr:8090/api/dataset/data?${params.toString()}`,
      { headers: { Accept: "application/json" }, cache: "no-store" },
    );
    const raw = await response.text();

    if (!raw.trim()) {
      return NextResponse.json(
        {
          ok: false,
          dataset: dataset.label,
          message: "농촌진흥청에서 조회된 데이터가 없습니다.",
          upstreamStatus: response.status,
          queryRange: { from: startDate, to: endDate },
        },
        { status: response.status === 204 ? 404 : 502 },
      );
    }

    let data: unknown;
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
      {
        ok: true,
        source: "농촌진흥청 농업기술 데이터 플랫폼",
        dataset: dataset.label,
        queryRange: { from: startDate, to: endDate },
        data,
      },
      { headers: { "Cache-Control": "s-maxage=900, stale-while-revalidate=3600" } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, dataset: dataset.label, message: "농촌진흥청 서버에 연결하지 못했습니다." },
      { status: 502 },
    );
  }
}
