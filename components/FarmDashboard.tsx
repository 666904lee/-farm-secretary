"use client";
import {useState} from "react";
import type {ReactNode} from "react";

type Task={id:string|number;title:string;category:string;dueDate:string;reminderTime?:string;completed:boolean;memo:string};
type Purchase={date:string;memo:string;amount:number};
type Jump=(page:string,anchor?:string)=>void;
type Skin={photo:string;shade:number;color:string;sections:string[]};
const lines={
  home:"M3 10 12 2l9 8v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1Z",
  calendar:"M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M7 3v4M17 3v4M7 14h.2M12 14h.2M17 14h.2M7 17h.2M12 17h.2",
  feed:"M19 8V4H5a2 2 0 0 0 0 4h15q1 0 1 1v10q0 2-2 2H5q-2 0-2-2V6M21 12h-5a2.5 2.5 0 0 0 0 5h5M17 14.5h.1",
  market:"M2 10l2-6h16l2 6a3.4 3.4 0 0 1-6.7 0 3.3 3.3 0 0 1-6.6 0A3.4 3.4 0 0 1 2 10ZM4 14v7h16v-7M10 21v-5h4v5M9 4l-.3 6M15 4l.3 6",
  people:"M15 21v-2a6 6 0 0 0-12 0v2M9 3a4 4 0 1 0 .1 0M16 4a4 4 0 0 1 0 7M18 14q4 1 4 7",
  pin:"M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0M12 7a3 3 0 1 0 .1 0",
  bell:"M5 10a7 7 0 0 1 14 0q0 5 2 7H3q2-2 2-7M10 20q2 3 4 0",
  plus:"M12 4v16M4 12h16",next:"m9 6 6 6-6 6",prev:"m15 6-6 6 6 6",down:"m6 9 6 6 6-6",
  camera:"M3 7h4l2-3h6l2 3h4q1 0 1 2v10q0 1-2 1H4q-2 0-2-2V9q0-2 1-2ZM12 10a3.5 3.5 0 1 0 .1 0",
  check:"m5 12 5 5 9-10",calc:"M5 2h14v20H5ZM9 6h6M9 11h.1M15 11h.1M9 15h.1M15 15h.1M9 18h.1M15 18h.1",
  menu:"M3 6h18M3 12h18M3 18h18"
};
function Icon({name,size=22}:{name:keyof typeof lines;size?:number}){
 return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={lines[name]}/></svg>;
}
function Farmer(){
 return <svg width="39" height="39" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="23" fill="#e2efdc"/><path d="M6 46Q10 33 23 33T40 46" fill="#287950"/><path d="M17 35L23 42L29 35" fill="white"/><rect x="11" y="12" width="24" height="24" rx="11" fill="#583c22"/><rect x="13" y="16" width="20" height="20" rx="10" fill="#ffd4a4"/><path d="M12 18Q13 6 20 6H26Q33 6 34 18" fill="#f7bc52"/><path d="M13 15H33" stroke="#996330" strokeWidth="3"/><ellipse cx="23" cy="19" rx="18" ry="3" fill="#eaa63a"/><circle cx="19" cy="25" r="1.3"/><circle cx="27" cy="25" r="1.3"/><path d="M20 29Q23 32 26 29" fill="none" stroke="#843a28" strokeWidth="1.4" strokeLinecap="round"/></svg>;
}
export function FarmLogo(){return <span className="fb-logo"><img alt="" src="/farm-leaf.svg" width="35" height="35"/>팜비서</span>}
const nav=[["홈","홈","home"],["농사 일정","작업일정","calendar"],["사료비 관리","사료비 관리","feed"],["통합장터","장터","market"],["커뮤니티","커뮤니티","people"]] as const;
export function FarmBar({tab,jump,region,alert,menuOpen,menu,settings,children,avatar}:{tab:string;jump:Jump;region:string;alert:boolean;menuOpen:boolean;menu:()=>void;settings:()=>void;children:ReactNode;avatar?:string}){
 const place=region.match(/음성군|진천군/)?.[0]||region.match(/[가-힣]+[군구시](?=\s|$)/)?.[0]||region||"내 농장";
 return <>
 <header className="fb-bar">
   <button className="fb-btn" onClick={()=>jump("홈")} aria-label="팜비서 홈"><FarmLogo/></button>
   <nav className="fb-tabs" aria-label="주요 메뉴">{nav.map(([label,id,icon])=><button className="fb-btn" aria-current={tab===id?"page":undefined} key={id} onClick={()=>jump(id)}><Icon name={icon}/>{label}</button>)}</nav>
   <div className="fb-tools">
    <button className="fb-btn fb-region" onClick={()=>jump("홈","farm-profile")} title={region||"내 농장"} aria-label="농장 정보 등록·수정"><Icon name="pin" size={18}/><span>{place}</span><Icon name="down" size={15}/></button>
    <button className="fb-btn fb-bell" aria-label="작업 알림" onClick={()=>jump("홈","farm-alerts")}><Icon name="bell" size={23}/>{alert&&<i/>}</button>
    <button aria-expanded={menuOpen} aria-label="내 계정 및 전체 메뉴" className="fb-btn fb-avatar" onClick={menu}>
     <Farmer/>{avatar&&/^https:\/\//i.test(avatar)&&<img src={avatar} alt="" referrerPolicy="no-referrer" onError={e=>e.currentTarget.hidden=true}/>}
    </button>
   </div>
 </header>
 {menuOpen&&<section className="fb-card fb-menu" aria-label="전체 메뉴"><div className="fb-heading"><h2>전체 메뉴</h2><button className="fb-btn" onClick={menu}>닫기</button></div>{children}<button className="fb-btn fb-soft" onClick={settings}><Icon name="camera"/>테마 꾸미기</button></section>}
 {tab!=="홈"&&!menuOpen&&<div className="fb-heading fb-sub"><b>{nav.find(n=>n[1]===tab)?.[0]||tab}</b><button className="fb-btn" onClick={menu}><Icon name="menu" size={19}/>전체 메뉴</button></div>}
 </>;
}
const week="일월화수목금토";
const dayIndex=(s:string)=>new Date(s+"T00:00:00Z").getUTCDay();
const shift=(s:string,d:number)=>new Date(Date.parse(s+"T00:00:00Z")+86400000*d).toISOString().slice(0,10);
const label=(s:string)=>Number(s.slice(5,7))+"월 "+Number(s.slice(-2))+"일";
const format=(v:number)=>Math.round(v).toLocaleString("ko-KR");
function WorkRow({task,toggle,late}:{task:Task;toggle:(x:Task)=>void;late?:boolean}){
 const type=task.title.match(/수확|파종|비료|제초|방제|모내기|사료|웃거름|밑거름/)?.[0]||task.category;
 const tone=/비료|거름|방제/.test(type)?"sky":/수확|한우|사료/.test(type)?"sun":"leaf";
 return <div className="fb-row">
   <button type="button" className="fb-btn fb-tick" aria-label={task.title+" 완료"} aria-pressed={task.completed} onClick={()=>toggle(task)}><i>{task.completed&&<Icon name="check" size={16}/>}</i></button>
   <details><summary><span className={"fb-chip "+tone}>{type}</span><b>{task.title}</b><time>{late?label(task.dueDate):task.reminderTime?.slice(0,5)||"시간 미정"}</time></summary>
   <p>{task.category} · {task.dueDate} {task.reminderTime?.slice(0,5)}{task.memo&&" · "+task.memo}</p></details>
 </div>
}
function Schedule({today,tasks,jump,add,toggle}:{today:string;tasks:Task[];jump:Jump;add:(day:string)=>void;toggle:(x:Task)=>void}){
 const [date,select]=useState(today);
 const start=shift(date,-dayIndex(date));
 const rows=tasks.filter(t=>t.dueDate===date).sort((a,b)=>(a.reminderTime||"99").localeCompare(b.reminderTime||"99"));
 const late=tasks.filter(t=>!t.completed&&t.dueDate<today).sort((a,b)=>a.dueDate.localeCompare(b.dueDate));
 return <section className="fb-card">
  <div className="fb-heading"><h2><Icon name="calendar"/>농사 일정</h2><button className="fb-btn" onClick={()=>jump("작업일정","task-list")}>전체 보기<Icon name="next" size={16}/></button></div>
  <div className="fb-week"><button className="fb-btn" aria-label="이전 주" onClick={()=>select(shift(date,-7))}><Icon name="prev" size={18}/></button>
   {week.split("").map((w,i)=>{const d=shift(start,i);return <button key={d} className="fb-btn fb-day" aria-pressed={d===date} aria-label={label(d)+" "+w+"요일"} onClick={()=>select(d)}><span>{w}</span><b>{Number(d.slice(-2))}</b>{tasks.some(t=>t.dueDate===d&&!t.completed)&&<i/>}</button>})}
   <button className="fb-btn" aria-label="다음 주" onClick={()=>select(shift(date,7))}><Icon name="next" size={18}/></button>
  </div>
  {date!==today&&<div className="fb-heading"><button className="fb-btn" onClick={()=>add(date)}><Icon name="plus" size={18}/>{label(date)} 일정 추가</button><button className="fb-btn" onClick={()=>select(today)}>오늘로</button></div>}
  {rows.map(t=><WorkRow key={t.id} task={t} toggle={toggle}/>)}
  {!rows.length&&<button className="fb-btn fb-empty" onClick={()=>add(date)}><Icon name="plus" size={18}/>{label(date)} 첫 일정 등록</button>}
  {late.length>0&&<details className="fb-late"><summary>기한이 지난 작업 {late.length}건</summary>{late.map(t=><WorkRow key={t.id} task={t} toggle={toggle} late/>)}</details>}
 </section>
}
function FeedSummary({purchases,month,total,jump}:{purchases:Purchase[];month:string;total:number;jump:Jump}){
 const rows=purchases.filter(t=>t.date.startsWith(month)).sort((a,b)=>a.date.localeCompare(b.date));
 let bags=0,cost=0,bulk=0;
 for(const row of rows){
  try{
   const data=JSON.parse(row.memo.slice(5));
   if(Number(data.bags)>0){
    if(data.bulk)bulk+=Number(data.bags);
    else {bags+=Number(data.bags);cost+=Number(row.amount)}
   }
  }catch{/* Older entries without quantities only contribute to the total. */}
 }
 const recent=rows.slice(-8).map(x=>Number(x.amount)||0);
 const max=Math.max(1,...recent);
 const path=recent.length>1?recent.map((v,i)=>(i?"L":"M")+(3+154*i/(recent.length-1))+" "+(66-60*v/max)).join(" "):"";
 return <section className="fb-card fb-feed">
  <div className="fb-heading"><h2><Icon name="feed"/>사료비 관리</h2><button className="fb-btn" onClick={()=>jump("사료비 관리","feed-history")}>내역 보기<Icon name="next" size={16}/></button></div>
  <div className="fb-cost"><div>이번 달 총 구매비용<strong>{format(total)}원</strong></div>
   {path&&<svg viewBox="0 0 160 72" role="img" aria-label="최근 사료 구매 금액 추이"><defs><linearGradient id="fb-amount" x2="0" y2="1"><stop stopColor="#2baf6b" stopOpacity=".26"/><stop offset="1" stopColor="#2baf6b" stopOpacity="0"/></linearGradient></defs><path d={path+"V72H3Z"} fill="url(#fb-amount)"/><path d={path} fill="none" stroke="#279d62" strokeWidth="3" strokeLinejoin="round"/></svg>}
  </div>
  <div className="fb-amounts"><div>구매 수량<b>{format(bags)}포</b></div><div>포대당 평균 가격<b>{bags?format(cost/bags)+"원":"—"}</b></div></div>
  {bulk>0&&<p>벌크 사료 {format(bulk)}kg은 포대당 평균에서 제외했어요.</p>}
  <button className="fb-btn fb-soft" onClick={()=>jump("사료비 관리","feed-entry")}><Icon name="calc"/>사료비 계산하기</button>
 </section>;
}
export function FarmDashboard({today,tasks,toggle,skin,settings,jump,add,purchases,total,loading,menu}:{today:string;tasks:Task[];toggle:(t:Task)=>void;skin:Skin;settings:()=>void;jump:Jump;add:(d:string)=>void;purchases:Purchase[];total:number;loading:boolean;menu:()=>void}){
 const due=tasks.filter(x=>x.dueDate===today),count=due.filter(x=>!x.completed).length;
 const shade="rgba(0,0,0,"+skin.shade/100+")";
 return <>
  <section className={"fb-hero"+(skin.photo?" fb-photo":"")} style={skin.photo?{backgroundImage:'linear-gradient('+shade+','+shade+'),url("'+skin.photo+'")'}:undefined}>
   <div>{today.slice(0,4)}년 {label(today)} {week[dayIndex(today)]}요일</div>
   <h1>{loading?"내 농장을 불러오는 중이에요":count?<>오늘 할 일이 <span>{count}건</span> 있어요</>:due.length?"오늘 일을 모두 마쳤어요":"오늘은 어떤 일을 할까요?"}</h1>
   <div className="fb-actions">
    <button className="fb-btn" onClick={()=>add(today)}><Icon name="plus" size={20}/>일정 추가</button>
    <button className="fb-btn" onClick={()=>jump("사료비 관리","feed-entry")}><Icon name="feed" size={19}/>사료비 기록</button>
   </div>
   <button className="fb-btn fb-camera" aria-label="테마 사진 변경" onClick={settings}><Icon name="camera" size={19}/></button>
  </section>
  <div className="fb-grid">
   {skin.sections.includes("작업 일정")&&<Schedule today={today} tasks={tasks} jump={jump} add={add} toggle={toggle}/>}
   {skin.sections.includes("사료 주문")&&<FeedSummary purchases={purchases} total={total} month={today.slice(0,7)} jump={jump}/>}
  </div>
  <div className="fb-heading fb-short"><h2>빠른 메뉴</h2><button className="fb-btn" onClick={menu}><Icon name="menu" size={19}/>전체 메뉴</button></div>
 </>
}
