
import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user:any=await currentUser()
 if(!user) return NextResponse.json({error:'Log in first.'},{status:401})
 if(!['ADVERTISER','ADMIN','SUPER_ADMIN'].includes(user.role)) return NextResponse.json({error:'Only approved advertisers can create campaigns.'},{status:403})
 const b=await req.json().catch(()=>({})); const g=(k:string)=>String(b[k]||'').trim()
 if(g('title').length<3||!g('categoryId')||g('description').length<20||!g('startDate')||!g('endDate')) return NextResponse.json({error:'Complete title, category, description (20+ characters) and dates.'},{status:400})
 const type=g('campaignType')||'free'
 if(type!=='free'&&type!=='non_monetary'&&g('qualifyingConditions').length<10) return NextResponse.json({error:'Paid campaigns must state clear qualifying conditions.'},{status:400})
 const tasks=Array.isArray(b.tasks)?b.tasks.filter((t:any)=>String(t.title||'').trim()&&String(t.instructions||'').trim()).slice(0,20):[]
 if(!tasks.length) return NextResponse.json({error:'Add at least one task.'},{status:400})
 const data:any={id:newId(),ownerId:user.id,title:g('title'),category:g('categoryId'),objective:g('objective')||null,description:g('description'),campaignType:type,rewardAmountNgn:b.rewardAmountNgn?Number(b.rewardAmountNgn):null,rewardUnit:g('rewardUnit')||null,commissionPercent:b.commissionPercent?Number(b.commissionPercent):null,qualifyingConditions:g('qualifyingConditions')||null,eligibilityLevel:g('eligibilityLevel')||'open',country:g('country')||'Nigeria',requiredChannels:Array.isArray(b.requiredChannels)?b.requiredChannels.map(String):[],startDate:new Date(g('startDate')),endDate:new Date(g('endDate')),maxParticipants:b.maxParticipants?Number(b.maxParticipants):null,status:b.submit?'SUBMITTED':'DRAFT',createdAt:new Date(),updatedAt:new Date(),tasks:{create:tasks.map((t:any)=>({id:newId(),title:String(t.title),instructions:String(t.instructions),channel:String(t.channel||'')}))}}
 const c=await (db as any).campaign.create({data})
 await db.notification.create({data:{id:newId(),userId:user.id,title:'Campaign '+(b.submit?'submitted':'saved as draft'),body:c.title}})
 return NextResponse.json({ok:true,id:c.id})
}
