import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import ReviewButtons from '@/components/ReviewButtons'
import ResendVerification from '@/components/ResendVerification'
import CampaignReviewButtons from '@/components/CampaignReviewButtons'
import MarkReadButton from '@/components/MarkReadButton'
import ReportActions from '@/components/ReportActions'
import SidebarToggle from '@/components/SidebarToggle'
export const dynamic='force-dynamic'
export default async function Page({searchParams}:{searchParams:Promise<{section?:string}>}){
 const user:any=await currentUser(); if(!user) redirect('/login')
 const {section='overview'}=await searchParams
 const isAdmin=user.role==='ADMIN'||user.role==='SUPER_ADMIN'
 const notes=await db.notification.findMany({where:{userId:user.id},orderBy:{createdAt:'desc'},take:20})
 const members=isAdmin?await db.user.findMany({include:{profile:true},orderBy:{createdAt:'desc'},take:100}):[]
 const apps=isAdmin?await db.advertiserApplication.findMany({orderBy:{createdAt:'desc'},take:100})
   :await db.advertiserApplication.findMany({where:{applicantId:user.id},orderBy:{createdAt:'desc'}})
 const allCampaigns=isAdmin?await (db as any).campaign.findMany({include:{owner:{include:{profile:true}},_count:{select:{participations:true}}},orderBy:{createdAt:'desc'},take:100}):[]
 const myCampaigns=await (db as any).campaign.findMany({where:{ownerId:user.id},orderBy:{createdAt:'desc'}})
 const joined=await (db as any).participation.findMany({where:{userId:user.id},include:{campaign:true},orderBy:{createdAt:'desc'}})
 const reports=isAdmin?await (db as any).campaignReport.findMany({include:{campaign:{include:{owner:{include:{profile:true}}}},reporter:{include:{profile:true}}},orderBy:{createdAt:'desc'},take:100}).catch(()=>[]):[]
 const verifs=isAdmin?await db.memberVerification.findMany({where:{status:'PENDING'},include:{user:{include:{profile:true}}},orderBy:{createdAt:'asc'}}):[]
 const link=(s:string,label:string,badge?:number)=>
  <a key={s} href={'/dashboard?section='+s} className={'side-link'+(section===s?' active':'')}>{label}{badge?<> <span className="badge">{badge}</span></>:null}</a>
 return <div className="shell">
  <aside className="sidebar"><div className="drawer-top"><div className="logo-mark">R</div><div className="logo">Reach<span>Earn</span></div></div><div className="side-head">Menu</div>
   <div className="side-user"><b>{user.profile?.displayName||user.email}</b><br/><span className="badge">{user.role}</span></div>
   {link('overview','◐ Overview')}
   {link('notifications','🔔 Notifications',notes.filter(n=>!n.read).length||undefined)}
   <a className="side-link" href="/marketplace">⌂ Marketplace</a>
   {link('joined','◎ My campaigns',joined.length||undefined)}
   {(user.role==='ADVERTISER'||isAdmin)&&link('campaigns','▦ My created campaigns')}
   <a className="side-link" href="/profile">○ Profile</a>
   <a className="side-link" href="/verification">🛡 Verification</a>
   {!isAdmin&&<a className="side-link" href="/advertiser/apply">Advertiser application</a>}
   {!isAdmin&&link('applications','▤ My application status')}
   {isAdmin&&<a className="side-link" href="/campaigns/new">Create campaign</a>}
   {isAdmin&&<><div className="side-head">Admin</div>
    {link('verifications','🛡 Verification queue',verifs.length||undefined)}
    {link('applications','▤ Applications',apps.filter(a=>a.status==='SUBMITTED').length||undefined)}
    {link('members','👥 Members')}
    {link('all-campaigns','☰ Campaigns',allCampaigns.length||undefined)}
    {link('campaign-review','✓ Campaign review',allCampaigns.filter((c:any)=>c.status==='SUBMITTED').length||undefined)}
    {link('reports','⚑ Reports',reports.filter((r:any)=>r.status==='PENDING').length||undefined)}</>}
  </aside>
  <main className="shell-main"><SidebarToggle/>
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
    <tbody>{verifs.map(v=><tr key={v.id}><td>{v.user.profile?.displayName||v.user.email}</td><td>{v.step}</td><td>{v.user.profile?.idType||'-'} {v.user.profile?.idLast4?'••'+v.user.profile.idLast4:''}</td>
    <td><ReviewButtons kind="verification" id={v.id}/></td></tr>)}</tbody></table></div>}</>}

   {section==='joined'&&<><h1>My campaigns</h1>
    {joined.length===0?<p className="muted">You have not joined any campaign yet. <a href="/marketplace">Browse the marketplace</a></p>:
    joined.map((p:any)=><div className="card" key={p.id} style={{marginBottom:12}}><b>{p.campaign.title}</b>
     <p className="muted">Referral code: <b>{p.referralCode}</b></p></div>)}</>}
   {section==='campaigns'&&<><h1>My created campaigns</h1><p><a className="btn" href="/campaigns/new">Create campaign</a></p>
    {myCampaigns.length===0?<p className="muted">No campaigns yet.</p>:
    <div className="card tablewrap" style={{padding:0}}><table><thead><tr><th>Title</th><th>Type</th><th>Reward</th><th>Status</th></tr></thead>
    <tbody>{myCampaigns.map((c:any)=><tr key={c.id}><td>{c.title}{c.reviewerNote&&<div className="muted">{c.reviewerNote}</div>}</td><td>{c.campaignType}</td>
    <td>{c.rewardAmountNgn?('₦'+c.rewardAmountNgn+' '+c.rewardUnit):'-'}</td><td><span className="badge">{c.status}</span></td></tr>)}</tbody></table></div>}</>}
   {section==='campaign-review'&&isAdmin&&<><h1>Campaign review</h1>
    {allCampaigns.length===0?<p className="muted">No campaigns yet.</p>:
    <div className="card tablewrap" style={{padding:0}}><table><thead><tr><th>Title</th><th>Owner</th><th>Reward</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
    <tbody>{allCampaigns.map((c:any)=><tr key={c.id}><td>{c.title}<div className="muted">{c.qualifyingConditions}</div></td>
    <td>{c.owner.profile?.displayName||c.owner.email}</td>
    <td>{c.rewardAmountNgn?('₦'+c.rewardAmountNgn+' '+c.rewardUnit):c.campaignType}</td>
    <td>{c._count.participations}</td><td><span className="badge">{c.status}</span></td>
    <td><CampaignReviewButtons id={c.id}/></td></tr>)}</tbody></table></div>}</>}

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
  </main>
 </div>
}
