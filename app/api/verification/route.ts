import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user=await currentUser(); if(!user) return NextResponse.json({error:'Log in first.'},{status:401})
 const b=await req.json().catch(()=>({}))
 const step=String(b.step||'')
 if(!['CONTACT','IDENTITY','FEE'].includes(step)) return NextResponse.json({error:'Invalid step.'},{status:400})
 if(step==='IDENTITY'&&(!user.profile?.idType||!user.profile?.idLast4)) return NextResponse.json({error:'Save your ID details in your profile first.'},{status:400})
 if(step==='IDENTITY'&&!(user.profile as any)?.idImageData) return NextResponse.json({error:'Upload a photo of your ID in your profile first. All ID types require photo support.'},{status:400})
 const existing=await db.memberVerification.findUnique({where:{userId_step:{userId:user.id,step:step as any}}})
 if(existing?.status==='APPROVED') return NextResponse.json({error:'Already approved.'},{status:409})
 if(existing) await db.memberVerification.update({where:{id:existing.id},data:{status:'PENDING',reviewerNote:null,reviewedById:null,reviewedAt:null,feeAmountNgn:step==='FEE'?1000:null} as any})
 else await db.memberVerification.create({data:{id:newId(),userId:user.id,step:step as any,status:'PENDING',feeAmountNgn:step==='FEE'?1000:null}})
 await db.notification.create({data:{id:newId(),userId:user.id,title:'Verification submitted',body:step+' verification is pending review.'}})
 return NextResponse.json({ok:true})
}
