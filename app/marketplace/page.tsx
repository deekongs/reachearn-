
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import JoinButton from '@/components/JoinButton'
import ReportButton from '@/components/ReportButton'
export const dynamic='force-dynamic'
const ICONS:any={Business:'💼',Education:'🎓',Entertainment:'🎬',Finance:'💰',Food:'🍔',Health:'🏥',Music:'🎵',Religion:'⛪',Shopping:'🛍️',Sports:'⚽',Technology:'💻',Travel:'✈️'}
export default async function Page({searchParams}:{searchParams:Promise<{q?:string,cat?:string}>}){
 const {q='',cat=''}=await searchParams
 const user=await currentUser().catch(()=>null);const now=new Date()
 const all=await (db as any).campaign.findMany({where:{status:'APPROVED',startDate:{lte:now},endDate:{gte:now}},include:{owner:{include:{profile:true}},_count:{select:{participations:true}}},orderBy:{createdAt:'desc'}})
 const cats=[...new Set(all.map((c:any)=>c.category))] as string[]
 const campaigns=all.filter((c:any)=>(!cat||c.category===cat)&&(!q||(c.title+' '+c.description).toLowerCase().includes(q.toLowerCase())))
 const mine=user?await (db as any).participation.findMany({where:{userId:user.id}}):[]
 const codeFor=(id:string)=>mine.find((p:any)=>p.campaignId===id)?.referralCode
 return <main className="wrap">
  <section className="market-hero">
   <h1>Campaign marketplace</h1>
   <p>{all.length} live, admin-approved campaign{all.length===1?'':'s'} you can join and earn from.</p>
   <form className="market-search" action="/marketplace">
    <input name="q" defaultValue={q} placeholder="🔍 Search campaigns..."/>
    {cat&&<input type="hidden" name="cat" value={cat}/>}
    <button className="btn">Search</button>
   </form>
   <div className="chip-row" style={{justifyContent:'center',marginTop:16}}>
    <a className={'chip'+(!cat?' on':'')} href="/marketplace">All</a>
    {cats.map(c=><a key={c} className={'chip'+(cat===c?' on':'')} href={'/marketplace?cat='+encodeURIComponent(c)}>{ICONS[c]||'📌'} {c}</a>)}
   </div>
  </section>
  {campaigns.length===0?<div className="card empty"><div className="icon">🌱</div><h3>No campaigns found</h3>
   <p className="muted">{q||cat?'Try a different search or category.':'Approved campaigns will appear here. Check back soon.'}</p>
   {(q||cat)&&<a className="btn secondary" href="/marketplace">Clear filters</a>}</div>:
  <section className="grid market-grid">{campaigns.map((c:any)=>{
   const pct=c.maxParticipants?Math.min(100,Math.round(c._count.participations/c.maxParticipants*100)):null
   return <article className="market-card" key={c.id}>
    <div className="market-cover"><span className="market-icon">{ICONS[c.category]||'📣'}</span>
     <span className="market-cat">{c.category}</span>
     {c.rewardAmountNgn?<span className="market-reward">₦{c.rewardAmountNgn.toLocaleString()}<small> {c.rewardUnit}</small></span>
      :c.commissionPercent?<span className="market-reward">{c.commissionPercent}%<small> commission</small></span>
      :<span className="market-reward">Free</span>}
    </div>
    <div className="market-body">
     <h3>{c.title}</h3><p className="muted excerpt">{c.description.length>140?c.description.slice(0,140).trimEnd()+'…':c.description}</p>
          <div className="market-meta">
      <span>👤 {c.owner.profile?.displayName||'Verified advertiser'}</span>
      <span>👥 {c._count.participations} joined</span>
      <span>⏳ Ends {new Date(c.endDate).toLocaleDateString('en-NG',{day:'numeric',month:'short'})}</span>
     </div>
     {pct!==null&&<><div className="progress small"><div style={{width:pct+'%'}}/></div>
      <small className="muted">{c._count.participations} of {c.maxParticipants} slots filled</small></>}
     <div className="card-action"><a className="btn secondary" href={'/marketplace/'+c.id} style={{marginBottom:10}}>View full details →</a>{user?<JoinButton campaignId={c.id} joinedCode={codeFor(c.id)}/>:<a className="btn" href="/register">Register to join</a>}
     {user&&codeFor(c.id)&&<ReportButton campaignId={c.id}/>}</div>
    </div>
   </article>})}</section>}
 </main>
}
