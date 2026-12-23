
import { redirect, notFound } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import CampaignForm from '@/components/CampaignForm'
export const dynamic='force-dynamic'
const day=(d:any)=>d?new Date(d).toISOString().slice(0,10):''
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params
 const user:any=await currentUser(); if(!user) redirect('/login')
 const c=await (db as any).campaign.findUnique({where:{id},include:{tasks:true}})
 if(!c) notFound()
 const isAdmin=user.role==='ADMIN'||user.role==='SUPER_ADMIN'
 if(c.ownerId!==user.id&&!isAdmin) notFound()
 if(!['DRAFT','REJECTED','INFO_REQUESTED'].includes(c.status)){
  return <main className="wrap"><section className="page-hero"><h1>Campaign locked</h1>
  <p>This campaign is {c.status.toLowerCase().replace('_',' ')} and cannot be edited right now.</p></section>
  <p><a className="btn" href="/dashboard?section=campaigns">Back to my campaigns</a></p></main>
 }
 const initial={id:c.id,title:c.title,categoryId:c.category,objective:c.objective||'',description:c.description,
  campaignType:c.campaignType,rewardAmountNgn:c.rewardAmountNgn||'',rewardUnit:c.rewardUnit||'per signup',
  commissionPercent:c.commissionPercent||'',qualifyingConditions:c.qualifyingConditions||'',
  eligibilityLevel:c.eligibilityLevel,country:c.country,requiredChannels:c.requiredChannels||[],
  startDate:day(c.startDate),endDate:day(c.endDate),maxParticipants:c.maxParticipants||'',
  status:c.status,reviewerNote:c.reviewerNote||'',
  tasks:c.tasks.map((t:any)=>({title:t.title,instructions:t.instructions,channel:t.channel||'WhatsApp'}))}
 return <main className="wrap">
  <section className="page-hero"><h1>Continue campaign</h1>
  <p>Pick up where you left off. Save as draft again, or submit for approval when ready.</p></section>
  <CampaignForm initial={initial}/>
 </main>
}
