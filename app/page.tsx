"use client";
import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "../lib/supabase/client";

type Entry = { id: string | number; date: string; crop: string; work: string; memo: string };
type CattleItem = { id: string | number; tag: string; kind: string; birth: string; sex: string; weight: number | null; vaccination: string; saleDate: string; purchaseCost: number; expectedSalePrice: number; actualSaleDate: string; actualSalePrice: number | null; note: string };
type Money = { id: string | number; date: string; type: "수입" | "지출"; category: string; amount: number; memo: string };
type HealthRecord = { id: string | number; cattleId: string | number; date: string; type: string; description: string };
type WeightRecord = { id: string | number; cattleId: string | number; date: string; weight: number; memo: string };
type VaccineReminder = { id: string | number; cattleId: string | number; name: string; dueDate: string; status: "예정" | "완료"; memo: string };
type FeedRecord = { id: string | number; cattleId: string | number; date: string; feedType: string; quantityKg: number; unitPrice: number; totalCost: number; memo: string };
type CattleExpense = { id: string | number; cattleId: string | number; date: string; expenseType: string; amount: number; memo: string };
const today = () => { const d=new Date(); const y=d.getFullYear(); const m=String(d.getMonth()+1).padStart(2,"0"); const day=String(d.getDate()).padStart(2,"0"); return `${y}-${m}-${day}`; };
const money = (n:number) => new Intl.NumberFormat("ko-KR").format(n)+"원";
const ageText = (birth:string) => { if(!birth)return "출생일 미입력"; const b=new Date(birth+"T00:00:00"); if(Number.isNaN(b.getTime())||b>new Date())return "월령 확인 불가"; const now=new Date(); let months=(now.getFullYear()-b.getFullYear())*12+now.getMonth()-b.getMonth(); if(now.getDate()<b.getDate())months--; return months<0?"월령 확인 불가":`월령 ${months}개월`; };
const ageMonths = (birth:string):number|null => { if(!birth)return null; const b=new Date(birth+"T00:00:00"); if(Number.isNaN(b.getTime())||b>new Date())return null; const now=new Date(); let months=(now.getFullYear()-b.getFullYear())*12+now.getMonth()-b.getMonth(); if(now.getDate()<b.getDate())months--; return months<0?null:months; };

export default function Home(){
 const [tab,setTab]=useState("홈"),[entries,setEntries]=useState<Entry[]>([]),[cattle,setCattle]=useState<CattleItem[]>([]),[transactions,setTransactions]=useState<Money[]>([]),[healthRecords,setHealthRecords]=useState<HealthRecord[]>([]),[weightRecords,setWeightRecords]=useState<WeightRecord[]>([]),[vaccineReminders,setVaccineReminders]=useState<VaccineReminder[]>([]),[feedRecords,setFeedRecords]=useState<FeedRecord[]>([]),[cattleExpenses,setCattleExpenses]=useState<CattleExpense[]>([]),[show,setShow]=useState(false),[notice,setNotice]=useState("");
 const [crop,setCrop]=useState("벼"),[work,setWork]=useState("논 상태 확인"),[memo,setMemo]=useState("");
 const [feedSavingRate,setFeedSavingRate]=useState("10"),[targetProfitPerHead,setTargetProfitPerHead]=useState("1000000");
 const [tag,setTag]=useState(""),[kind,setKind]=useState("송아지"),[birth,setBirth]=useState(""),[sex,setSex]=useState("미선택"),[weight,setWeight]=useState(""),[vaccination,setVaccination]=useState(""),[saleDate,setSaleDate]=useState(""),[purchaseCost,setPurchaseCost]=useState(""),[expectedSalePrice,setExpectedSalePrice]=useState(""),[editCattleId,setEditCattleId]=useState<string|number|null>(null),[healthCattleId,setHealthCattleId]=useState<string|number|null>(null),[healthDate,setHealthDate]=useState(today()),[healthType,setHealthType]=useState("예방접종"),[healthDescription,setHealthDescription]=useState(""),[weightDate,setWeightDate]=useState(today()),[weightEntry,setWeightEntry]=useState(""),[weightMemo,setWeightMemo]=useState(""),[weightCattleId,setWeightCattleId]=useState<string|number|null>(null),[vaccineCattleId,setVaccineCattleId]=useState<string|number|null>(null),[vaccineName,setVaccineName]=useState(""),[vaccineDueDate,setVaccineDueDate]=useState(today()),[vaccineMemo,setVaccineMemo]=useState(""),[feedCattleId,setFeedCattleId]=useState<string|number|null>(null),[feedDate,setFeedDate]=useState(today()),[feedType,setFeedType]=useState("TMR"),[feedQuantity,setFeedQuantity]=useState(""),[feedUnitPrice,setFeedUnitPrice]=useState(""),[feedMemo,setFeedMemo]=useState(""),[expenseCattleId,setExpenseCattleId]=useState<string|number|null>(null),[expenseDate,setExpenseDate]=useState(today()),[expenseType,setExpenseType]=useState("약품·치료비"),[expenseAmount,setExpenseAmount]=useState(""),[expenseMemo,setExpenseMemo]=useState(""),[saleCattleId,setSaleCattleId]=useState<string|number|null>(null),[actualSaleDate,setActualSaleDate]=useState(today()),[actualSalePrice,setActualSalePrice]=useState(""),[amount,setAmount]=useState(""),[category,setCategory]=useState("농자재"),[txType,setTxType]=useState<"수입"|"지출">("지출");
 const [area,setArea]=useState(""),[fert,setFert]=useState(""),[fertResult,setFertResult]=useState<number|null>(null);
 const [user,setUser]=useState<User|null>(null),[authResolved,setAuthResolved]=useState(false),[loading,setLoading]=useState(true);
 const supabase=getSupabaseBrowserClient();

 async function loadCloudData(userId:string){
   if(!supabase) return;
   setLoading(true);
   const [diaryRes,cattleRes,moneyRes,healthRes,weightRes,vaccineRes,feedRes,expenseRes]=await Promise.all([
     supabase.from("farm_diaries").select("id,work_date,crop,work,memo").eq("user_id",userId).order("work_date",{ascending:false}),
     supabase.from("cattle").select("id,tag,kind,birth_date,sex,weight_kg,vaccination_note,expected_sale_date,purchase_cost,expected_sale_price,actual_sale_date,actual_sale_price,memo").eq("user_id",userId).order("created_at",{ascending:false}),
     supabase.from("farm_transactions").select("id,transaction_date,transaction_type,category,amount,memo").eq("user_id",userId).order("transaction_date",{ascending:false}),
     supabase.from("cattle_health_records").select("id,cattle_id,record_date,record_type,description").eq("user_id",userId).order("record_date",{ascending:false}),
     supabase.from("cattle_weight_records").select("id,cattle_id,measured_on,weight_kg,memo").eq("user_id",userId).order("measured_on",{ascending:false}),
     supabase.from("cattle_vaccination_reminders").select("id,cattle_id,vaccine_name,due_date,status,memo").eq("user_id",userId).order("due_date",{ascending:true}),
     supabase.from("cattle_feed_records").select("id,cattle_id,fed_on,feed_type,quantity_kg,unit_price,memo").eq("user_id",userId).order("fed_on",{ascending:false}),
     supabase.from("cattle_expense_records").select("id,cattle_id,expense_on,expense_type,amount,memo").eq("user_id",userId).order("expense_on",{ascending:false})
   ]);
   const error=diaryRes.error||cattleRes.error||moneyRes.error||healthRes.error||weightRes.error||vaccineRes.error||feedRes.error||expenseRes.error;
   if(error){setNotice("서버 자료를 불러오지 못했습니다: "+error.message);setLoading(false);return;}
   setEntries((diaryRes.data||[]).map((x:any)=>({id:x.id,date:x.work_date,crop:x.crop,work:x.work,memo:x.memo||""})));
   setCattle((cattleRes.data||[]).map((x:any)=>({id:x.id,tag:x.tag,kind:x.kind,birth:x.birth_date||"",sex:x.sex||"미선택",weight:x.weight_kg===null?null:Number(x.weight_kg),vaccination:x.vaccination_note||"",saleDate:x.expected_sale_date||"",purchaseCost:Number(x.purchase_cost||0),expectedSalePrice:Number(x.expected_sale_price||0),actualSaleDate:x.actual_sale_date||"",actualSalePrice:x.actual_sale_price===null||x.actual_sale_price===undefined?null:Number(x.actual_sale_price),note:x.memo||""})));
   setTransactions((moneyRes.data||[]).map((x:any)=>({id:x.id,date:x.transaction_date,type:x.transaction_type,category:x.category,amount:Number(x.amount),memo:x.memo||""})));
   setHealthRecords((healthRes.data||[]).map((x:any)=>({id:x.id,cattleId:x.cattle_id,date:x.record_date,type:x.record_type,description:x.description||""})));
   setWeightRecords((weightRes.data||[]).map((x:any)=>({id:x.id,cattleId:x.cattle_id,date:x.measured_on,weight:Number(x.weight_kg),memo:x.memo||""})));
   setVaccineReminders((vaccineRes.data||[]).map((x:any)=>({id:x.id,cattleId:x.cattle_id,name:x.vaccine_name,dueDate:x.due_date,status:x.status,memo:x.memo||""})));
   setFeedRecords((feedRes.data||[]).map((x:any)=>({id:x.id,cattleId:x.cattle_id,date:x.fed_on,feedType:x.feed_type,quantityKg:Number(x.quantity_kg),unitPrice:Number(x.unit_price),totalCost:Number(x.quantity_kg)*Number(x.unit_price),memo:x.memo||""})));
   setCattleExpenses((expenseRes.data||[]).map((x:any)=>({id:x.id,cattleId:x.cattle_id,date:x.expense_on,expenseType:x.expense_type,amount:Number(x.amount),memo:x.memo||""})));
   setLoading(false);
 }

 useEffect(()=>{
   let active=true;
   if(!supabase){
     try{setEntries(JSON.parse(localStorage.getItem("fs-entries")||"[]"));setCattle(JSON.parse(localStorage.getItem("fs-cattle")||"[]"));setTransactions(JSON.parse(localStorage.getItem("fs-money")||"[]"));setHealthRecords(JSON.parse(localStorage.getItem("fs-health")||"[]"));setWeightRecords(JSON.parse(localStorage.getItem("fs-weights")||"[]"));setVaccineReminders(JSON.parse(localStorage.getItem("fs-vaccines")||"[]"));setFeedRecords(JSON.parse(localStorage.getItem("fs-feed-records")||"[]"));setCattleExpenses(JSON.parse(localStorage.getItem("fs-cattle-expenses")||"[]"));}catch{}
     setLoading(false);setAuthResolved(true);
     return;
   }
   const applySession=async(sessionUser:User|null)=>{
     if(!active)return;
     setUser(sessionUser);
     if(sessionUser){await loadCloudData(sessionUser.id);setAuthResolved(true);}
     else{
       // Supabase가 설정된 서비스에서는 로그아웃 상태에 이전 계정의 자료를 남기지 않습니다.
       setEntries([]);
       setCattle([]);
       setTransactions([]);
       setHealthRecords([]);
       setWeightRecords([]);
       setVaccineReminders([]);
       setFeedRecords([]);setCattleExpenses([]);
       setLoading(false);
       setAuthResolved(true);
     }
   };
   supabase.auth.getSession().then(({data})=>applySession(data.session?.user||null));
   const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{
     Promise.resolve().then(()=>applySession(session?.user||null));
   });
   return ()=>{active=false;subscription.unsubscribe();};
 },[]);

 useEffect(()=>{if(!supabase&&authResolved){localStorage.setItem("fs-entries",JSON.stringify(entries));}},[entries,user,authResolved]);
 useEffect(()=>{if(!supabase&&authResolved){localStorage.setItem("fs-cattle",JSON.stringify(cattle));}},[cattle,user,authResolved]);
 useEffect(()=>{if(!supabase&&authResolved){localStorage.setItem("fs-money",JSON.stringify(transactions));}},[transactions,user,authResolved]);
 useEffect(()=>{if(!supabase&&authResolved){localStorage.setItem("fs-health",JSON.stringify(healthRecords));}},[healthRecords,user,authResolved]);
 useEffect(()=>{if(!supabase&&authResolved){localStorage.setItem("fs-weights",JSON.stringify(weightRecords));}},[weightRecords,user,authResolved]);
 useEffect(()=>{if(!supabase&&authResolved){localStorage.setItem("fs-vaccines",JSON.stringify(vaccineReminders));}},[vaccineReminders,user,authResolved]);
 useEffect(()=>{if(!supabase&&authResolved){localStorage.setItem("fs-feed-records",JSON.stringify(feedRecords));}},[feedRecords,user,authResolved]);
 useEffect(()=>{if(!supabase&&authResolved){localStorage.setItem("fs-cattle-expenses",JSON.stringify(cattleExpenses));}},[cattleExpenses,user,authResolved]);

 const income=useMemo(()=>transactions.filter(x=>x.type==="수입").reduce((a,b)=>a+b.amount,0),[transactions]);
 const expense=useMemo(()=>transactions.filter(x=>x.type==="지출").reduce((a,b)=>a+b.amount,0),[transactions]);
 const upcomingSales=useMemo(()=>cattle.filter(x=>x.saleDate&&x.saleDate>=new Date(Date.now()-30*86400000).toISOString().slice(0,10)&&x.saleDate<=new Date(Date.now()+30*86400000).toISOString().slice(0,10)).sort((a,b)=>a.saleDate.localeCompare(b.saleDate)),[cattle]);
 const upcomingVaccines=useMemo(()=>vaccineReminders.filter(x=>x.status==="예정"&&x.dueDate>=new Date(Date.now()-30*86400000).toISOString().slice(0,10)&&x.dueDate<=new Date(Date.now()+30*86400000).toISOString().slice(0,10)).sort((a,b)=>a.dueDate.localeCompare(b.dueDate)),[vaccineReminders]);
 const monthlyFeedCost=useMemo(()=>{const month=today().slice(0,7);return feedRecords.filter(x=>x.date.startsWith(month)).reduce((sum,x)=>sum+x.totalCost,0);},[feedRecords]);
 const yearlyFeedCost=useMemo(()=>{const year=today().slice(0,4);return feedRecords.filter(x=>x.date.startsWith(year)).reduce((sum,x)=>sum+x.totalCost,0);},[feedRecords]);
 const monthlyFeedByType=useMemo(()=>{const month=today().slice(0,7);return feedRecords.filter(x=>x.date.startsWith(month)).reduce((acc,x)=>({...acc,[x.feedType]:(acc[x.feedType]||0)+x.totalCost}),{} as Record<string,number>);},[feedRecords]);
 const monthlyLedger=useMemo(()=>{const month=today().slice(0,7);const rows=transactions.filter(x=>x.date.startsWith(month));const income=rows.filter(x=>x.type==="수입").reduce((sum,x)=>sum+x.amount,0);const expense=rows.filter(x=>x.type==="지출").reduce((sum,x)=>sum+x.amount,0);return {income,expense,net:income-expense};},[transactions]);
 const yearlyLedger=useMemo(()=>{const year=today().slice(0,4);const rows=transactions.filter(x=>x.date.startsWith(year));const income=rows.filter(x=>x.type==="수입").reduce((sum,x)=>sum+x.amount,0);const expense=rows.filter(x=>x.type==="지출").reduce((sum,x)=>sum+x.amount,0);return {income,expense,net:income-expense};},[transactions]);
 const ledgerTrend=useMemo(()=>{const now=new Date();return Array.from({length:6},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-(5-i),1);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;const rows=transactions.filter(x=>x.date.startsWith(key));const income=rows.filter(x=>x.type==="수입").reduce((sum,x)=>sum+x.amount,0);const expense=rows.filter(x=>x.type==="지출").reduce((sum,x)=>sum+x.amount,0);return {key,label:`${d.getMonth()+1}월`,income,expense,net:income-expense};});},[transactions]);
 const cattleFeedTotal=(id:string|number)=>feedRecords.filter(x=>x.cattleId===id).reduce((sum,x)=>sum+x.totalCost,0);
 const cattleExpenseTotal=(id:string|number)=>cattleExpenses.filter(x=>x.cattleId===id).reduce((sum,x)=>sum+x.amount,0);
 const cattleOperatingCost=(id:string|number)=>cattleFeedTotal(id)+cattleExpenseTotal(id);
 const estimatedMargin=(x:CattleItem)=>x.expectedSalePrice-x.purchaseCost-cattleOperatingCost(x.id);
 const feedTrend=useMemo(()=>{const now=new Date();return Array.from({length:6},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-(5-i),1);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;const feedCost=feedRecords.filter(x=>x.date.startsWith(key)).reduce((sum,x)=>sum+x.totalCost,0);const otherCost=cattleExpenses.filter(x=>x.date.startsWith(key)).reduce((sum,x)=>sum+x.amount,0);return {key,label:`${d.getMonth()+1}월`,feedCost,otherCost,cost:feedCost+otherCost};});},[feedRecords,cattleExpenses]);
 const cattleWithEstimate=useMemo(()=>cattle.filter(x=>x.expectedSalePrice>0),[cattle]);
 const projectedSaleTotal=useMemo(()=>cattleWithEstimate.reduce((sum,x)=>sum+x.expectedSalePrice,0),[cattleWithEstimate]);
 const projectedPurchaseTotal=useMemo(()=>cattleWithEstimate.reduce((sum,x)=>sum+x.purchaseCost,0),[cattleWithEstimate]);
 const projectedFeedTotal=useMemo(()=>cattleWithEstimate.reduce((sum,x)=>sum+cattleFeedTotal(x.id),0),[cattleWithEstimate,feedRecords]);
 const projectedOtherCost=useMemo(()=>cattleWithEstimate.reduce((sum,x)=>sum+cattleExpenseTotal(x.id),0),[cattleWithEstimate,cattleExpenses]);
 const projectedProfit=projectedSaleTotal-projectedPurchaseTotal-projectedFeedTotal-projectedOtherCost;
 const cattleProfitRanking=useMemo(()=>cattle.filter(x=>x.expectedSalePrice>0&&(x.actualSalePrice===null||x.actualSalePrice===undefined)).sort((a,b)=>estimatedMargin(b)-estimatedMargin(a)),[cattle,feedRecords,cattleExpenses]);
 const soldCattle=useMemo(()=>cattle.filter(x=>x.actualSalePrice!==null&&x.actualSalePrice!==undefined&&x.actualSaleDate),[cattle]);
 const actualSaleTotal=soldCattle.reduce((sum,x)=>sum+(x.actualSalePrice||0),0);
 const actualProfit=soldCattle.reduce((sum,x)=>sum+(x.actualSalePrice||0)-x.purchaseCost-cattleOperatingCost(x.id),0);

 async function addEntry(){
   if(user&&supabase){
     const {data,error}=await supabase.from("farm_diaries").insert({user_id:user.id,work_date:today(),crop,work,memo}).select("id,work_date,crop,work,memo").single();
     if(error){setNotice("영농일지 저장 실패: "+error.message);return;}
     setEntries([{id:data.id,date:data.work_date,crop:data.crop,work:data.work,memo:data.memo||""},...entries]);
   }else setEntries([{id:Date.now(),date:today(),crop,work,memo},...entries]);
   setMemo("");setShow(false);setNotice("영농일지를 저장했어요.");
 }
 async function addCattle(){
   if(!tag.trim()){setNotice("개체번호를 입력해 주세요.");return;}
   const weightValue=weight.trim()?Number(weight):null;
   if(weightValue!==null&&(!Number.isFinite(weightValue)||weightValue<=0)){setNotice("체중은 0보다 큰 숫자로 입력해 주세요.");return;}
   const purchaseValue=Number(purchaseCost||0),saleValue=Number(expectedSalePrice||0);
   if(!Number.isFinite(purchaseValue)||purchaseValue<0||!Number.isFinite(saleValue)||saleValue<0){setNotice("구입비와 예상 출하 금액은 0 이상의 숫자로 입력해 주세요.");return;}
   const item={tag:tag.trim(),kind,birth,sex,weight:weightValue,vaccination,saleDate,purchaseCost:purchaseValue,expectedSalePrice:saleValue,actualSaleDate:"",actualSalePrice:null,note:""};
   if(user&&supabase){
     const {data,error}=await supabase.from("cattle").insert({user_id:user.id,tag:item.tag,kind,birth_date:birth||null,sex:sex==="미선택"?null:sex,weight_kg:weightValue,vaccination_note:vaccination,expected_sale_date:saleDate||null,purchase_cost:purchaseValue,expected_sale_price:saleValue,actual_sale_date:null,actual_sale_price:null,memo:""}).select("id,tag,kind,birth_date,sex,weight_kg,vaccination_note,expected_sale_date,purchase_cost,expected_sale_price,actual_sale_date,actual_sale_price,memo").single();
     if(error){setNotice("한우 등록 실패: "+error.message+" (한우 관리용 SQL 업데이트가 필요할 수 있어요.)");return;}
     setCattle([{id:data.id,tag:data.tag,kind:data.kind,birth:data.birth_date||"",sex:data.sex||"미선택",weight:data.weight_kg===null?null:Number(data.weight_kg),vaccination:data.vaccination_note||"",saleDate:data.expected_sale_date||"",purchaseCost:Number(data.purchase_cost||0),expectedSalePrice:Number(data.expected_sale_price||0),actualSaleDate:data.actual_sale_date||"",actualSalePrice:data.actual_sale_price===null||data.actual_sale_price===undefined?null:Number(data.actual_sale_price),note:data.memo||""},...cattle]);
   }else setCattle([{id:Date.now(),...item},...cattle]);
   setTag("");setBirth("");setSex("미선택");setWeight("");setVaccination("");setSaleDate("");setPurchaseCost("");setExpectedSalePrice("");setNotice("한우 개체를 등록했어요.");
 }
 function startEditCattle(x:CattleItem){setEditCattleId(x.id);setTag(x.tag);setKind(x.kind);setBirth(x.birth);setSex(x.sex||"미선택");setWeight(x.weight===null?"":String(x.weight));setVaccination(x.vaccination||"");setSaleDate(x.saleDate||"");setPurchaseCost(String(x.purchaseCost||0));setExpectedSalePrice(String(x.expectedSalePrice||0));}
 async function saveCattleEdit(){
   if(editCattleId===null||!tag.trim())return;
   const weightValue=weight.trim()?Number(weight):null;
   if(weightValue!==null&&(!Number.isFinite(weightValue)||weightValue<=0)){setNotice("체중은 0보다 큰 숫자로 입력해 주세요.");return;}
   const purchaseValue=Number(purchaseCost||0),saleValue=Number(expectedSalePrice||0);
   if(!Number.isFinite(purchaseValue)||purchaseValue<0||!Number.isFinite(saleValue)||saleValue<0){setNotice("구입비와 예상 출하 금액은 0 이상의 숫자로 입력해 주세요.");return;}
   const patch={tag:tag.trim(),kind,birth,sex,weight:weightValue,vaccination,saleDate,purchaseCost:purchaseValue,expectedSalePrice:saleValue};
   if(user&&supabase){
     const {error}=await supabase.from("cattle").update({tag:patch.tag,kind,birth_date:birth||null,sex:sex==="미선택"?null:sex,weight_kg:weightValue,vaccination_note:vaccination,expected_sale_date:saleDate||null,purchase_cost:purchaseValue,expected_sale_price:saleValue}).eq("id",editCattleId).eq("user_id",user.id);
     if(error){setNotice("한우 정보 수정 실패: "+error.message);return;}
   }
   setCattle(cattle.map(x=>x.id===editCattleId?{...x,...patch}:x));setEditCattleId(null);setTag("");setBirth("");setSex("미선택");setWeight("");setVaccination("");setSaleDate("");setPurchaseCost("");setExpectedSalePrice("");setNotice("한우 정보를 수정했어요.");
 }
 async function deleteCattle(id:string|number){
   if(!window.confirm("이 한우 개체를 삭제할까요? 삭제한 정보는 복구할 수 없습니다."))return;
   if(user&&supabase){const {error}=await supabase.from("cattle").delete().eq("id",id).eq("user_id",user.id);if(error){setNotice("한우 삭제 실패: "+error.message);return;}}
   setCattle(cattle.filter(x=>x.id!==id));setHealthRecords(healthRecords.filter(x=>x.cattleId!==id));setWeightRecords(weightRecords.filter(x=>x.cattleId!==id));setVaccineReminders(vaccineReminders.filter(x=>x.cattleId!==id));setFeedRecords(feedRecords.filter(x=>x.cattleId!==id));setCattleExpenses(cattleExpenses.filter(x=>x.cattleId!==id));if(editCattleId===id)setEditCattleId(null);setNotice("한우 개체를 삭제했어요.");
 }
 async function addHealthRecord(cattleId:string|number){
   if(!healthDescription.trim()){setNotice("접종·진료 내용을 입력해 주세요.");return;}
   if(user&&supabase){
     const {data,error}=await supabase.from("cattle_health_records").insert({user_id:user.id,cattle_id:cattleId,record_date:healthDate,record_type:healthType,description:healthDescription.trim()}).select("id,cattle_id,record_date,record_type,description").single();
     if(error){setNotice("건강 기록 저장 실패: "+error.message);return;}
     setHealthRecords([{id:data.id,cattleId:data.cattle_id,date:data.record_date,type:data.record_type,description:data.description},...healthRecords]);
   }else setHealthRecords([{id:Date.now(),cattleId,date:healthDate,type:healthType,description:healthDescription.trim()},...healthRecords]);
   setHealthDescription("");setHealthCattleId(null);setNotice("개체 건강 기록을 저장했어요.");
 }
 async function addWeightRecord(cattleId:string|number){
   const value=Number(weightEntry);
   if(!weightEntry.trim()||!Number.isFinite(value)||value<=0){setNotice("체중은 0보다 큰 숫자로 입력해 주세요.");return;}
   const memo=weightMemo.trim();
   if(user&&supabase){
     const {data,error}=await supabase.from("cattle_weight_records").insert({user_id:user.id,cattle_id:cattleId,measured_on:weightDate,weight_kg:value,memo}).select("id,cattle_id,measured_on,weight_kg,memo").single();
     if(error){setNotice("체중 기록 저장 실패: "+error.message);return;}
     const {error:updateError}=await supabase.from("cattle").update({weight_kg:value}).eq("id",cattleId).eq("user_id",user.id);
     if(updateError){setNotice("체중 기록은 저장했지만 현재 체중 갱신에 실패했습니다: "+updateError.message);return;}
     setWeightRecords([{id:data.id,cattleId:data.cattle_id,date:data.measured_on,weight:Number(data.weight_kg),memo:data.memo||""},...weightRecords]);
   }else setWeightRecords([{id:Date.now(),cattleId,date:weightDate,weight:value,memo},...weightRecords]);
   setCattle(cattle.map(x=>x.id===cattleId?{...x,weight:value}:x));
   setWeightEntry("");setWeightMemo("");setWeightCattleId(null);setNotice("날짜별 체중 기록을 저장했어요.");
 }
 async function addFeedRecord(cattleId:string|number){
   const quantity=Number(feedQuantity),unitPrice=Number(feedUnitPrice||0);
   if(!feedDate||!feedQuantity.trim()||!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(unitPrice)||unitPrice<0){setNotice("급여일, 0보다 큰 급여량, 올바른 단가를 입력해 주세요.");return;}
   const memo=feedMemo.trim(),totalCost=quantity*unitPrice;
   if(user&&supabase){
     const {data,error}=await supabase.from("cattle_feed_records").insert({user_id:user.id,cattle_id:cattleId,fed_on:feedDate,feed_type:feedType,quantity_kg:quantity,unit_price:unitPrice,memo}).select("id,cattle_id,fed_on,feed_type,quantity_kg,unit_price,memo").single();
     if(error){setNotice("사료 급여 기록 저장 실패: "+error.message);return;}
     setFeedRecords([{id:data.id,cattleId:data.cattle_id,date:data.fed_on,feedType:data.feed_type,quantityKg:Number(data.quantity_kg),unitPrice:Number(data.unit_price),totalCost:Number(data.quantity_kg)*Number(data.unit_price),memo:data.memo||""},...feedRecords]);
   }else setFeedRecords([{id:Date.now(),cattleId,date:feedDate,feedType,quantityKg:quantity,unitPrice,totalCost,memo},...feedRecords]);
   setFeedQuantity("");setFeedUnitPrice("");setFeedMemo("");setFeedCattleId(null);setNotice("사료 급여량과 비용을 저장했어요.");
 }
 async function saveActualSale(cattleId:string|number){
   const value=Number(actualSalePrice);
   if(!actualSaleDate||!actualSalePrice.trim()||!Number.isFinite(value)||value<=0){setNotice("실제 출하일과 0보다 큰 정산금액을 입력해 주세요.");return;}
   if(user&&supabase){
     const {error}=await supabase.from("cattle").update({actual_sale_date:actualSaleDate,actual_sale_price:value}).eq("id",cattleId).eq("user_id",user.id);
     if(error){setNotice("실제 출하 정산 저장 실패: "+error.message);return;}
   }
   setCattle(cattle.map(x=>x.id===cattleId?{...x,actualSaleDate,actualSalePrice:value}:x));
   setSaleCattleId(null);setActualSalePrice("");setNotice("실제 출하 정산을 저장했어요.");
 }
 async function addCattleExpense(cattleId:string|number){
   const value=Number(expenseAmount);
   if(!expenseDate||!expenseAmount.trim()||!Number.isFinite(value)||value<=0){setNotice("비용 날짜와 0보다 큰 금액을 입력해 주세요.");return;}
   const memo=expenseMemo.trim();
   if(user&&supabase){
     const {data,error}=await supabase.from("cattle_expense_records").insert({user_id:user.id,cattle_id:cattleId,expense_on:expenseDate,expense_type:expenseType,amount:value,memo}).select("id,cattle_id,expense_on,expense_type,amount,memo").single();
     if(error){setNotice("한우 비용 저장 실패: "+error.message);return;}
     setCattleExpenses([{id:data.id,cattleId:data.cattle_id,date:data.expense_on,expenseType:data.expense_type,amount:Number(data.amount),memo:data.memo||""},...cattleExpenses]);
   }else setCattleExpenses([{id:Date.now(),cattleId,date:expenseDate,expenseType,amount:value,memo},...cattleExpenses]);
   setExpenseAmount("");setExpenseMemo("");setExpenseCattleId(null);setNotice("한우 비용을 저장했어요.");
 }
 async function addVaccineReminder(cattleId:string|number){
   if(!vaccineName.trim()||!vaccineDueDate){setNotice("백신명과 접종 예정일을 입력해 주세요.");return;}
   const name=vaccineName.trim(),memo=vaccineMemo.trim();
   if(user&&supabase){
     const {data,error}=await supabase.from("cattle_vaccination_reminders").insert({user_id:user.id,cattle_id:cattleId,vaccine_name:name,due_date:vaccineDueDate,status:"예정",memo}).select("id,cattle_id,vaccine_name,due_date,status,memo").single();
     if(error){setNotice("접종 알림 저장 실패: "+error.message);return;}
     setVaccineReminders([...vaccineReminders,{id:data.id,cattleId:data.cattle_id,name:data.vaccine_name,dueDate:data.due_date,status:data.status,memo:data.memo||""}]);
   }else setVaccineReminders([...vaccineReminders,{id:Date.now(),cattleId,name,dueDate:vaccineDueDate,status:"예정",memo}]);
   setVaccineName("");setVaccineMemo("");setVaccineCattleId(null);setNotice("예방접종 예정 알림을 저장했어요.");
 }
 async function completeVaccineReminder(id:string|number){
   if(user&&supabase){const {error}=await supabase.from("cattle_vaccination_reminders").update({status:"완료"}).eq("id",id).eq("user_id",user.id);if(error){setNotice("접종 완료 처리 실패: "+error.message);return;}}
   setVaccineReminders(vaccineReminders.map(x=>x.id===id?{...x,status:"완료"}:x));setNotice("접종 완료로 표시했어요.");
 }
 async function addMoney(){
   const v=Number(amount);if(!v||v<0)return;
   if(user&&supabase){
     const {data,error}=await supabase.from("farm_transactions").insert({user_id:user.id,transaction_date:today(),transaction_type:txType,category,amount:v,memo}).select("id,transaction_date,transaction_type,category,amount,memo").single();
     if(error){setNotice("수입·지출 저장 실패: "+error.message);return;}
     setTransactions([{id:data.id,date:data.transaction_date,type:data.transaction_type,category:data.category,amount:Number(data.amount),memo:data.memo||""},...transactions]);
   }else setTransactions([{id:Date.now(),date:today(),type:txType,category,amount:v,memo},...transactions]);
   setAmount("");setMemo("");setNotice("수입·지출을 저장했어요.");
 }
 async function logout(){
   if(!supabase)return;
   const {error}=await supabase.auth.signOut();
   if(error)setNotice("로그아웃 실패: "+error.message);
   else{setUser(null);setNotice("로그아웃했습니다.");}
 }
 const nav=["홈","영농일지","한우관리","계산기","수입·지출","AI상담"];
 return <main className="app"><header className="top"><div className="brand"><span className="logo">🌱</span><div><b>팜비서</b><small>FARM SECRETARY</small></div></div><div className="headerActions"><span className="date">{today()}</span>{user?<button className="loginLink" onClick={logout}>로그아웃</button>:<a className="loginLink" href="/login">로그인</a>}</div></header>
 <section className="welcome"><p>농사의 시작부터 수확까지</p><h1>오늘 농장도<br/>팜비서와 함께하세요.</h1><span>기록하고, 계산하고, 더 쉽게 관리하세요.</span>{user&&<small className="accountLine">로그인됨 · {user.email}</small>}</section>
 {!supabase&&<div className="notice">현재 기기 저장 모드입니다. 회원별 온라인 저장은 서버 연결 후 이용할 수 있어요.</div>}
 {loading&&<div className="notice">농장 자료를 불러오는 중입니다...</div>}
 <nav className="nav">{nav.map(n=><button key={n} className={tab===n?"active":""} onClick={()=>{setTab(n);setNotice("");}}>{n}</button>)}</nav>
 {notice&&<div className="notice" onClick={()=>setNotice("")}>{notice}　×</div>}
 {tab==="홈"&&<><section className="stats"><article><span>영농일지</span><b>{entries.length}건</b><small>누적 기록</small></article><article><span>한우 사육</span><b>{cattle.length}두</b><small>등록 개체</small></article><article><span>이번 기록 수지</span><b className={income-expense>=0?"green":"red"}>{money(income-expense)}</b><small>누적 수입 - 지출</small></article><article><span>이번 달 사료비</span><b>{money(monthlyFeedCost)}</b><small>등록된 급여 기록 기준</small></article></section><section className="panel"><div className="sectionHead"><h2>농장 월별·연간 손익</h2><span className="count">장부 기록 기준</span></div><div className="stats two"><article><span>이번 달 수입</span><b>{money(monthlyLedger.income)}</b></article><article><span>이번 달 지출</span><b>{money(monthlyLedger.expense)}</b></article><article><span>이번 달 수지</span><b className={monthlyLedger.net>=0?"green":"red"}>{money(monthlyLedger.net)}</b></article><article><span>올해 누적 수지</span><b className={yearlyLedger.net>=0?"green":"red"}>{money(yearlyLedger.net)}</b></article></div><div className="listrow"><span>올해 누적 수입</span><strong>{money(yearlyLedger.income)}</strong></div><div className="listrow"><span>올해 누적 지출</span><strong>{money(yearlyLedger.expense)}</strong></div><div className="sectionHead"><h3>최근 6개월 수입·지출</h3></div>{ledgerTrend.map(m=>{const max=Math.max(1,...ledgerTrend.map(v=>Math.max(v.income,v.expense)));return <div className="listrow" key={m.key}><b>{m.label}</b><div style={{flex:1,minWidth:0,display:"grid",gap:3}}><div style={{height:7,background:"#edf1ed",borderRadius:8,overflow:"hidden"}}><div title="수입" style={{width:`${m.income/max*100}%`,height:"100%",background:"#39845b"}}/></div><div style={{height:7,background:"#edf1ed",borderRadius:8,overflow:"hidden"}}><div title="지출" style={{width:`${m.expense/max*100}%`,height:"100%",background:"#d49a42"}}/></div></div><strong className={m.net>=0?"green":"red"}>{money(m.net)}</strong><small>수입 {money(m.income)} · 지출 {money(m.expense)}</small></div>})}<p className="hint">수입·지출 메뉴에 입력한 장부 기준입니다. 사료·기타 사육비 기록과 별도로 집계하므로 장부에 같은 비용을 중복 입력했는지 확인하세요. 세무상 손익이나 현금흐름표를 대체하지 않습니다.</p></section><section className="panel"><div className="sectionHead"><h2>사료비 분석</h2></div><div className="stats two"><article><span>이번 달 사료비</span><b>{money(monthlyFeedCost)}</b></article><article><span>올해 사료비</span><b>{money(yearlyFeedCost)}</b></article></div>{Object.keys(monthlyFeedByType).length?Object.entries(monthlyFeedByType).map(([name,cost])=><div className="listrow" key={name}><b>{name}</b><strong>{money(cost)}</strong></div>):<p className="empty">이번 달 사료 급여 기록이 없습니다.</p>}<p className="hint">등록된 급여 기록 기준이며 실제 전체 사료비와 다를 수 있습니다.</p><div className="sectionHead"><h3>사료비 절감 시뮬레이션</h3></div><div className="form"><label>가정 절감률 (%)<input type="number" min="0" max="50" step="1" value={feedSavingRate} onChange={e=>setFeedSavingRate(e.target.value)}/></label><label>두당 목표 순수익 (원)<input type="number" min="0" step="100000" value={targetProfitPerHead} onChange={e=>setTargetProfitPerHead(e.target.value)}/></label></div><div className="stats two"><article><span>이번 달 예상 절감액</span><b className="green">{money(monthlyFeedCost*Math.min(50,Math.max(0,Number(feedSavingRate)||0))/100)}</b></article><article><span>두당 목표 출하금액 예시</span><b>{cattle.length?money(cattle.reduce((sum,x)=>sum+x.purchaseCost+cattleOperatingCost(x.id),0)/cattle.length+Math.max(0,Number(targetProfitPerHead)||0)):"개체 등록 필요"}</b></article></div>{cattle.length?cattle.slice(0,5).map(x=><div className="listrow" key={x.id}><div><b>🐂 {x.tag}</b><small>목표 출하금액 = 구입비 + 등록 사육비 + 목표 순수익</small></div><strong>{money(x.purchaseCost+cattleOperatingCost(x.id)+Math.max(0,Number(targetProfitPerHead)||0))}</strong></div>):<p className="empty">한우 개체를 등록하면 두당 목표 출하금액을 계산합니다.</p>}<p className="hint">절감액은 이번 달에 기록된 사료비에 가정 절감률을 적용한 시뮬레이션입니다. 실제 절감 실적이 아니며 급여량을 무리하게 줄이라는 뜻이 아닙니다. 사료 단가 협상·급여 손실 감소 등 안전한 비용관리 목표로 활용하세요.</p><div className="sectionHead"><h3>최근 6개월 사료비·기타 사육비 추이</h3></div>{feedTrend.map(m=>{const max=Math.max(1,...feedTrend.map(v=>v.cost));return <div className="listrow" key={m.key}><b>{m.label}</b><div style={{flex:1,minWidth:0,background:"#edf1ed",height:10,borderRadius:8,overflow:"hidden",display:"flex"}}><div title="사료비" style={{width:`${m.feedCost/max*100}%`,height:"100%",background:"#39845b"}}/><div title="기타 비용" style={{width:`${m.otherCost/max*100}%`,height:"100%",background:"#d49a42"}}/></div><strong>{money(m.cost)}</strong><small>사료 {money(m.feedCost)} · 기타 {money(m.otherCost)}</small></div>})}</section><section className="panel"><div className="sectionHead"><h2>출하 완료·실제 손익</h2><span className="count">{soldCattle.length}두</span></div><div className="stats two"><article><span>실제 출하 정산액</span><b>{money(actualSaleTotal)}</b></article><article><span>실제 손익 합계</span><b className={actualProfit>=0?"green":"red"}>{money(actualProfit)}</b></article></div>{soldCattle.length?soldCattle.map(x=>{const actual=(x.actualSalePrice||0)-x.purchaseCost-cattleOperatingCost(x.id);const delta=actual-estimatedMargin(x);return <div className="listrow" key={x.id}><div><b>🐂 {x.tag}</b><small>출하 {x.actualSaleDate} · 실제 정산 {money(x.actualSalePrice||0)}</small><small>예상 손익 {money(estimatedMargin(x))} · 실제 손익 {money(actual)}</small></div><strong className={delta>=0?"green":"red"}>{delta>=0?"+":""}{money(delta)}</strong></div>}):<p className="empty">아직 실제 출하 정산을 등록한 개체가 없습니다.</p>}<p className="hint">실제 손익은 실제 정산금액에서 등록된 구입비·사료비·추가 비용을 뺀 관리용 추정치입니다. 미등록 인건비·이자·감가상각 등은 포함되지 않습니다.</p></section><section className="panel"><div className="sectionHead"><h2>한우 출하 손익 예상</h2><span className="count">{cattleWithEstimate.length}두</span></div><div className="stats two"><article><span>예상 출하 총액</span><b>{money(projectedSaleTotal)}</b></article><article><span>예상 순수익</span><b className={projectedProfit>=0?"green":"red"}>{money(projectedProfit)}</b></article></div><div className="listrow"><span>개체 구입비 합계</span><strong>{money(projectedPurchaseTotal)}</strong></div><div className="listrow"><span>등록 사료비 합계</span><strong>{money(projectedFeedTotal)}</strong></div><div className="listrow"><span>약품·치료·운송 등 기타 비용</span><strong>{money(projectedOtherCost)}</strong></div><div className="sectionHead"><h3>예상 수익성 순위</h3><span className="count">미출하 개체</span></div>{cattleProfitRanking.length?cattleProfitRanking.slice(0,5).map((x,i)=><div className="listrow" key={x.id}><div><b>{i+1}위 · 🐂 {x.tag}</b><small>예상 출하 {money(x.expectedSalePrice)} · 사료·기타 비용 {money(cattleOperatingCost(x.id))}</small></div><strong className={estimatedMargin(x)>=0?"green":"red"}>{money(estimatedMargin(x))}</strong></div>):<p className="empty">예상 출하 금액을 등록한 미출하 개체가 없습니다.</p>}<p className="hint">순위는 현재 입력된 예상 출하액에서 구입비와 등록된 사료비·추가 비용을 뺀 금액 기준입니다.</p>{cattleWithEstimate.length?cattleWithEstimate.map(x=><div className="listrow" key={x.id}><div><b>🐂 {x.tag}</b><small>출하 예상 {money(x.expectedSalePrice)} · 구입 {money(x.purchaseCost)} · 사료 {money(cattleFeedTotal(x.id))}</small></div><strong className={estimatedMargin(x)>=0?"green":"red"}>{money(estimatedMargin(x))}</strong></div>):<p className="empty">예상 출하 금액을 입력한 한우가 아직 없습니다. 한우관리에서 금액을 등록해 주세요.</p>}<p className="hint">예상 수익은 출하 예상액에서 구입비·등록 사료비·개체별 추가 비용을 뺀 금액입니다. 실제 출하 정산액은 출하 완료·실제 손익에서 별도로 비교합니다. 미등록 인건비·이자·감가상각 등은 포함되지 않습니다.</p></section><section className="panel"><div className="sectionHead"><h2>빠른 메뉴</h2></div><div className="quick">{[["📝","영농일지"],["🐂","한우관리"],["🧮","계산기"],["💰","수입·지출"],["🤖","AI상담"]].map(([e,n])=><button key={n} onClick={()=>setTab(n)}><span>{e}</span>{n}</button>)}</div></section><section className="panel"><div className="sectionHead"><h2>출하 일정 알림</h2><span className="count">전후 30일</span></div>{upcomingSales.length?upcomingSales.map(x=><div className="listrow" key={x.id}><b>🐂 {x.tag}</b><small>{x.saleDate} 출하 예정 {x.saleDate<today()?"· 예정일 지남":"· 일정 확인"}</small></div>):<p className="empty">전후 30일 안에 확인할 출하 일정이 없습니다.</p>}</section><section className="panel"><div className="sectionHead"><h2>예방접종 알림</h2><span className="count">전후 30일</span></div>{upcomingVaccines.length?upcomingVaccines.map(r=>{const animal=cattle.find(c=>c.id===r.cattleId);return <div className="listrow" key={r.id}><b>💉 {animal?.tag||"한우"} · {r.name}</b><small>{r.dueDate} {r.dueDate<today()?"· 예정일 지남":"· 접종 예정"} {r.memo&&"· "+r.memo}</small><button type="button" onClick={()=>completeVaccineReminder(r.id)}>접종 완료</button></div>}):<p className="empty">전후 30일 안에 예정된 예방접종이 없습니다.</p>}</section><section className="panel"><div className="sectionHead"><h2>최근 영농일지</h2><button onClick={()=>setTab("영농일지")}>전체보기 ›</button></div>{entries.length?entries.slice(0,3).map(x=><div className="listrow" key={x.id}><b>{x.crop} · {x.work}</b><small>{x.date}　{x.memo}</small></div>):<p className="empty">아직 기록이 없어요. 첫 영농일지를 작성해보세요.</p>}</section></>}
 {tab==="영농일지"&&<section className="panel"><div className="sectionHead"><h2>영농일지</h2><button className="primary" onClick={()=>setShow(!show)}>＋ 기록하기</button></div>{show&&<div className="form"><label>작물<select value={crop} onChange={e=>setCrop(e.target.value)}><option>벼</option><option>콩</option><option>깨</option><option>고추</option><option>기타</option></select></label><label>작업 내용<input value={work} onChange={e=>setWork(e.target.value)} /></label><label>메모<textarea value={memo} onChange={e=>setMemo(e.target.value)} /></label><button className="primary full" onClick={addEntry}>저장하기</button></div>}{entries.map(x=><div className="listrow" key={x.id}><b>{x.crop} · {x.work}</b><small>{x.date}　{x.memo}</small></div>)}</section>}
 {tab==="한우관리"&&<section className="panel"><div className="sectionHead"><h2>한우 개체 관리</h2><span className="count">{cattle.length}두</span></div><div className="form"><label>개체번호<input value={tag} onChange={e=>setTag(e.target.value)} placeholder="예: 2026-001"/></label><label>구분<select value={kind} onChange={e=>setKind(e.target.value)}><option>송아지</option><option>암소</option><option>거세우</option><option>번식우</option></select></label><label>출생일<input type="date" value={birth} onChange={e=>setBirth(e.target.value)}/></label><label>성별<select value={sex} onChange={e=>setSex(e.target.value)}><option>미선택</option><option>암</option><option>수</option><option>거세</option></select></label><label>현재 체중 (kg)<input type="number" min="0" step="0.1" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="예: 320"/></label><label>백신·질병 기록<textarea value={vaccination} onChange={e=>setVaccination(e.target.value)} placeholder="접종일, 백신명, 질병·치료 내용"/></label><label>출하 예정일<input type="date" value={saleDate} onChange={e=>setSaleDate(e.target.value)}/></label><label>송아지·개체 구입비 (원)<input type="number" min="0" value={purchaseCost} onChange={e=>setPurchaseCost(e.target.value)} placeholder="모르면 0"/></label><label>예상 출하 금액 (원)<input type="number" min="0" value={expectedSalePrice} onChange={e=>setExpectedSalePrice(e.target.value)} placeholder="예상 판매금액"/></label><button className="primary full" onClick={addCattle}>개체 등록</button></div>{cattle.map(x=><div className="listrow" key={x.id}><b>🐂 {x.tag}</b><small>{x.kind} · {x.sex||"성별 미입력"} · {ageText(x.birth)}</small>{x.sex==="거세"&&ageMonths(x.birth)!==null&&<small>출하 월령 참고: {ageMonths(x.birth)!<27?"비육 진행 구간":ageMonths(x.birth)!<=30?"출하 검토 구간":"출하 시기·추가 사육비 점검"} · 거세우 참고 범위 27~30개월</small>}{x.sex!=="거세"&&<small>출하 시기는 성별·체중·사육 목적에 따라 별도 판단해 주세요.</small>}{x.weight!==null&&x.weight!==undefined&&<small>최근 체중 {x.weight}kg</small>}<small>누적 사료비 {money(cattleFeedTotal(x.id))} · 기타 비용 {money(cattleExpenseTotal(x.id))}</small><small>총 사육비(구입비 제외) {money(cattleOperatingCost(x.id))}</small>{x.expectedSalePrice>0&&<small>예상 순수익 {money(estimatedMargin(x))} <span className="hint">(구입비·등록 사료비·추가 비용 반영)</span></small>}<div className="rowActions"><button type="button" onClick={()=>{setWeightCattleId(weightCattleId===x.id?null:x.id);setWeightDate(today());}}>체중 기록</button></div>{weightCattleId===x.id&&<div className="form"><b>날짜별 체중 측정</b><label>측정일<input type="date" value={weightDate} onChange={e=>setWeightDate(e.target.value)}/></label><label>체중 (kg)<input type="number" min="0" step="0.1" value={weightEntry} onChange={e=>setWeightEntry(e.target.value)} placeholder="예: 345.5"/></label><label>메모<input value={weightMemo} onChange={e=>setWeightMemo(e.target.value)} placeholder="예: 출하 전 측정"/></label><button className="primary full" onClick={()=>addWeightRecord(x.id)}>체중 저장</button></div>}{weightRecords.filter(r=>r.cattleId===x.id).slice(0,5).map((r,i,arr)=><div className="listrow" key={r.id}><b>{r.date} · {r.weight}kg</b><small>{r.memo||"체중 측정"}{arr[i+1]?` · 이전 대비 ${r.weight-arr[i+1].weight>=0?"+":""}${(r.weight-arr[i+1].weight).toFixed(1)}kg`:""}</small></div>)}{x.vaccination&&<small>백신·질병: {x.vaccination}</small>}<div className="rowActions"><button type="button" onClick={()=>{setFeedCattleId(feedCattleId===x.id?null:x.id);setFeedDate(today());}}>사료 급여 기록</button></div><div className="rowActions"><button type="button" onClick={()=>{setExpenseCattleId(expenseCattleId===x.id?null:x.id);setExpenseDate(today());}}>약품·운송비 등록</button></div>{expenseCattleId===x.id&&<div className="form"><b>개체별 추가 사육비 등록</b><label>비용 발생일<input type="date" value={expenseDate} onChange={e=>setExpenseDate(e.target.value)}/></label><label>비용 종류<select value={expenseType} onChange={e=>setExpenseType(e.target.value)}><option>약품·치료비</option><option>운송비</option><option>진료비</option><option>기타 비용</option></select></label><label>금액 (원)<input type="number" min="1" step="1" value={expenseAmount} onChange={e=>setExpenseAmount(e.target.value)} placeholder="실제 지출 금액"/></label><label>메모<input value={expenseMemo} onChange={e=>setExpenseMemo(e.target.value)} placeholder="약품명, 치료 내용, 운송 내역"/></label><button className="primary full" onClick={()=>addCattleExpense(x.id)}>비용 저장</button></div>}{cattleExpenses.filter(r=>r.cattleId===x.id).slice(0,5).map(r=><div className="listrow" key={r.id}><b>💊 {r.date} · {r.expenseType}</b><small>{money(r.amount)}{r.memo&&" · "+r.memo}</small></div>)}{feedCattleId===x.id&&<div className="form"><b>사료 급여량·비용 등록</b><label>급여일<input type="date" value={feedDate} onChange={e=>setFeedDate(e.target.value)}/></label><label>사료 종류<select value={feedType} onChange={e=>setFeedType(e.target.value)}><option>TMR</option><option>배합사료</option><option>볏짚</option><option>건초</option><option>기타</option></select></label><label>급여량 (kg)<input type="number" min="0" step="0.1" value={feedQuantity} onChange={e=>setFeedQuantity(e.target.value)} placeholder="예: 8"/></label><label>kg당 단가 (원)<input type="number" min="0" step="1" value={feedUnitPrice} onChange={e=>setFeedUnitPrice(e.target.value)} placeholder="예: 650"/></label><small>예상 비용: {money((Number(feedQuantity)||0)*(Number(feedUnitPrice)||0))}</small><label>메모<input value={feedMemo} onChange={e=>setFeedMemo(e.target.value)} placeholder="급여 시간, 특이사항"/></label><button className="primary full" onClick={()=>addFeedRecord(x.id)}>사료 기록 저장</button></div>}{feedRecords.filter(r=>r.cattleId===x.id).slice(0,5).map(r=><div className="listrow" key={r.id}><b>🌾 {r.date} · {r.feedType} {r.quantityKg}kg</b><small>{money(r.totalCost)}{r.memo&&" · "+r.memo}</small></div>)}<div className="rowActions"><button type="button" onClick={()=>{setVaccineCattleId(vaccineCattleId===x.id?null:x.id);setVaccineDueDate(today());}}>접종 알림 등록</button></div>{vaccineCattleId===x.id&&<div className="form"><b>예방접종 예정 등록</b><label>백신명<input value={vaccineName} onChange={e=>setVaccineName(e.target.value)} placeholder="예: 구제역 백신"/></label><label>접종 예정일<input type="date" value={vaccineDueDate} onChange={e=>setVaccineDueDate(e.target.value)}/></label><label>메모<input value={vaccineMemo} onChange={e=>setVaccineMemo(e.target.value)} placeholder="예: 2차 접종"/></label><button className="primary full" onClick={()=>addVaccineReminder(x.id)}>알림 저장</button></div>}{vaccineReminders.filter(r=>r.cattleId===x.id).map(r=><div className="listrow" key={r.id}><b>💉 {r.name} · {r.status}</b><small>{r.dueDate}{r.memo&&" · "+r.memo}</small>{r.status==="예정"&&<button type="button" onClick={()=>completeVaccineReminder(r.id)}>접종 완료</button>}</div>)}{x.saleDate&&<small>출하 예정일: {x.saleDate}</small>}<div className="rowActions"><button type="button" onClick={()=>{setSaleCattleId(saleCattleId===x.id?null:x.id);setActualSaleDate(today());setActualSalePrice(x.actualSalePrice===null||x.actualSalePrice===undefined?"":String(x.actualSalePrice));}}>실제 출하 정산</button></div>{x.actualSalePrice!==null&&x.actualSalePrice!==undefined&&x.actualSaleDate&&<small>출하 완료: {x.actualSaleDate} · 실제 정산 {money(x.actualSalePrice)} · 실제 손익 {money(x.actualSalePrice-x.purchaseCost-cattleOperatingCost(x.id))}</small>}{saleCattleId===x.id&&<div className="form"><b>실제 출하 정산 입력</b><label>실제 출하일<input type="date" value={actualSaleDate} onChange={e=>setActualSaleDate(e.target.value)}/></label><label>실제 정산금액 (원)<input type="number" min="1" value={actualSalePrice} onChange={e=>setActualSalePrice(e.target.value)} placeholder="도축·판매 후 실제 정산액"/></label><button className="primary full" onClick={()=>saveActualSale(x.id)}>정산 저장</button></div>}<div className="rowActions"><button type="button" onClick={()=>startEditCattle(x)}>수정</button><button type="button" onClick={()=>deleteCattle(x.id)}>삭제</button><button type="button" onClick={()=>setHealthCattleId(healthCattleId===x.id?null:x.id)}>건강 기록</button></div>{healthCattleId===x.id&&<div className="form"><b>날짜별 접종·진료 기록</b><label>기록 날짜<input type="date" value={healthDate} onChange={e=>setHealthDate(e.target.value)}/></label><label>기록 종류<select value={healthType} onChange={e=>setHealthType(e.target.value)}><option>예방접종</option><option>구충</option><option>진료</option><option>질병</option><option>치료</option><option>기타</option></select></label><label>내용<textarea value={healthDescription} onChange={e=>setHealthDescription(e.target.value)} placeholder="백신명, 접종 부위, 증상, 치료 내용 등"/></label><button className="primary full" onClick={()=>addHealthRecord(x.id)}>건강 기록 저장</button></div>}{healthRecords.filter(r=>r.cattleId===x.id).map(r=><div className="listrow" key={r.id}><b>{r.type}</b><small>{r.date} · {r.description}</small></div>)}{editCattleId===x.id&&<div className="form"><b>개체 정보 수정</b><label>개체번호<input value={tag} onChange={e=>setTag(e.target.value)}/></label><label>구분<select value={kind} onChange={e=>setKind(e.target.value)}><option>송아지</option><option>암소</option><option>거세우</option><option>번식우</option></select></label><label>출생일<input type="date" value={birth} onChange={e=>setBirth(e.target.value)}/></label><label>성별<select value={sex} onChange={e=>setSex(e.target.value)}><option>미선택</option><option>암</option><option>수</option><option>거세</option></select></label><label>현재 체중 (kg)<input type="number" min="0" step="0.1" value={weight} onChange={e=>setWeight(e.target.value)}/></label><label>백신·질병 기록<textarea value={vaccination} onChange={e=>setVaccination(e.target.value)}/></label><label>출하 예정일<input type="date" value={saleDate} onChange={e=>setSaleDate(e.target.value)}/></label><label>개체 구입비 (원)<input type="number" min="0" value={purchaseCost} onChange={e=>setPurchaseCost(e.target.value)}/></label><label>예상 출하 금액 (원)<input type="number" min="0" value={expectedSalePrice} onChange={e=>setExpectedSalePrice(e.target.value)}/></label><button className="primary full" onClick={saveCattleEdit}>수정 내용 저장</button><button type="button" onClick={()=>setEditCattleId(null)}>취소</button></div>}</div>)}{!cattle.length&&<p className="empty">개체번호를 입력해 한우를 등록하세요.</p>}</section>}
 {tab==="계산기"&&<section className="panel"><h2>농업 계산기</h2><div className="form"><h3>비료 사용량 계산</h3><p className="hint">면적과 10a(약 302.5평)당 기준량을 입력하세요.</p><label>재배 면적 (평)<input type="number" value={area} onChange={e=>setArea(e.target.value)} placeholder="예: 1000"/></label><label>10a당 비료량 (kg)<input type="number" value={fert} onChange={e=>setFert(e.target.value)} placeholder="예: 20"/></label><button className="primary full" onClick={()=>setFertResult(Number(area)>0&&Number(fert)>=0?Number(area)*Number(fert)/302.5:null)}>계산하기</button>{fertResult!==null&&<div className="result">필요 비료량 <b>{fertResult.toFixed(1)} kg</b></div>}</div><p className="warning">※ 입력한 기준량에 따른 단순 계산입니다. 실제 시비량은 토양검정·작물·비료 성분과 제품 표시사항을 확인하세요.</p></section>}
 {tab==="수입·지출"&&<section className="panel"><h2>농장 수입·지출</h2><div className="stats two"><article><span>수입</span><b className="green">{money(income)}</b></article><article><span>지출</span><b className="red">{money(expense)}</b></article></div><div className="form"><div className="toggle"><button className={txType==="지출"?"selected":""} onClick={()=>setTxType("지출")}>지출</button><button className={txType==="수입"?"selected":""} onClick={()=>setTxType("수입")}>수입</button></div><label>항목<input value={category} onChange={e=>setCategory(e.target.value)} placeholder="예: 사료비, 벼 판매"/></label><label>금액 (원)<input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="금액 입력"/></label><label>메모<input value={memo} onChange={e=>setMemo(e.target.value)}/></label><button className="primary full" onClick={addMoney}>내역 저장</button></div>{transactions.map(x=><div className="listrow moneyrow" key={x.id}><div><b>{x.category}</b><small>{x.date} · {x.memo}</small></div><strong className={x.type==="수입"?"green":"red"}>{x.type==="수입"?"+":"-"}{money(x.amount)}</strong></div>)}</section>}
 {tab==="AI상담"&&<section className="panel"><h2>AI 농업 상담</h2><p className="hint">벼 병해충, 한우 사양, 농자재 사용법 등을 질문할 수 있는 상담 화면입니다.</p><div className="chatIntro">🤖<b>팜비서 AI 상담</b><span>질문을 입력하면 상담 준비를 도와드려요.</span></div><button className="primary full" onClick={()=>setNotice("AI 상담 연결은 다음 개발 단계에서 API 설정 후 활성화됩니다.")}>AI 상담 연결 준비</button><p className="warning">현재는 화면 시제품입니다. 실제 병해충 진단·농약 추천 AI는 검증된 데이터와 전문 API 연결 후 제공됩니다.</p></section>}
 <footer>팜비서 v0.3 · 농업 정보는 지역·품종·재배 조건에 따라 달라질 수 있습니다.</footer></main>;
}
