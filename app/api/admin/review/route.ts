import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user=await currentUser()
 if(!user||(user.role!=='ADMIN'&&user.role!=='SUPER_ADMIN')) return NextResponse.json({error:'Admin only.'},{status:403})
 const b=await req.json().catch(()=>({}))
 const kind=String(b.kind||''), id=String(b.id||''), decision=String(b.decision||'')
 if(kind==='application'){
  if(!['APPROVED','REJECTED','UNDER_REVIEW','INFO_REQUESTED','SUSPENDED'].includes(decision)) return NextResponse.json({error:'Invalid decision.'},{status:400})
  const app=await db.advertiserApplication.update({where:{id},data:{status:decision as any,updatedAt:new Date()}})
  if(decision==='APPROVED') await db.user.update({where:{id:app.applicantId},data:{role:'ADVERTISER',updatedAt:new Date()}})
  await db.auditLog.create({data:{id:newId(),actorId:user.id,action:'review_application_'+decision.toLowerCase(),entity:'AdvertiserApplication',entityId:id}})
  await db.notification.create({data:{id:newId(),userId:app.applicantId,title:'Advertiser application '+decision.toLowerCase().replace('_',' '),body:'Your application for '+app.businessName+' is now '+decision+'.'}})
 } else if(kind==='verification'){
  if(!['APPROVED','REJECTED','WAIVED'].includes(decision)) return NextResponse.json({error:'Invalid decision.'},{status:400})
  const v=await db.memberVerification.update({where:{id},data:{status:decision as any,reviewedById:user.id,reviewedAt:new Date()}})
  if(decision==='APPROVED'&&v.step==='IDENTITY'){const u=await db.user.findUnique({where:{id:v.userId}});if(u?.role==='MEMBER')await db.user.update({where:{id:v.userId},data:{role:'VERIFIED_MEMBER',updatedAt:new Date()}})}
  await db.auditLog.create({data:{id:newId(),actorId:user.id,action:'review_verification_'+decision.toLowerCase(),entity:'MemberVerification',entityId:id}})
  await db.notification.create({data:{id:newId(),userId:v.userId,title:'Verification '+decision.toLowerCase(),body:'Your '+v.step+' verification is '+decision+'.'}})
 } else return NextResponse.json({error:'Invalid kind.'},{status:400})
 return NextResponse.json({ok:true})
}
