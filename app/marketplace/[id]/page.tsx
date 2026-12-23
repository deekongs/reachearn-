
import { notFound } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import JoinButton from '@/components/JoinButton'
import ReportButton from '@/components/ReportButton'
import SubmitCompletion from '@/components/SubmitCompletion'
export const dynamic='force-dynamic'
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params
 const user=await currentUser().catch(()=>null)
 const c=await (db as any).campaign.findUnique({where:{id},include:{tasks:true,owner:{include:{profile:true}},_count:{select:{participations:true}}}})
 if(!c||(c.status!=='APPROVED'&&c.ownerId!==user?.id&&user?.role!=='ADMIN'&&user?.role!=='SUPER_ADMIN')) notFound()
 const mine=user?await (db as any).participation.findFirst({where:{campaignId:id,userId:user.id}}):null
 const mySubs=user?await (db as any).submission.findMany({where:{campaignId:id,userId:user.id},orderBy:{createdAt:'desc'}}).catch(()=>[]):[]
 return <main className="wrap">
  <a href="/marketplace">← Back to marketplace</a>
  <section className="market-cover" style={{borderRadius:22,marginTop:16,padding:30}}>
   <div><span className="market-cat">{c.category}</span>
   <h1 style={{margin:'8px 0',fontSize:34}}>{c.title}</h1>
   <p style={{margin:0,opacity:.9}}>By {c.owner.profile?.displayName||'Verified advertiser'} · {c._count.participations} joined · {new Date(c.startDate).toLocaleDateString('en-NG')} to {new Date(c.endDate).toLocaleDateString('en-NG')}</p></div>
   {c.rewardAmountNgn?<span className="market-reward">₦{c.rewardAmountNgn.toLocaleString()}<small>{c.rewardUnit}</small></span>
    :c.commissionPercent?<span className="market-reward">{c.commissionPercent}%<small>commission</small></span>:null}
  </section>
  <section className="pf-card" style={{marginTop:20}}>
   <h2>About this campaign</h2>
   <p className="prewrap" style={{fontSize:16.5,lineHeight:1.65}}>{c.description}</p>
   {c.objective&&<><h3>Objective</h3><p className="prewrap muted">{c.objective}</p></>}
   {c.qualifyingConditions&&<><h3>Qualifying conditions</h3><p className="qualify prewrap">{c.qualifyingConditions}</p></>}
   {(c.requiredChannels||[]).length>0&&<><h3>Required channels</h3>
    <div className="chip-row">{c.requiredChannels.map((ch:string)=><span className="chip on" key={ch}>{ch}</span>)}</div></>}
   {c.tasks?.length>0&&<><h3>Tasks</h3>{c.tasks.map((t:any,i:number)=>
    <div className="card" key={t.id} style={{marginBottom:10}}><b>{i+1}. {t.title}</b>
    <p className="muted prewrap" style={{margin:'5px 0'}}>{t.instructions}</p>
    {t.channel&&<span className="badge">{t.channel}</span>}</div>)}</>}
   <div style={{marginTop:20,display:'flex',gap:12,flexWrap:'wrap',alignItems:'center'}}>
{user&&c.ownerId===user.id?(
  <div>
    <span className="badge">This is your campaign</span>
    <p className="muted" style={{margin:'8px 0 0'}}>
      Campaign creators cannot join or earn from their own campaigns.
    </p>
    <a className="btn secondary" href="/dashboard?section=submissions" style={{marginTop:12}}>
      Review submissions
    </a>
  </div>
):user?(
  <JoinButton campaignId={c.id} joinedCode={mine?.referralCode}/>
):(
  <a className="btn big" href="/register">Register to join</a>
)}    {user&&mine&&c.ownerId!==user.id&&<ReportButton campaignId={c.id}/>}
   </div>
  </section>
  {user&&mine&&c.ownerId!==user.id&&(()=>{
 const latest=mySubs[0]
 if(latest?.status==='PENDING') return (
  <section className="pf-card" style={{marginTop:20}}>
   <h2>✅ Already submitted</h2>
   <p className="muted">
    Your completion submission is awaiting review. You do not need to submit again.
   </p>
   <a className="btn big" href="/dashboard?section=submissions">
    Check your submission record
   </a>
  </section>
 )
 if(latest?.status==='APPROVED') return (
  <section className="pf-card" style={{marginTop:20}}>
   <h2>🎉 Submission approved</h2>
   <p className="muted">
    Your submission was approved and your earning has been recorded.
   </p>
   <a className="btn big" href="/dashboard?section=submissions">
    View your earnings
   </a>
  </section>
 )
 return <>
  {latest?.status==='REJECTED'&&(
   <section className="pf-card" style={{marginTop:20}}>
    <h2>Submission rejected</h2>
    <p className="muted">
     {latest.reviewerNote||'Please correct the submission and try again.'}
    </p>
   </section>
  )}
  <SubmitCompletion campaignId={c.id}/>
 </>
})()}
  {mySubs.length>0&&c.ownerId!==user?.id&&<section className="pf-card" style={{marginTop:20}}><h2>Your submissions</h2>
   {mySubs.map((s:any)=><div key={s.id} style={{padding:'12px 0',borderBottom:'1px solid var(--line)'}}>
    <span className="badge">{s.status}</span> <span className="muted">{s.createdAt.toLocaleString('en-NG',{timeZone:'Africa/Lagos',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</span>
    {s.linkUrl&&<p><a href={s.linkUrl} target="_blank" rel="noreferrer">{s.platform||'Link'}: {s.linkUrl}</a></p>}
    {s.reviewerNote&&<p className="muted">Reviewer: {s.reviewerNote}</p>}
   </div>)}
  </section>}
 </main>
}
