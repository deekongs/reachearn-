
import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user=await currentUser()
 if(!user) return NextResponse.json({error:'Log in first.'},{status:401})
 const b=await req.json().catch(()=>({}));const decision=String(b.decision||''),note=String(b.note||'').trim()
 if(!['APPROVED','REJECTED'].includes(decision)) return NextResponse.json({error:'Invalid decision.'},{status:400})
 if(decision==='REJECTED'&&note.length<3) return NextResponse.json({error:'Tell the member why it was rejected.'},{status:400})
 const sub=await (db as any).submission.findUnique({where:{id:String(b.id||'')},include:{campaign:true}})
 if(!sub) return NextResponse.json({error:'Submission not found.'},{status:404})
 const isAdmin=user.role==='ADMIN'||user.role==='SUPER_ADMIN'
 if(!isAdmin&&sub.campaign.ownerId!==user.id) return NextResponse.json({error:'Only the campaign owner or admin can review.'},{status:403})
 if(sub.status!=='PENDING') return NextResponse.json({error:'Already reviewed.'},{status:409})
 await (db as any).submission.update({where:{id:sub.id},data:{status:decision,[STRIPPED] Date()}})
 let earning=null
 if(decision==='APPROVED'){
  earning=await (db as any).earning.create({data:{id:newId(),[STRIPPED]
 }
 await db.notification.create({data:{id:newId(),[STRIPPED] '+decision.toLowerCase(),body:'Your submission for "'+sub.campaign.title+'" was '+decision.toLowerCase()+'.'+(earning&&earning.amountNgn?' ₦'+earning.amountNgn.toLocaleString()+' recorded as earnings.':'')+(note?' '+note:'')}})
 await db.auditLog.create({data:{id:newId(),[STRIPPED]
 return NextResponse.json({ok:true})
}
