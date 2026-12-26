import { NextResponse } from "next/server";
import { db } from "@/db";
import { mandalaCells, rpmBlocks, actions } from "@/db/schema";
import { eq } from "drizzle-orm";
export const dynamic = "force-dynamic";
export async function GET() {
 try { const [cells,blocks,items]=await Promise.all([db.select().from(mandalaCells),db.select().from(rpmBlocks),db.select().from(actions)]);
 return NextResponse.json({cells,blocks,actions:items}); }
 catch(e){console.error(e);return NextResponse.json({error:"Mandala indisponible : migration de base de données nécessaire"},{status:500});}
}
export async function PUT(req:Request){
 try {const body=await req.json(); const key=String(body.key||""); const text=String(body.text||"").trim(); if(!/^[0-8]-[0-8]$/.test(key)||text.length>500)return NextResponse.json({error:"Case ou texte invalide"},{status:400});
 const blockId=body.blockId?String(body.blockId):null;
 if(blockId){const found=await db.select({id:rpmBlocks.id}).from(rpmBlocks).where(eq(rpmBlocks.id,blockId));if(!found.length)return NextResponse.json({error:"Objectif introuvable"},{status:400});}
 const [cell]=await db.insert(mandalaCells).values({key,text,blockId}).onConflictDoUpdate({target:mandalaCells.key,set:{text,blockId}}).returning();return NextResponse.json(cell);
 }catch(e){console.error(e);return NextResponse.json({error:"Échec de sauvegarde"},{status:500});}
}