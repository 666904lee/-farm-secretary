"use client";
import {useState,useEffect,useRef} from "react";
import type {FormEvent,ReactNode} from "react";
import type {User} from "@supabase/supabase-js";
import type {getSupabaseBrowserClient} from "../lib/supabase/client";
import "./market.css";
type Client=NonNullable<ReturnType<typeof getSupabaseBrowserClient>>;
const categories=["농산물 직거래","농기계 공유·임대","농작업 대행","농기계 매매","농자재 거래","구매 희망"];
const labels=["직거래","농기계 공유","작업대행","농기계 매매","농자재","삽니다"];
const label=(s:string)=>labels[categories.indexOf(s)]||s;
const statuses={available:'판매 중',reserved:'예약 중',completed:'거래 완료'} as const;
const statusLabel=(v?:string)=>statuses[v as keyof typeof statuses]||statuses.available;
type Listing={trade_status?:string;id:string;user_id:string;category:string;title:string;region:string;price:number|null;price_unit:string|null;photo_jpeg:string|null;body:string;contact:string;available_date:string|null;created_at:string;example?:number};
const empty={trade_status:"available",category:categories[0],title:"",region:"",price:"",price_unit:"",photo_jpeg:"",body:"",contact:"",available_date:""};
function example(n:number,category:number,title:string,region:string,price:number,unit:string,body:string):Listing{
 return {id:"demo"+n,user_id:"",category:categories[category],title,region,price,price_unit:unit,photo_jpeg:null,body,contact:"",available_date:null,created_at:"",example:n};
}
const examples=[
 example(0,1,"75마력 트랙터","음성군 삼성면",120000,"1일","로터리 포함 · 직접 인수"),
 example(1,0,"설향 딸기 1kg","진천군 덕산읍",18000,"1상자","농장에서 직접 수령"),
 example(2,2,"콤바인 벼 수확","음성군 금왕읍",70000,"200평","논 진입로와 작업 면적을 미리 알려 주세요."),
 example(3,1,"55마력 트랙터","진천군 이월면",90000,"1일","로터리 포함 · 운송비 별도")
];
const won=(p:number)=>p.toLocaleString("ko-KR")+"원";
function Price({row:r}:{row:Listing}){
 return <span className="mkPrice">{r.price===null?"가격 협의":won(r.price)}{r.price_unit&&<small> / {r.price_unit}</small>}</span>;
}
function Photo({row:r}:{row:Listing}){
 if(r.example!==undefined)return <span aria-label={r.title+" 예시 사진"} role="img" className="mkPic mkDemo" data-photo={r.example}/>;
 if(r.photo_jpeg?.startsWith("data:image/jpeg;base64,/9j"))return <img loading="lazy" className="mkPic" src={r.photo_jpeg} alt={r.title}/>;
 return <span className="mkPic mkBlank"><svg width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-4 3 2 4-5 5 6"/></svg>사진 없음</span>;
}
async function thumbnail(file:File){
 if(file.size>20*1024*1024||!/^image\/(jpeg|png|webp)$/i.test(file.type))throw Error("20MB 이하의 JPG, PNG, WebP 사진을 선택해 주세요.");
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  if(ctx)for(const size of [900,720,540,400]){
   const scale=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const photo=canvas.toDataURL("image/jpeg",size>=720 ? 0.81 : 0.72);
   if(photo.startsWith("data:image/jpeg;base64,/9j")&&photo.length<=100000)return photo;
  }
 }finally{URL.revokeObjectURL(url)}
 throw Error("사진을 줄이지 못했어요. 다른 사진을 선택해 주세요.");
}
function Sheet({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const el=ref.current!,before=document.body.style.overflow;
  document.body.style.overflow="hidden";el.showModal();
  return ()=>{el.close();document.body.style.overflow=before};
 },[]);
 return <dialog ref={ref} className="mkSheet" aria-label={title} onCancel={e=>{e.preventDefault();close()}}>
   <header><h2>{title}</h2><button type="button" onClick={close}>닫기</button></header>{children}
 </dialog>
}
function Comparison({rows,remove}:{rows:Listing[];remove:(r:Listing)=>void}){
 const [a,b]=rows;
 const comparable=a.price!=null&&b.price!=null&&a.category===b.category&&a.price_unit&&a.price_unit===b.price_unit;
 const delta=comparable?Math.abs(Number(a.price)-Number(b.price)):0;
 const line=(title:string,f:(r:Listing)=>ReactNode)=><div className="mkPair"><strong>{title}</strong>{rows.map(r=><div key={r.id}>{f(r)}</div>)}</div>;
 return <>
 {a.example!==undefined&&<p className="mkHint">비교 연습용 예시예요. 실제 거래할 수 없어요.</p>}
 <div className="mkPair">{rows.map(r=><div key={r.id}><Photo row={r}/><b>{r.title}</b></div>)}</div>
 {line("가격",r=><Price row={r}/>)}
 <p className="mkHint">{comparable?(delta?a.price_unit+" 기준 가격 차이는 "+won(delta)+"이에요.":a.price_unit+" 기준 가격이 같아요."):"분류와 단위가 같고 가격이 정해진 경우에만 차액을 표시해요."}</p>
 {line("지역",r=>r.region)}{line("분류",r=>r.category)}{line("거래 가능일",r=>r.available_date||"협의")}
 {line("상세 설명",r=>r.body||"설명 없음")}{a.example===undefined&&line("연락처",r=>r.contact||"미등록")}
 <div className="mkPair">{rows.map(r=><button key={r.id} onClick={()=>remove(r)} aria-label={r.title+" 비교에서 빼기"}>비교에서 빼기</button>)}</div>
 </>
}
const pageSize=12;
const defaults={category:"",region:"",search:"",order:"new"};
type View="edit"|"compare"|Listing|null;
export default function MarketHub({user,supabase}:{user:User|null;supabase:Client|null}){
 if(!user||!supabase)return <section className="panel"><p>로그인 후 이용할 수 있어요.</p><a className="loginLink" href="/login">로그인</a></section>;
 return <Market key={user.id} uid={user.id} db={supabase}/>
}
function Market({uid,db}:{uid:string;db:Client}){
 const [rows,setRows]=useState<Listing[]>([]),[selected,pick]=useState<Listing[]>([]),[view,show]=useState<View>(null);
 const [filter,setFilter]=useState(defaults),[form,setForm]=useState(empty),[edit,setEdit]=useState("");
 const [busy,setBusy]=useState(false),[notice,tell]=useState(""),[error,fail]=useState(""),[reading,read]=useState(false);
 const [loading,wait]=useState(true),[failed,setFailed]=useState(false),[demo,setDemo]=useState(false);
 const [page,setPage]=useState(0),[count,setCount]=useState(0),[revision,refresh]=useState(0);
 const results=useRef<HTMLDivElement>(null); 
 const [favorites,setFavorites]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem("mk-favorites:"+uid)||"[]").filter((x:unknown)=>typeof x==="string");}catch{return [];}});
 const [scope,setScope]=useState("all");
 function toggleFavorite(id:string){const next=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];setFavorites(next);try{localStorage.setItem("mk-favorites:"+uid,JSON.stringify(next));}catch{tell("관심 매물 설정을 기기에 저장하지 못했어요.");}if(scope==="favorites"){setPage(0);refresh(n=>n+1);}}
 
 const {category,region,search,order}=filter;
 const query=search.trim().replace(/[^가-힣ㄱ-ㅎㅏ-ㅣA-Za-z0-9\s-]/g," ").trim().split(/\s+/).filter(Boolean).slice(0,6);
 const invalid=!!search.trim()&&!query.length;
 function change(p:Partial<typeof defaults>){setFilter(f=>({...f,...p}));setPage(0);tell("")}
 function reload(){pick([]);change(defaults);setDemo(false);wait(true);refresh(n=>n+1)}
 useEffect(()=>{
  if(demo||invalid){wait(false);setFailed(false);return}
  let active=true;
  wait(true);setFailed(false);
  const timer=setTimeout(async()=>{
   try{
    let q=db.from("farm_market_listings").select("*",{count:"exact"});
    if(scope==="all")q=q.neq("trade_status","completed");if(scope==="mine")q=q.eq("user_id",uid);if(scope==="favorites")q=q.in("id",favorites.length?favorites:["00000000-0000-0000-0000-000000000000"]);if(category)q=q.eq("category",category);
    if(region)q=q.ilike("region","%"+region+"%");
    for(const s of query)q=q.or(["title","region","body","category"].map(k=>k+".ilike.%"+s+"%").join(","));
    if(order!=="new")q=q.order("price",{ascending:order==="asc",nullsFirst:false});
    const {data,count:total,error}=await q.order("created_at",{ascending:false}).order("id").range(page*pageSize,(page+1)*pageSize-1);
    if(!active)return;
    if(error||!data)throw error;
    setRows(data);setCount(total??data.length);
    if(scope==="all"&&!data.length&&!page&&!category&&!region&&!search.trim()&&!total){const check=await db.from("farm_market_listings").select("id",{count:"exact",head:true});if(active&&!check.error&&check.count===0){setDemo(true);pick([])}}
   }catch{if(active)setFailed(true)}
   finally{if(active)wait(false)}
  },search?260:0);
  return ()=>{active=false;clearTimeout(timer)};
 },[db,category,region,search,order,page,revision,demo,invalid,scope,uid,favorites]);
 const samples=examples.filter(r=>(!category||category===r.category)&&r.region.includes(region)&&query.every(k=>[r.title,r.region,r.body,r.category].some(v=>v.toLowerCase().includes(k.toLowerCase()))));
 if(order!=="new")samples.sort((a,b)=>(Number(a.price)-Number(b.price))*(order==="asc"?1:-1));
 const items=invalid?[]:demo?samples:rows,total=invalid?0:demo?samples.length:count;
 function choose(row:Listing){
  if(selected.some(r=>r.id===row.id)){pick(selected.filter(r=>r.id!==row.id));show(null)}
  else if(selected.length<2)pick([...selected,row]);
  else show("compare");
 }
 function close(){if(!busy&&!reading){fail("");show(null)}}
 function start(r?:Listing){
  setEdit(r?.id||"");fail("");tell("");
  setForm(r?{trade_status:r.trade_status||"available",category:r.category,title:r.title,region:r.region,price:r.price==null?"":String(r.price),price_unit:r.price_unit||"",photo_jpeg:r.photo_jpeg||"",body:r.body||"",contact:r.contact||"",available_date:r.available_date||""}:{...empty,category:category||categories[0],region:region==="음성"||region==="진천"?region+"군":region});
  show("edit");
 }
 async function attach(file:File){
  read(true);fail("");
  try{const photo_jpeg=await thumbnail(file);setForm(f=>({...f,photo_jpeg}))}
  catch(e){fail(e instanceof Error&&e.message.startsWith("20MB")?e.message:"사진을 읽지 못했어요. 다른 JPG, PNG, WebP 사진을 선택해 주세요.")}
  finally{read(false)}
 }
 async function save(e:FormEvent){
  e.preventDefault();if(busy||reading)return;
  const price=form.price===""?null:Number(form.price);
  if(!form.title.trim()||!form.region.trim()){fail("제목과 지역을 입력해 주세요.");return}
  if(price!==null&&(!Number.isSafeInteger(price)||price<0||price>100000000000)){fail("가격을 확인해 주세요.");return}
  const payload={...form,user_id:uid,title:form.title.trim(),region:form.region.trim(),price,price_unit:form.price_unit.trim()||null,available_date:form.available_date||null,photo_jpeg:form.photo_jpeg||null};
  setBusy(true);fail("");
  try{
   const table=db.from("farm_market_listings");
   const {data,error}=await (edit?table.update(payload).eq("id",edit).eq("user_id",uid):table.insert(payload)).select("id").single();
   if(error||!data)throw error;
   show(null);pick([]);reload();tell(edit?"매물을 수정했어요.":"매물을 등록했어요.");
  }catch{fail("저장을 확인하지 못했어요. 입력 내용은 남겨뒀어요. 다시 등록하기 전에 목록을 확인해 주세요.")}
  finally{setBusy(false)}
 }
 async function remove(r:Listing){
  if(busy||!window.confirm("‘"+r.title+"’ 매물을 삭제할까요?"))return;
  setBusy(true);
  try{
   const {error}=await db.from("farm_market_listings").delete().eq("id",r.id).eq("user_id",uid).select("id").single();
   if(error)throw error;
   show(null);pick([]);reload();tell("삭제했어요.");
  }catch{fail("삭제를 확인하지 못했어요. 장터를 새로고침해 주세요.")}
  finally{setBusy(false)}
 }
 const isPicked=(r:Listing)=>selected.some(x=>x.id===r.id);
 const move=(by:number)=>{setPage(page+by);results.current?.scrollIntoView({block:"start"})};
 const props=(key:keyof typeof empty)=>({value:form[key],onChange:(e:{target:{value:string}})=>setForm({...form,[key]:e.target.value})});
 const group=["",categories[1],categories[0],categories[2]];
 return <section className="mk">
  <div className="mkFind">
   <div className="mkSearch"><svg width="22" height="22" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
   <input type="search" maxLength={60} value={search} aria-label="장터 검색" placeholder="품목이나 동네 검색" onChange={e=>change({search:e.target.value})}/></div>
   <button className="mkSolid" onClick={()=>start()}>＋ 등록</button>
   <div className="mkFilters">
    <select aria-label="지역" value={region} onChange={e=>change({region:e.target.value})}><option value="">전체 지역</option><option value="음성">음성군</option><option value="진천">진천군</option>{["충북","충남","경기","강원","경북","경남","전북","전남","제주","서울","인천","대전","세종","광주","대구","울산","부산"].map(v=><option key={v} value={v}>{v}</option>)}</select>
    <select aria-label="장터 분류" value={category} onChange={e=>change({category:e.target.value})}><option value="">전체 분류</option>{categories.map(c=><option key={c} value={c}>{c}</option>)}</select>
   </div>
  </div>
  <div className="mkChips">{[["all","전체 매물"],["favorites","♡ 관심 매물"],["mine","내 매물"]].map(([v,t])=><button key={v} aria-pressed={scope===v} onClick={()=>{setScope(v);setDemo(false);setPage(0);pick([]);}}>{t}</button>)}</div><div className="mkChips">{group.map(c=><button key={c} aria-pressed={category===c} onClick={()=>change({category:c})}>{label(c)||"전체"}</button>)}</div>
  {notice&&<p role="status" className="mkHint">{notice}</p>}
  {demo&&<div className="mkExplain"><span>첫 매물 등록 전까지 <b>예시</b>가 보여요.</span><button onClick={()=>{pick([]);reload()}}>새로고침</button></div>}
  <div className="mkHead" ref={results}><b role="status">{loading?"불러오는 중…":failed?"조회 실패":(demo?"예시 ":"매물 ")+total+"건"}</b>
    <select aria-label="정렬" value={order} onChange={e=>change({order:e.target.value})}><option value="new">최신순</option><option value="asc">낮은 가격순</option><option value="desc">높은 가격순</option></select>
  </div>
  {!loading&&(failed?<div className="mkEmpty">장터를 불러오지 못했어요.<button onClick={reload}>다시 시도</button></div>:items.length===0?<div className="mkEmpty">{invalid?"한글, 영문, 숫자로 검색해 주세요.":"조건에 맞는 매물이 없어요."}<button onClick={()=>change(defaults)}>검색 초기화</button></div>:
  <div className="mkGrid">{items.map(r=><article key={r.id}>
   <button className="mkItem" onClick={()=>show(r)} aria-label={r.title+" 상세 보기"}>
    <Photo row={r}/>
    <span className="mkInfo"><span className="mkTag">{r.example!==undefined?"예시 · ":""}{label(r.category)} · {statusLabel(r.trade_status)}</span>
    <b>{r.title}</b><Price row={r}/><span className="mkPlace">{r.region}</span></span>
   </button>
   <div className="mkFoot">{r.example===undefined&&<button aria-pressed={favorites.includes(r.id)} onClick={()=>toggleFavorite(r.id)}>{favorites.includes(r.id)?"♥ 찜":"♡ 찜"}</button>}<button className="mkCheck" onClick={()=>choose(r)} aria-label={r.title+" 비교 선택"} aria-pressed={isPicked(r)} disabled={selected.length===2&&!isPicked(r)}>{isPicked(r)?"✓ 선택됨":"＋ 비교"}</button><button onClick={()=>show(r)}>상세 보기 ›</button></div>
  </article>)}</div>)}
  {!loading&&!failed&&total>pageSize&&<div className="mkHead"><button disabled={!page} onClick={()=>move(-1)}>이전</button>{page+1} / {Math.ceil(total/pageSize)}<button disabled={(page+1)*pageSize>=total} onClick={()=>move(1)}>다음</button></div>}
  <p className="mkSafety">거래 전 실물과 조건을 확인하고 선입금에 주의하세요.</p>
  {selected.length>0&&<div className="mkTray">
   {selected.length===1?<span><b>{selected[0].title}</b>하나 더 골라 주세요</span>:<button className="mkSolid" onClick={()=>show("compare")}>2건 비교하기</button>}
   <button onClick={()=>pick([])}>선택 해제</button>
  </div>}
  {view==="compare"&&selected.length===2&&<Sheet title="선택한 매물 비교" close={close}><Comparison rows={selected} remove={choose}/></Sheet>}
  {view&&typeof view==="object"&&<Sheet title={demo?"예시 매물":"매물 상세"} close={close}>
   <Photo row={view}/><p className="mkPlace">{view.category} · {view.region}</p>
   <h3>{view.title}</h3><p>{statusLabel(view.trade_status)}</p><Price row={view}/>
   <p style={{whiteSpace:"pre-wrap"}}>{view.body}</p>
   <p>거래 가능일　{view.available_date||"협의"}</p>
   {view.example!==undefined?<p className="mkHint">연습용 예시로 실제 거래할 수 없어요.</p>:<>
    <p>연락처　{view.contact||"미등록"}</p>{/^(?:\+82|0)[0-9\s-]{8,15}$/.test(view.contact.trim())&&<a className="mkSolid" href={"tel:"+view.contact.replace(/[^+0-9]/g,"")}>전화 문의하기</a>}<p className="mkPlace">{new Date(view.created_at).toLocaleDateString("ko-KR")} 등록</p></>}
   {error&&<p role="alert">{error}</p>}
   <div className="mkBtns"><button className="mkSolid" disabled={busy||(selected.length===2&&!isPicked(view))} onClick={()=>{choose(view);show(null)}}>{isPicked(view)?"비교 해제":"비교에 추가"}</button>
    {view.user_id===uid&&<><button disabled={busy} onClick={()=>start(view)}>수정</button><button disabled={busy} className="mkRed" onClick={()=>void remove(view)}>삭제</button></>}
   </div>
  </Sheet>}
  {view==="edit"&&<Sheet title={edit?"매물 수정":"새 매물 등록"} close={close}>
   <form onSubmit={save}>
    <fieldset disabled={busy}>
    <label>분류<select {...props("category")}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
    <label>거래 상태<select {...props("trade_status")}>{Object.entries(statuses).map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label>
    <label>제목<input required maxLength={100} placeholder="예) 75마력 트랙터 대여" {...props("title")}/></label>
    <label>지역<input required maxLength={100} placeholder="예) 충북 음성군 삼성면" {...props("region")}/></label>
    <label>사진 한 장 (선택)<input type="file" disabled={reading} accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void attach(file)}}/></label>
    {reading&&<span role="status">사진을 줄이고 있어요…</span>}
    {form.photo_jpeg&&<div className="mkPhoto"><img alt="등록할 사진" src={form.photo_jpeg}/><button type="button" disabled={reading} onClick={()=>setForm({...form,photo_jpeg:""})}>사진 빼기</button></div>}
    <label>가격 (원)<input type="number" inputMode="numeric" placeholder="비워두면 가격 협의" min="0" max="100000000000" {...props("price")}/></label>
    <label>가격 단위<input maxLength={18} list="mkUnits" placeholder="예) 1일, 1상자, 200평" {...props("price_unit")}/></label>
    <datalist id="mkUnits">{["1일","1시간","1상자","1kg","1포대","200평","1회","1대"].map(u=><option key={u} value={u}/>)}</datalist>
    <label>거래 가능일 (선택)<input type="date" {...props("available_date")}/></label>
    <label>상세 설명<textarea rows={4} maxLength={3000} {...props("body")}/></label>
    <label>연락처 (선택)<input maxLength={100} {...props("contact")}/></label>
    <small>사진과 연락처를 포함한 매물 정보는 로그인한 회원에게 공개돼요.</small>
    </fieldset>
    <div className="mkSave">{error&&<p role="alert">{error}</p>}
    <div className="mkBtns"><button type="button" disabled={busy||reading} onClick={close}>취소</button><button className="mkSolid" type="submit" disabled={busy||reading}>{busy?"저장 중…":edit?"수정 저장":"매물 등록"}</button></div></div>
   </form>
  </Sheet>}
 </section>
}
