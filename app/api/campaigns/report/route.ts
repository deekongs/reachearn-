
import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user=await currentUser()
 if(!user) return NextResponse.json({error:'Log in to report a campaign.'},{status:401})
 const b=await req.json().catch(()=>({}))
 const campaignId=String(b.campaignId||''),reason=String(b.reason||'').trim(),details=String(b.details||'').trim()
 if(!campaignId||reason.length<3) return NextResponse.json({error:'Choose a reason.'},{status:400})
 const campaign=await (db as any).campaign.findUnique({where:{id:campaignId}})
 if(!campaign) return NextResponse.json({error:'Campaign not found.'},{status:404})
 const joined=await (db as any).participation.findFirst({where:{campaignId,userId:user.id}})
 if(!joined) return NextResponse.json({error:'You can only report a campaign you have joined.'},{status:403})
 if(campaign.ownerId===user.id) return NextResponse.json({error:'You cannot report your own campaign.'},{status:400})
 const existing=await (db as any).campaignReport.findFirst({where:{campaignId,reporterId:user.id,status:'PENDING'}})
 if(existing) return NextResponse.json({error:'You already reported this campaign. It is under review.'},{status:409})
 const report=await (db as any).campaignReport.create({data:{id:newId(),campaignId,reporterId:user.id,reason,details:details||null}})
 const admins=await db.user.findMany({where:{role:{in:['ADMIN','SUPER_ADMIN']}}})
 for(const a of admins) await db.notification.create({data:{id:newId(),userId:a.id,title:'Campaign reported',body:'"'+campaign.title+'" was reported: '+reason}})
 return NextResponse.json({ok:true,id:report.id})
}
