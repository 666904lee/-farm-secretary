import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const PSIS_URL = "http://psis.rda.go.kr/openApi/service.do";

export async function GET(request: NextRequest) {
  // Prefer a dedicated PSIS key, but try the already-configured RDA key if needed.
  const apiKey = process.env.PSIS_API_KEY || process.env.RDA_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, message: "농촌진흥청 API 인증키가 서버에 등록되지 않았습니다." },
      { status: 503 },
    );
  }

  const search = request.nextUrl.searchParams;
  const params = new URLSearchParams({
    apiKey,
    serviceCode: "SVC01",
    serviceType: "AA002",
  });

  for (const name of [
    "cropName",
    "diseaseWeedName",
    "pestiKorName",
    "pestiBrandName",
    "compName",
  ]) {
    const value = search.get(name)?.trim();
    if (value) params.set(name, value);
  }

  try {
    const response = await fetch(`${PSIS_URL}?${params.toString()}`, {
      headers: { Accept: "application/json, text/plain, */*" },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const raw = await response.text();

    if (!raw.trim()) {
      return NextResponse.json(
        {
          ok: false,
          message: "농약안전정보시스템에서 빈 응답을 받았습니다.",
          upstreamStatus: response.status,
        },
        { status: 502 },
      );
    }

    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      data = { raw: raw.slice(0, 4000) };
    }

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, message: "농약정보 조회에 실패했습니다.", upstreamStatus: response.status, data },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        source: "농촌진흥청 농약안전정보시스템",
        data,
      },
      { headers: { "Cache-Control": "s-maxage=900, stale-while-revalidate=3600" } },
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: "농약안전정보시스템에 연결하지 못했습니다." },
      { status: 502 },
    );
  }
}
