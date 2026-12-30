import {NextResponse} from "next/server";
export async function GET(request:Request){
 const year=new URL(request.url).searchParams.get("year")||"";
 if(!/^20\d{2}$/.test(year))return NextResponse.json({error:"Invalid year"},{status:400});
 const key=process.env.HOLIDAY_API_KEY;
 if(!key)return NextResponse.json({error:"Service unavailable"},{status:503});
 try{
 const url=new URL("https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/get24DivisionsInfo");
 url.search=new URLSearchParams({serviceKey:key,solYear:year,numOfRows:"100",pageNo:"1",_type:"json"}).toString();
 const res=await fetch(url,{next:{revalidate:86400}});
 if(!res.ok)throw Error();
 const data=await res.json();
 const raw=data?.response?.body?.items?.item;
 const items=Array.isArray(raw)?raw:raw?[raw]:[];
 const terms:Record<string,string>={};
 for(const item of items){const d=String(item.locdate);if(/^\d{8}$/.test(d))terms[d.slice(0,4)+"-"+d.slice(4,6)+"-"+d.slice(6)]=String(item.dateName);}
 if(Object.keys(terms).length!==24)throw Error();
 return NextResponse.json({terms},{headers:{"Cache-Control":"public, s-maxage=86400"}});
 }catch{return NextResponse.json({error:"Solar term service unavailable"},{status:502});}
}
