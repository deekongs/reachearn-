
import { NextResponse } from 'next/server'
import { currentUser,newId } from '@/lib/auth'
import { db } from '@/lib/db'
export async function POST(req:Request){
 const user:any=await currentUser()
 if(!user) return NextResponse.json({error:'Log in first.'},{status:401})
 if(!['ADVERTISER','ADMIN','SUPER_ADMIN'].includes(user.role)) return NextResponse.json({error:'Only approved advertisers can create campaigns.'},{status:403})
 const bPeek=await req.clone().json().catch(()=>({}))
 if(bPeek.submit&&user.role==='ADVERTISER'&&!user.activationPaidAt) return NextResponse.json({error:'Pay the one-time ₦1,000 advertiser activation fee before submitting a campaign. Go to /advertiser/activate'},{status:402})
 const b=await req.json().catch(()=>({})); const g=(k:string)=>String(b[k]||'').trim()
 if(g('title').length<3||!g('categoryId')||g('description').length<20||!g('startDate')||!g('endDate')) return NextResponse.json({error:'Complete title, category, description (20+ characters) and dates.'},{status:400})
 const type=['fixed_reward','non_monetary','free'].includes(g('campaignType'))?g('campaignType'):'fixed_reward'
 if(type!=='free'&&g('qualifyingConditions').length<10) return NextResponse.json({error:'Reward campaigns must state clear qualifying conditions.'},{status:400})
 if(type==='fixed_reward'&&!(Number(b.rewardAmountNgn)>0)) return NextResponse.json({error:'Enter the reward amount in naira.'},{status:400})
 if(type==='non_monetary'&&g('rewardUnit').length<3) return NextResponse.json({error:'Describe the non-monetary reward, e.g. 1GB data.'},{status:400})
 const tasks=Array.isArray(b.tasks)?b.tasks.filter((t:any)=>String(t.title||'').trim()&&String(t.instructions||'').trim()).slice(0,20):[]
 if(!tasks.length) return NextResponse.json({error:'Add at least one task.'},{status:400})
 const existing=b.id?await (db as any).campaign.findUnique({where:{id:String(b.id)}}):null
 if(b.id&&(!existing||existing.ownerId!==user.id)) return NextResponse.json({error:'Campaign not found.'},{status:404})
 if(existing&&!['DRAFT','REJECTED','INFO_REQUESTED'].includes(existing.status)) return NextResponse.json({error:'This campaign can no longer be edited.'},{status:409})
 const data:any={id:existing?existing.id:newId(),ownerId:user.id,title:g('title'),category:g('categoryId'),objective:g('objective')||null,description:g('description'),campaignType:type,rewardAmountNgn:type==='fixed_reward'?Number(b.rewardAmountNgn):null,rewardUnit:type==='free'?null:(g('rewardUnit')||null),commissionPercent:null,qualifyingConditions:g('qualifyingConditions')||null,eligibilityLevel:g('eligibilityLevel')||'open',country:g('country')||'Nigeria',requiredChannels:Array.isArray(b.requiredChannels)?b.requiredChannels.map(String):[],startDate:new Date(g('startDate')),endDate:new Date(g('endDate')),maxParticipants:b.maxParticipants?Number(b.maxParticipants):null,status:b.submit?'SUBMITTED':'DRAFT',createdAt:new Date(),updatedAt:new Date(),tasks:{create:tasks.map((t:any)=>({id:newId(),title:String(t.title),instructions:String(t.instructions),channel:String(t.channel||'')}))}}
 let c
 if(existing){
  const {id,ownerId,createdAt,tasks:taskData,...fields}=data
  await (db as any).campaignTask.deleteMany({where:{campaignId:existing.id}})
  c=await (db as any).campaign.update({where:{id:existing.id},data:{...fields,reviewerNote:b.submit?null:existing.reviewerNote,tasks:taskData}})
 }else{
  c=await (db as any).campaign.create({data})
 }
 await db.notification.create({data:{id:newId(),userId:user.id,title:'Campaign '+(b.submit?'submitted':'saved as draft'),body:c.title}})
 return NextResponse.json({ok:true,id:c.id})
}

export async function PATCH(req:Request){
 const user:any=await currentUser()
 if(!user) return NextResponse.json({error:'Log in first.'},{status:401})
 const b=await req.json().catch(()=>({}))
 const c=await (db as any).campaign.findUnique({where:{id:String(b.id||'')},include:{tasks:true}})
 if(!c||c.ownerId!==user.id) return NextResponse.json({error:'Campaign not found.'},{status:404})
 if(b.action==='delete'){
  if(!['DRAFT','REJECTED'].includes(c.status)) return NextResponse.json({error:'Only draft or rejected campaigns can be deleted.'},{status:409})
  await (db as any).campaign.delete({where:{id:c.id}})
  return NextResponse.json({ok:true})
 }
 if(b.action==='submit'){
  if(user.role==='ADVERTISER'&&!user.activationPaidAt) return NextResponse.json({error:'Pay the one-time ₦1,000 advertiser activation fee before submitting a campaign. Go to /advertiser/activate'},{status:402})
  if(!['DRAFT','REJECTED','INFO_REQUESTED'].includes(c.status)) return NextResponse.json({error:'This campaign cannot be submitted now.'},{status:409})
  if(c.title.length<3||!c.category||c.description.length<20||!c.tasks.length)
   return NextResponse.json({error:'Complete the campaign before submitting.'},{status:400})
  if(c.campaignType!=='free'&&(!c.qualifyingConditions||c.qualifyingConditions.length<10))
   return NextResponse.json({error:'Paid campaigns must state clear qualifying conditions.'},{status:400})
  await (db as any).campaign.update({where:{id:c.id},data:{status:'SUBMITTED',reviewerNote:null,updatedAt:new Date()}})
  await db.notification.create({data:{id:newId(),userId:user.id,title:'Campaign submitted',body:c.title}})
  return NextResponse.json({ok:true})
 }
 return NextResponse.json({error:'Unknown action.'},{status:400})
}
