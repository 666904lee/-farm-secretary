"use client";

import {useEffect, useRef, useState} from "react";
import type {FormEvent} from "react";

export type PurchaseEdit = {date:string;amount:number;memo:string};
type Props={
  initial:PurchaseEdit;
  onClose:()=>void;
  onSave:(updated:PurchaseEdit)=>Promise<void>;
};

export default function FeedPurchaseEditor({initial,onClose,onSave}:Props){
  const ref=useRef<HTMLDialogElement>(null);
  const [details]=useState(()=>JSON.parse(initial.memo.slice(5)));
  const [date,setDate]=useState(initial.date);
  const [name,setName]=useState(String(details.name||""));
  const [vendor,setVendor]=useState(String(details.vendor||""));
  const [quantity,setQuantity]=useState(String(details.bags??""));
  const [weight,setWeight]=useState(String(details.kg??25));
  const [amount,setAmount]=useState(String(initial.amount));
  const [paid,setPaid]=useState(String(details.paid??initial.amount));
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const bulk=Boolean(details.bulk);
  const bags=Number(quantity),total=Number(amount),payment=Number(paid);
  const kg=bulk?1:Number(weight);
  const format=(n:number)=>n.toLocaleString("ko-KR",{maximumFractionDigits:2});
  useEffect(()=>{
    const el=ref.current!;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    el.showModal();
    return ()=>{el.close();document.body.style.overflow=previous;};
  },[]);
  async function submit(e:FormEvent){
    e.preventDefault();
    if(busy)return;
    if(!date||!name.trim()||!Number.isSafeInteger(bags)||bags<1||!Number.isFinite(kg)||kg<=0||
       !Number.isSafeInteger(total)||total<=0||!paid.trim()||!Number.isSafeInteger(payment)||payment<0){
      setError("구매일, 사료명, 수량과 금액을 확인해 주세요.");return;
    }
    if(payment>total){setError("지급액이 총 구매비용보다 커요. 완납했다면 ‘전액 지급’을 눌러 주세요.");return;}
    setBusy(true);setError("");
    const memo="사료구매 "+JSON.stringify({...details,name:name.trim(),vendor:vendor.trim(),bags,
      kg:bulk?"1":weight,price:total/bags,paid:payment});
    try{
      await onSave({date,amount:total,memo});
      onClose();
    }catch{
      setError("수정 결과를 확인하지 못했어요. 새로고침 후 구매 내역을 확인해 주세요.");
      setBusy(false);
    }
  }
  return <dialog ref={ref} className="fb-edit" aria-labelledby="edit-purchase-title"
    onCancel={e=>{e.preventDefault();if(!busy)onClose();}}>
    <form className="form" onSubmit={submit}>
      <div className="fb-heading"><h2 id="edit-purchase-title">사료 구매 수정</h2>
        <button className="fb-btn" type="button" onClick={onClose} disabled={busy}>닫기</button>
      </div>
      <fieldset disabled={busy}>
        <label>구매일<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label>
        <label>사료명<input required value={name} onChange={e=>setName(e.target.value)}/></label>
        <label>거래처<input value={vendor} onChange={e=>setVendor(e.target.value)}/></label>
        <div className="fb-edit-qty">
          <label>{bulk?"입고 중량 (kg)":"구매 포대 수"}<input required inputMode="numeric" type="number" min="1" step="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
          {!bulk&&<label>한 포 무게 (kg)<input required inputMode="decimal" type="number" min="0.01" step="any" value={weight} onChange={e=>setWeight(e.target.value)}/></label>}
        </div>
        <label>총 구매비용 (원)<input type="number" required min="1" inputMode="numeric" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
        <div className="fb-pay">
          <label>누적 지급액 (원)<input type="number" required min="0" inputMode="numeric" value={paid} onChange={e=>setPaid(e.target.value)}/></label>
          <button type="button" className="secondary" onClick={()=>setPaid(amount)}>전액 지급</button>
        </div>
        <div className="fb-edit-result" aria-live="polite">
          <span>{bulk?"kg당":"포대당"} 가격 <b>{bags>0&&total>0?format(total/bags)+"원":"—"}</b></span>
          <span>총 중량 <b>{bags>0&&kg>0?format(bags*kg)+"kg":"—"}</b></span>
          <span>미결제 잔액 <b>{payment<=total&&paid!==""?format(total-payment)+"원":"지급액 확인"}</b></span>
        </div>
      </fieldset>
      <div className="fb-edit-actions">
        {error&&<p role="alert">{error}</p>}
        <button className="secondary" type="button" onClick={onClose} disabled={busy}>취소</button>
        <button className="primary" type="submit" disabled={busy}>{busy?"저장 중…":"수정 내용 저장"}</button>
      </div>
    </form>
  </dialog>;
}
