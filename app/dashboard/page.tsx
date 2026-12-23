import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import ReviewButtons from '@/components/ReviewButtons'
import ResendVerification from '@/components/ResendVerification'
import CampaignReviewButtons from '@/components/CampaignReviewButtons'
import MarkReadButton from '@/components/MarkReadButton'
import ReportActions from '@/components/ReportActions'
import SubmissionActions from '@/components/SubmissionActions'
import CampaignList from '@/components/CampaignList'
export const dynamic='force-dynamic'
export default async function Page({searchParams}:{searchParams:Promise<{section?:string}>}){
 const user:any=await currentUser(); if(!user) redirect('/login')
 const {section='overview'}=await searchParams
 const isAdmin=user.role==='ADMIN'||user.role==='SUPER_ADMIN'
 const notes=await db.notification.findMany({where:{userId:user.id},orderBy:{createdAt:'desc'},take:20})
 const members=isAdmin?await db.user.findMany({include:{profile:true},orderBy:{createdAt:'desc'},take:100}):[]
 const apps=isAdmin?await db.advertiserApplication.findMany({orderBy:{createdAt:'desc'},take:100})
   :await db.advertiserApplication.findMany({where:{applicantId:user.id},orderBy:{createdAt:'desc'}})
 const allCampaigns=isAdmin?await (db as any).campaign.findMany({include:{owner:{include:{profile:true}},_count:{select:{participations:true,submissions:true}}},orderBy:{updatedAt:'desc'},take:100}):[]
 const myCampaigns=await (db as any).campaign.findMany({where:{ownerId:user.id},include:{_count:{select:{participations:true,submissions:true}}},orderBy:{updatedAt:'desc'}})
 const serialize=(list:any[])=>list.map((c:any)=>({id:c.id,title:c.title,category:c.category,description:c.description,campaignType:c.campaignType,rewardAmountNgn:c.rewardAmountNgn,rewardUnit:c.rewardUnit,commissionPercent:c.commissionPercent,status:c.status,reviewerNote:c.reviewerNote,startDate:c.startDate.toISOString(),endDate:c.endDate.toISOString(),updatedAt:(c.updatedAt||c.createdAt).toISOString(),joined:c._count?.participations||0,submissions:c._count?.submissions||0,ownerName:c.owner?.profile?.displayName||'',ownerEmail:c.owner?.email||'',reports:0,isMine:c.ownerId===user.id}))
 const joined=await (db as any).participation.findMany({where:{userId:user.id},include:{campaign:true},orderBy:{createdAt:'desc'}})
 const submissions=await (db as any).submission.findMany({where:isAdmin?{}:{OR:[{userId:user.id},{campaign:{ownerId:user.id}}]},include:{campaign:true,user:{include:{profile:true}}},orderBy:{createdAt:'desc'},take:100}).catch(()=>[])
 const earnings=await (db as any).earning.findMany({where:{userId:user.id},include:{campaign:true},orderBy:{createdAt:'desc'}}).catch(()=>[])
 const reports=isAdmin?await (db as any).campaignReport.findMany({include:{campaign:{include:{owner:{include:{profile:true}}}},reporter:{include:{profile:true}}},orderBy:{createdAt:'desc'},take:100}).catch(()=>[]):[]
 const verifs=isAdmin?await db.memberVerification.findMany({where:{status:'PENDING'},include:{user:{include:{profile:true}}},orderBy:{createdAt:'asc'}}):[]
 const link=(s:string,label:string,badge?:number)=>
  <a key={s} href={'/dashboard?section='+s} className={'side-link'+(section===s?' active':'')}>{label}{badge?<> <span className="badge">{badge}</span></>:null}</a>
 return <>
  <main className="shell-main">
   {!user.emailVerifiedAt&&<div className="card" style={{borderColor:'#e6a817',marginBottom:18}}>
     <h3>Verify your email</h3>
     <p className="muted">We sent a verification link to <b>{user.email}</b>. Some features stay locked until you verify.</p>
     <p><ResendVerification/></p></div>}
   {section==='overview'&&<><h1>Hello, {user.profile?.displayName||user.email}</h1>
    <section className="grid">
     
     <div className="card"><h3>Invite code</h3><p className="stat" style={{fontSize:24}}>{user.profile?.inviteCode}</p></div>
     <div className="card"><h3>Email</h3><p>{user.email}</p><span className="badge">{user.emailVerifiedAt?'VERIFIED':'NOT VERIFIED'}</span></div>
     {isAdmin&&<div className="card"><h3>Members</h3><div className="stat">{members.length}</div></div>}
     {isAdmin&&<div className="card"><h3>Pending reviews</h3><div className="stat">{verifs.length+apps.filter(a=>a.status==='SUBMITTED').length}</div></div>}
    </section></>}
   {section==='notifications'&&<><h1>Notifications</h1>{notes.some(n=>!n.read)&&<p><MarkReadButton/></p>}
    {notes.length===0?<div className="card empty"><div className="icon">🔔</div><h3>No notifications yet</h3><p className="muted">Updates about your campaigns and applications will appear here.</p></div>:
    <div className="note-list">{notes.map(n=><div className={'note'+(n.read?' read':' unread')} key={n.id}>
     <div className="note-dot">{n.read?'○':'●'}</div>
     <div style={{flex:1}}><b>{n.title}</b>{!n.read&&<> <span className="badge">NEW</span></>}
     <p className="muted" style={{margin:'4px 0'}}>{n.body}</p>
     <small className="muted">🕐 {n.createdAt.toLocaleString('en-NG',{timeZone:'Africa/Lagos',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})}</small></div>
    </div>)}</div>}</>}
   {section==='members'&&isAdmin&&<><h1>Members</h1>
    <div className="card tablewrap" style={{padding:0}}><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
    <tbody>{members.map(m=><tr key={m.id}><td>{m.profile?.displayName||'-'}</td><td>{m.email}</td><td>{m.profile?.phone||'-'}</td><td><span className="badge">{m.role}</span></td><td>{m.createdAt.toLocaleDateString()}</td></tr>)}</tbody></table></div></>}
   {section==='applications'&&<><h1>{isAdmin?'Advertiser applications':'My applications'}</h1>
    {apps.length===0?<p className="muted">No applications yet.</p>:
    <div className="card tablewrap" style={{padding:0}}><table><thead><tr><th>Business</th><th>Category</th><th>Contact</th><th>Status</th>{isAdmin&&<th>Action</th>}</tr></thead>
    <tbody>{apps.map(a=><tr key={a.id}><td>{a.businessName}{a.reviewerNote&&<div className="muted">{a.reviewerNote}</div>}</td><td>{a.category}</td><td>{a.email}</td><td><span className="badge">{a.status}</span></td>
    {isAdmin&&<td><ReviewButtons kind="application" id={a.id}/></td>}</tr>)}</tbody></table></div>}</>}
   {section==='verifications'&&isAdmin&&<><h1>Verification queue</h1>
    {verifs.length===0?<p className="muted">Nothing pending.</p>:
    <div className="card tablewrap" style={{padding:0}}><table><thead><tr><th>Member</th><th>Step</th><th>ID</th><th>Action</th></tr></thead>
    <tbody>{verifs.map(v=><tr key={v.id}><td>{v.user.profile?.displayName||v.user.email}</td><td>{v.step}</td><td>{v.user.profile?.idType||'-'} {v.user.profile?.idLast4?'••'+v.user.profile.idLast4:''}{v.user.profile?.idName&&<div className="muted" style={{fontSize:12}}>ID name: {v.user.profile.idName}</div>}{(v.user.profile as any)?.idImageData&&<div style={{marginTop:6}}><a href={(v.user.profile as any).idImageData} target="_blank" rel="noreferrer"><img src={(v.user.profile as any).idImageData} alt="ID photo" style={{width:110,borderRadius:8,border:'1px solid var(--line)'}}/></a></div>}</td>
    <td><ReviewButtons kind="verification" id={v.id}/></td></tr>)}</tbody></table></div>}</>}

   {section==='joined'&&<><h1>My campaigns</h1>
    {joined.length===0?<p className="muted">You have not joined any campaign yet. <a href="/marketplace">Browse the marketplace</a></p>:
    joined.map((p:any)=><div className="card" key={p.id} style={{marginBottom:12}}><b>{p.campaign.title}</b>
     <p className="muted">Referral code: <b>{p.referralCode}</b></p></div>)}</>}
   {section==='campaigns'&&<><div className="campaign-head"><div><h1>My created campaigns</h1><p className="muted">Continue drafts, submit for review and track live campaigns.</p></div><a className="btn big" href="/campaigns/new">+ Create campaign</a></div><CampaignList campaigns={serialize(myCampaigns)} mode="mine"/></>}
   {section==='campaign-review'&&isAdmin&&<><h1>Campaign review</h1>
    {allCampaigns.length===0?<p className="muted">No campaigns yet.</p>:
    <div className="card tablewrap" style={{padding:0}}><table><thead><tr><th>Title</th><th>Owner</th><th>Reward</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
    <tbody>{allCampaigns.map((c:any)=><tr key={c.id}><td>{c.title}<div className="muted">{c.qualifyingConditions}</div></td>
    <td>{c.owner.profile?.displayName||c.owner.email}</td>
    <td>{c.rewardAmountNgn?('₦'+c.rewardAmountNgn+' '+c.rewardUnit):c.campaignType}</td>
    <td>{c._count.participations}</td><td><span className="badge">{c.status}</span></td>
    <td><CampaignReviewButtons id={c.id} status={c.status}/></td></tr>)}</tbody></table></div>}</>}

   {section==='all-campaigns'&&isAdmin&&<><h1>All campaigns</h1>
    {allCampaigns.length===0?<p className="muted">No campaigns created yet.</p>:
    <div className="card tablewrap" style={{padding:0}}><table><thead><tr><th>Campaign</th><th>Creator</th><th>Reward</th><th>Joined</th><th>Reports</th><th>Status</th><th>Created</th></tr></thead>
    <tbody>{allCampaigns.map((c:any)=><tr key={c.id}><td><b>{c.title}</b><div className="muted">{c.category}</div></td>
    <td>{c.owner.profile?.displayName||'-'}<div className="muted">{c.owner.email}</div></td>
    <td>{c.rewardAmountNgn?('₦'+c.rewardAmountNgn.toLocaleString()+' '+c.rewardUnit):c.campaignType}</td>
    <td>{c._count.participations}</td>
    <td>{reports.filter((r:any)=>r.campaignId===c.id&&r.status==='PENDING').length||'-'}</td>
    <td><span className="badge">{c.status}</span></td><td>{c.createdAt.toLocaleDateString('en-NG')}</td></tr>)}</tbody></table></div>}</>}
   {section==='reports'&&isAdmin&&<><h1>Campaign reports</h1>
    {reports.length===0?<div className="card empty"><div className="icon">🛡️</div><h3>No reports</h3><p className="muted">When members report a deceptive campaign, it will appear here.</p></div>:
    reports.map((r:any)=><div className="card" key={r.id} style={{marginBottom:12}}>
     <div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><b>🚩 {r.campaign.title}</b><span className="badge">{r.status}</span></div>
     <p style={{margin:'8px 0'}}><b>{r.reason}</b>{r.details&&<span className="muted"> — {r.details}</span>}</p>
     <p className="muted">Campaign by {r.campaign.owner.profile?.displayName||r.campaign.owner.email} · Reported by {r.reporter.profile?.displayName||r.reporter.email} · {r.createdAt.toLocaleString('en-NG',{timeZone:'Africa/Lagos',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</p>
     {r.status==='PENDING'&&<ReportActions id={r.id}/>}
    </div>)}</>}

   {section==='submissions'&&<><h1>Submissions</h1>
    <div className="grid" style={{marginBottom:20}}>
     <div className="card"><h3>Total earnings recorded</h3><div className="stat">₦{earnings.reduce((s:any,e:any)=>s+e.amountNgn,0).toLocaleString()}</div></div>
     <div className="card"><h3>Pending review</h3><div className="stat">{submissions.filter((s:any)=>s.status==='PENDING').length}</div></div>
    </div>
    {submissions.length===0?<div className="card empty"><div className="icon">✅</div><h3>No submissions yet</h3><p className="muted">Join a campaign in the marketplace and submit your completion from its details page.</p></div>:
    submissions.map((s:any)=><div className="card" key={s.id} style={{marginBottom:14}}>
     <div style={{display:'flex',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><b>{s.campaign.title}</b><span className="badge">{s.status}</span></div>
     <p className="muted">By {s.user.profile?.displayName||s.user.email} · {s.createdAt.toLocaleString('en-NG',{timeZone:'Africa/Lagos',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</p>
     {s.linkUrl&&<p>{s.platform&&<span className="badge">{s.platform}</span>} <a href={s.linkUrl} target="_blank" rel="noreferrer">{s.linkUrl}</a></p>}
     {s.imageData&&<img src={s.imageData} alt="Submission evidence" style={{maxWidth:'100%',maxHeight:420,borderRadius:14}}/>}
     {s.note&&<p className="muted prewrap">{s.note}</p>}
     {s.reviewerNote&&<p className="muted">Reviewer: {s.reviewerNote}</p>}
     {s.status==='PENDING'&&(isAdmin||s.campaign.ownerId===user.id)&&s.userId!==user.id&&<SubmissionActions id={s.id}/>}
    </div>)}
    {earnings.length>0&&<><h2>Your earnings</h2>{earnings.map((e:any)=><div className="card" key={e.id} style={{marginBottom:10,flexDirection:'row',justifyContent:'space-between',flexWrap:'wrap'}}>
     <span><b>{e.campaign.title}</b> <span className="badge">{e.status}</span></span><b>₦{e.amountNgn.toLocaleString()}</b></div>)}</>}
   </>}
  </main>
 </>
}