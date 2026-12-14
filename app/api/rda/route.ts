import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DATASETS: Record<string, { label: string; collectedOn: string }> = {
  weekly: { label: "주간농사정보", collectedOn: "2026-08-10" },
  pesticide: { label: "농약등록정보", collectedOn: "2026-08-08" },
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

  // The official dataset-specific API guide documents these six parameters.
  // Its collection date is used as the initial query window to avoid empty ranges.
  const params = new URLSearchParams({
    apiKey,
    searchStartDate: dataset.collectedOn,
    searchEndDate: dataset.collectedOn,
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
          queryDate: dataset.collectedOn,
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
