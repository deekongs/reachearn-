
import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user=await currentUser()
 if(!user||(user.role!=='ADMIN'&&user.role!=='SUPER_ADMIN')) return NextResponse.json({error:'Admin only.'},{status:403})
 const b=await req.json().catch(()=>({}));const decision=String(b.decision||''),note=String(b.note||'').trim()
 if(!['APPROVED','REJECTED','INFO_REQUESTED','PAUSED','SUSPENDED'].includes(decision)) return NextResponse.json({error:'Invalid decision.'},{status:400})
 if(decision==='INFO_REQUESTED'&&note.length<5) return NextResponse.json({error:'State the information needed.'},{status:400})
 const c=await (db as any).campaign.update({where:{id:String(b.id||'')},data:{status:decision,reviewerNote:note||null,updatedAt:new Date()}})
 await db.auditLog.create({data:{id:newId(),actorId:user.id,action:'campaign_'+decision.toLowerCase(),entity:'Campaign',entityId:c.id,metadata:{note}}})
 await db.notification.create({data:{id:newId(),userId:c.ownerId,title:'Campaign update',body:c.title+' is now '+decision+'.'+(note?' '+note:'')}})
 return NextResponse.json({ok:true})
}
