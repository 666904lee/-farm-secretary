"use client";
import { useState } from "react";
import { getSupabaseBrowserClient } from "../../../lib/supabase/client";
export default function DeleteAccountPage(){
 const [confirm,setConfirm]=useState(false);
 const [notice,setNotice]=useState("");
 async function requestDeletion(){
  const client=getSupabaseBrowserClient();
  if(!client){setNotice("서비스 연결을 확인해 주세요.");return;}
  const {data,error}=await client.auth.getUser();
  if(error||!data.user){setNotice("먼저 로그인해 주세요. 로그인할 수 없다면 아래 문의 주소로 연락해 주세요.");return;}
  const subject=encodeURIComponent("팜비서 회원탈퇴 요청");
  const body=encodeURIComponent("팜비서 계정 및 관련 농장 기록 삭제를 요청합니다.\n가입 이메일: "+(data.user.email||"")+"\n본인 확인 및 삭제 절차를 안내해 주세요.");
  window.location.href="mailto:lee666904@gmail.com?subject="+subject+"&body="+body;
  setNotice("메일 앱에서 요청을 직접 발송해 주세요. 메일 발송만으로 삭제가 완료되지는 않습니다.");
 }
 return <main style={{maxWidth:600,margin:"auto",padding:24}}><h1>회원탈퇴 및 데이터 삭제 요청</h1><p>탈퇴 처리 시 계정과 농장 기록, 일정, 장부, 활동 기록 등이 삭제될 수 있으며 복구할 수 없습니다. 필요한 기록은 미리 보관하세요.</p><p>현재는 운영자에게 삭제를 요청하는 방식입니다. 본인 확인 후 처리 여부를 안내합니다.</p><label><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)}/> 삭제 안내를 읽고 탈퇴 요청에 동의합니다.</label><p><button disabled={!confirm} onClick={requestDeletion}>회원탈퇴 요청 메일 작성</button></p><p role="status">{notice}</p><p>문의: <a href="mailto:lee666904@gmail.com">lee666904@gmail.com</a></p><a href="/">팜비서 홈으로</a></main>;
}
