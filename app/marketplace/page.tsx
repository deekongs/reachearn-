
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import JoinButton from '@/components/JoinButton'
import ReportButton from '@/components/ReportButton'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser().catch(()=>null);const now=new Date()
 const campaigns=await (db as any).campaign.findMany({where:{status:'APPROVED',startDate:{lte:now},endDate:{gte:now}},include:{tasks:true,owner:{include:{profile:true}},_count:{select:{participations:true}}},orderBy:{createdAt:'desc'}})
 const mine=user?await (db as any).participation.findMany({where:{userId:user.id}}):[]
 const codeFor=(id:string)=>mine.find((p:any)=>p.campaignId===id)?.referralCode
 return <main className="wrap">
  <section className="page-hero"><h1>Campaign marketplace</h1><p>Live, admin-approved campaigns you can join and earn from. See something deceptive? Report it and we will review.</p></section>
  {campaigns.length===0?<div className="card empty"><div className="icon">🌱</div><h3>No live campaigns yet</h3><p className="muted">Approved campaigns will appear here. Check back soon.</p></div>:
  <section className="grid">{campaigns.map((c:any)=><div className="card lift campaign-card" key={c.id}>
   <div style={{display:'flex',justifyContent:'space-between',gap:8}}><span className="badge">{c.category}</span>
   {c.rewardAmountNgn?<span className="reward">₦{c.rewardAmountNgn.toLocaleString()}<small> {c.rewardUnit}</small></span>:c.commissionPercent?<span className="reward">{c.commissionPercent}%<small> commission</small></span>:<span className="badge">Free</span>}</div>
   <h3 style={{margin:'14px 0 6px'}}>{c.title}</h3><p className="muted">{c.description}</p>
   {c.qualifyingConditions&&<p className="qualify"><b>Qualifies when:</b> {c.qualifyingConditions}</p>}
   <p className="muted">By <b>{c.owner.profile?.displayName||'Verified advertiser'}</b> · {c._count.participations} joined · ends {new Date(c.endDate).toLocaleDateString('en-NG')}</p>
   <div className="card-action">{user?<JoinButton campaignId={c.id} joinedCode={codeFor(c.id)}/>:<a className="btn" href="/register">Register to join</a>}
   {user&&c.ownerId!==user.id&&<ReportButton campaignId={c.id}/>}</div>
  </div>)}</section>}
 </main>
}
