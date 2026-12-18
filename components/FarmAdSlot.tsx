export default function FarmAdSlot({placement}:{placement:"home"|"community"}){
 if(process.env.NEXT_PUBLIC_SHOW_AD_PLACEHOLDER!=="true")return null;
 return <aside aria-label="광고 예정 영역" style={{border:"1px dashed #aebbae",borderRadius:12,padding:14,textAlign:"center",margin:"12px 0"}}><small>광고 영역 · {placement==="home"?"홈":"커뮤니티"}</small><p>광고 서비스 연결 준비 중</p></aside>;
}
