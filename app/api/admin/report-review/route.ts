
import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user=await currentUser()
 if(!user||(user.role!=='ADMIN'&&user.role!=='SUPER_ADMIN')) return NextResponse.json({error:'Admin only.'},{status:403})
 const b=await req.json().catch(()=>({}));const decision=String(b.decision||'')
 if(!['dismiss','suspend'].includes(decision)) return NextResponse.json({error:'Invalid decision.'},{status:400})
 const report=await (db as any).campaignReport.findUnique({where:{id:String(b.id||'')},include:{campaign:true}})
 if(!report) return NextResponse.json({error:'Report not found.'},{status:404})
 await (db as any).campaignReport.update({where:{id:report.id},data:{status:decision==='suspend'?'ACTIONED':'DISMISSED',reviewedAt:new Date()}})
 if(decision==='suspend'){
  await (db as any).campaign.update({where:{id:report.campaignId},data:{status:'SUSPENDED',reviewerNote:'Suspended after user reports.',updatedAt:new Date()}})
  await db.notification.create({data:{id:newId(),userId:report.campaign.ownerId,title:'Campaign suspended',body:'"'+report.campaign.title+'" was suspended after reports. Contact admin.'}})
 }
 await db.notification.create({data:{id:newId(),userId:report.reporterId,title:'Report reviewed',body:'Your report on "'+report.campaign.title+'" was '+(decision==='suspend'?'actioned and the campaign suspended.':'reviewed and dismissed.') }})
 await db.auditLog.create({data:{id:newId(),actorId:user.id,action:'report_'+decision,entity:'CampaignReport',entityId:report.id}})
 return NextResponse.json({ok:true})
}
