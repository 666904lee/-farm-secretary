import { ImageResponse } from "next/og";
export const dynamic = "force-static";
export function GET() {
 return new ImageResponse(
  {type:"div",props:{style:{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",background:"#245b3b"},children:{type:"svg",props:{width:384,height:384,viewBox:"0 0 512 512",children:[{type:"path",props:{d:"M256 390V222",fill:"none",stroke:"#fff",strokeWidth:24,strokeLinecap:"round"}},{type:"path",props:{d:"M256 274c-94 0-142-48-142-128 94 0 142 48 142 128Z",fill:"#b9e6a7"}},{type:"path",props:{d:"M256 222c0-84 48-132 142-132 0 84-48 132-142 132Z",fill:"#e0f5cf"}},{type:"path",props:{d:"M168 390h176",stroke:"#fff",strokeWidth:24,strokeLinecap:"round"}}]}}}} as unknown as React.ReactElement,
  {width:512,height:512}
 );
}
