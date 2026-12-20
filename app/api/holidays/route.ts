import { NextResponse } from "next/server";
export async function GET(request: Request) {
 const year=new URL(request.url).searchParams.get("year")||"";
 if(!/^20\d{2}$/.test(year)) return NextResponse.json({error:"Invalid year"},{status:400});
 const key=process.env.HOLIDAY_API_KEY;
 if(!key) return NextResponse.json({error:"Holiday service not configured"},{status:503});
 try {
 const url=new URL("https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo");
 url.search=new URLSearchParams({serviceKey:key,solYear:year,numOfRows:"100",pageNo:"1",_type:"json"}).toString();
 const res=await fetch(url,{next:{revalidate:86400}});
 if(!res.ok) return NextResponse.json({error:"Holiday upstream HTTP error",upstreamStatus:res.status},{status:502});
 const rawText=await res.text();
 let data;try{data=JSON.parse(rawText)}catch{const code=rawText.match(/<returnReasonCode>(\d+)<\/returnReasonCode>/)?.[1]||rawText.match(/<resultCode>(\d+)<\/resultCode>/)?.[1];return NextResponse.json({error:"Holiday upstream non-JSON response",upstreamCode:code||"unknown"},{status:502});}
 const body=data?.response?.body;
 if(!["00","0"].includes(String(data?.response?.header?.resultCode))||!body) return NextResponse.json({error:"Holiday upstream rejected request",upstreamCode:String(data?.response?.header?.resultCode||"unknown").replace(/[^0-9]/g,"").slice(0,8)||"unknown"},{status:502});
 const raw=body.items?.item;
 const items=Array.isArray(raw)?raw:raw?[raw]:[];
 if(Number(body.totalCount)>items.length) throw new Error("incomplete");
 const holidays:Record<string,string>={};
 for(const item of items){const d=String(item.locdate);if(/^\d{8}$/.test(d)&&item.isHoliday==="Y") holidays[d.slice(4,6)+"-"+d.slice(6)]=String(item.dateName);}
 return NextResponse.json({holidays},{headers:{"Cache-Control":"public, s-maxage=86400, stale-while-revalidate=3600"}});
 }catch{return NextResponse.json({error:"Holiday service unavailable"},{status:502});}
}
