import { NextResponse } from "next/server";
import { db } from "@/db";
import { visionTable, rpmBlocks, actions } from "@/db/schema";
import { eq, like } from "drizzle-orm";
export const dynamic = "force-dynamic";
const prefix = "mandala-2027-";
type SavedCell={key:string;text:string;blockId:string|null};
function decode(id:string,content:string|null):SavedCell|null{
 try {const v=JSON.parse(content||"{}");return {key:id.slice(prefix.length),text:typeof v.text==="string"?v.text:"",blockId:typeof v.blockId==="string"?v.blockId:null}}catch{return null}
}
export async function GET(){
 try{
 const [rows,blocks,items]=await Promise.all([db.select().from(visionTable).where(like(visionTable.id,prefix+"%")),db.select().from(rpmBlocks),db.select().from(actions)]);
 return NextResponse.json({cells:rows.map(r=>decode(r.id,r.content)).filter(Boolean),blocks,actions:items});
 }catch(e){console.error("mandala GET",e);return NextResponse.json({error:"Lecture Mandala impossible"},{status:500})}
}
export async function PUT(req:Request){
 try{
 const body=await req.json(),key=String(body.key||""),text=String(body.text||"").trim();
 if(!/^[0-8]-[0-8]$/.test(key)||text.length>500)return NextResponse.json({error:"Case ou texte invalide"},{status:400});
 const blockId=body.blockId?String(body.blockId):null;
 if(blockId){const found=await db.select({id:rpmBlocks.id}).from(rpmBlocks).where(eq(rpmBlocks.id,blockId));if(!found.length)return NextResponse.json({error:"Objectif RPM introuvable"},{status:400})}
 const content=JSON.stringify({text,blockId});
 await db.insert(visionTable).values({id:prefix+key,content}).onConflictDoUpdate({target:visionTable.id,set:{content}});
 return NextResponse.json({key,text,blockId});
 }catch(e){console.error("mandala PUT",e);return NextResponse.json({error:"Sauvegarde Mandala impossible"},{status:500})}
}

export async function POST(req:Request){
 try{
 const body=await req.json();const key=String(body.key||"");const text=String(body.text||"").trim();const result=String(body.result||"").trim();const purpose=String(body.purpose||"").trim();
 if(!/^[0-8]-[0-8]$/.test(key)||!result||result.length>500||text.length>500)return NextResponse.json({error:"Données invalides"},{status:400});
 const blockId=crypto.randomUUID();
 await db.transaction(async tx=>{
 await tx.insert(rpmBlocks).values({id:blockId,result,purpose,weekStart:"current",status:"active"});
 const content=JSON.stringify({text:text||result,blockId});
 await tx.insert(visionTable).values({id:prefix+key,content}).onConflictDoUpdate({target:visionTable.id,set:{content}});
 });
 return NextResponse.json({success:true,blockId});
 }catch(e){console.error("mandala POST",e);return NextResponse.json({error:"Impossible de créer et lier l'objectif"},{status:500})}
}
