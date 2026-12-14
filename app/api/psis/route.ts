import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const PSIS_URL = "https://psis.rda.go.kr/openApi/service.do";

function decodeXml(value: string) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)));
}

function readTag(xml: string, name: string) {
  const match = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "i"));
  return match ? decodeXml(match[1].trim()) : "";
}

function parsePsisXml(xml: string) {
  const errorCode = readTag(xml, "errorCode");
  const errorMsg = readTag(xml, "errorMsg");
  if (errorCode) return { errorCode, errorMsg };

  const items = xml.split("<item>").slice(1).map((part) => {\n    const itemXml = part.split("</item>")[0];
    const item: Record<string, string> = {};
    const fields = [
      "pestiCode", "diseaseUseSeq", "cropName", "diseaseWeedName",
      "useName", "pestiKorName", "pestiBrandName", "compName",
      "pestiEngName", "regCpntQnty", "toxicName", "fishToxicGubun",
      "pestiUse", "dilutUnit", "useSuittime", "useNum",
    ];
    for (const field of fields) {
      const value = readTag(itemXml, field);
      if (value) item[field] = value;
    }
    return item;
  });

  return { totalCount: Number(readTag(xml, "totalCount") || items.length), items };
}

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
    // AA001 is the documented XML response. AA002 returns an HTML/Ajax shell.
    serviceType: "AA001",
    displayCount: "50",
    startPoint: "1",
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

  if (search.get("cropName")?.trim()) params.set("cropCheck", "Y");

  try {
    const response = await fetch(`${PSIS_URL}?${params.toString()}`, {
      headers: { Accept: "application/xml, text/xml, */*" },
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    const raw = await response.text();

    if (!response.ok) {
      return NextResponse.json(
        { ok: false, message: "농약정보 조회에 실패했습니다.", upstreamStatus: response.status },
        { status: 502 },
      );
    }

    if (!raw.trim() || !raw.includes("<")) {
      return NextResponse.json(
        { ok: false, message: "농약안전정보시스템에서 올바른 XML 응답을 받지 못했습니다.", upstreamStatus: response.status },
        { status: 502 },
      );
    }

    const data = parsePsisXml(raw);
    if ("errorCode" in data) {
      return NextResponse.json(
        { ok: false, message: data.errorMsg || "농약 API 인증 또는 요청 항목을 확인해야 합니다.", errorCode: data.errorCode },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        source: "농촌진흥청 농약안전정보시스템",
        totalCount: data.totalCount,
        items: data.items,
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
