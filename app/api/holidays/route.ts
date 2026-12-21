import { NextResponse } from "next/server";
function fallback(year:string){
 if(year!=="2027") return NextResponse.json({error:"Holiday service unavailable"},{status:502});
 return NextResponse.json({source:"fallback",holidays:{"01-01":"신정","02-05":"설 연휴","02-06":"설날","02-07":"설 연휴","02-08":"대체공휴일","03-01":"삼일절","05-05":"어린이날","05-13":"부처님오신날","06-06":"현충일","08-15":"광복절","08-16":"대체공휴일","09-14":"추석 연휴","09-15":"추석","09-16":"추석 연휴","10-03":"개천절","10-04":"대체공휴일","10-09":"한글날","10-11":"대체공휴일","12-25":"성탄절","12-27":"대체공휴일"}},{headers:{"Cache-Control":"no-store"}});
}
export async function GET(request: Request) {
 const year=new URL(request.url).searchParams.get("year")||"";
 if(!/^20\d{2}$/.test(year)) return NextResponse.json({error:"Invalid year"},{status:400});
 const key=process.env.HOLIDAY_API_KEY;
 if(!key) return fallback(year);
 try {
 const url=new URL("https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo");
 url.search=new URLSearchParams({serviceKey:key,solYear:year,numOfRows:"100",pageNo:"1",_type:"json"}).toString();
 const res=await fetch(url,{next:{revalidate:86400}});
 if(!res.ok) return fallback(year);
 const rawText=await res.text();
 let data;try{data=JSON.parse(rawText)}catch{const code=rawText.match(/<returnReasonCode>(\d+)<\/returnReasonCode>/)?.[1]||rawText.match(/<resultCode>(\d+)<\/resultCode>/)?.[1];return fallback(year);}
 const body=data?.response?.body;
 if(!["00","0"].includes(String(data?.response?.header?.resultCode))||!body) return fallback(year);
 const raw=body.items?.item;
 const items=Array.isArray(raw)?raw:raw?[raw]:[];
 if(Number(body.totalCount)>items.length) throw new Error("incomplete");
 const holidays:Record<string,string>={};
 for(const item of items){const d=String(item.locdate);if(/^\d{8}$/.test(d)&&item.isHoliday==="Y") holidays[d.slice(4,6)+"-"+d.slice(6)]=String(item.dateName);}
 return NextResponse.json({holidays},{headers:{"Cache-Control":"public, s-maxage=86400, stale-while-revalidate=3600"}});
 }catch{return NextResponse.json({error:"Holiday service unavailable"},{status:502});}
}
