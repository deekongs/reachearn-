import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { rewardLabel } from '@/lib/campaigns'
export const dynamic='force-dynamic'
const ICONS:any={Business:'💼',Education:'🎓',Entertainment:'🎬',Finance:'💰',Food:'🍔',Health:'🏥',Music:'🎵',Religion:'⛪',Shopping:'🛍️',Sports:'⚽',Technology:'💻',Travel:'✈️'}
export default async function Page(){
 const user=await currentUser().catch(()=>null)
 const now=new Date()
 const featured=await (db as any).campaign.findMany({where:{status:'APPROVED',startDate:{lte:now},endDate:{gte:now}},include:{owner:{include:{profile:true}},_count:{select:{participations:true}}},orderBy:{createdAt:'desc'},take:6}).catch(()=>[])
 const liveCount=await (db as any).campaign.count({where:{status:'APPROVED'}}).catch(()=>0)
 const memberCount=await db.user.count().catch(()=>0)
 return <main className="wrap home">
  <section className="hero home-hero">
   <div className="hero-badge">🇳🇬 Nigeria's campaign rewards platform</div>
   <h1>Promote campaigns.<br/><span className="grad">Reach people. Earn rewards.</span></h1>
   <p>ReachEarn connects approved advertisers with verified members who share campaigns across WhatsApp, Facebook, Instagram, TikTok, X and more, and earn for real, verified results.</p>
   <div className="hero-actions">
    {user?<>
     <a className="btn big" href="/dashboard">Go to dashboard →</a>
     <a className="btn secondary big" href="/marketplace">Browse marketplace</a>
    </>:<>
     <a className="btn big" href="/register">Create free account</a>
     <a className="btn secondary big" href="/advertiser/apply">Advertise with us</a>
    </>}
   </div>
   <div className="hero-stats">
    <div><b>{liveCount}</b><span>approved campaigns</span></div>
    <div><b>{memberCount}</b><span>registered members</span></div>
    <div><b>9</b><span>supported channels</span></div>
    <div><b>Reviewed</b><span>every campaign checked</span></div>
   </div>
  </section>

  <section className="home-section">
   <h2>How ReachEarn works</h2>
   <p className="muted home-sub">Three simple steps, whether you are earning or advertising.</p>
   <div className="grid">
    <div className="card lift"><div className="icon">1️⃣</div><h3>Join a campaign</h3><p className="muted">Browse the marketplace, read the qualifying conditions, and join campaigns that fit your channels. You get your own referral code instantly.</p></div>
    <div className="card lift"><div className="icon">2️⃣</div><h3>Share and submit proof</h3><p className="muted">Post the approved content on your channels, then submit your post link or a screenshot as completion evidence.</p></div>
    <div className="card lift"><div className="icon">3️⃣</div><h3>Get approved and earn</h3><p className="muted">The campaign creator reviews your submission. Once approved, your reward is recorded to your earnings.</p></div>
   </div>
  </section>

  {featured.length>0&&<section className="home-section">
   <div className="campaign-head"><div><h2 style={{margin:0}}>Live campaigns</h2>
   <p className="muted">Approved campaigns you can join right now.</p></div>
   <a className="btn secondary" href="/marketplace">View all →</a></div>
   <section className="grid market-grid">{featured.map((c:any)=>
    <article className="market-card" key={c.id}>
     <div className="market-cover"><span className="market-icon">{ICONS[c.category]||'📣'}</span>
      <span className="market-cat">{c.category}</span>
      <span className="market-reward">{rewardLabel(c)}</span></div>
     <div className="market-body">
      <h3>{c.title}</h3>
      <p className="muted excerpt">{c.description.length>120?c.description.slice(0,120).trimEnd()+'…':c.description}</p>
      <div className="market-meta">
       <span>👤 {c.owner.profile?.displayName||'Verified advertiser'}</span>
       <span>👥 {c._count.participations} joined</span>
       <span>⏳ Ends {new Date(c.endDate).toLocaleDateString('en-NG',{day:'numeric',month:'short'})}</span>
      </div>
      <div className="card-action"><a className="btn secondary" href={'/marketplace/'+c.id}>View details →</a></div>
     </div>
    </article>)}
   </section>
  </section>}

  <section className="home-section">
   <h2>Built for both sides</h2>
   <div className="grid">
    <div className="card lift"><div className="icon">📣</div><h3>For members</h3>
     <p className="muted">Earn fixed cash rewards or non-monetary rewards like data and airtime for verified results. Clear conditions before you join, no guesswork.</p>
     <div className="card-action"><a className="btn" href={user?'/marketplace':'/register'}>{user?'Browse campaigns':'Start earning'}</a></div></div>
    <div className="card lift"><div className="icon">🎯</div><h3>For advertisers</h3>
     <p className="muted">Reach real people through trusted personal networks. Set your reward, paid-per rule and qualifying conditions, then approve only genuine completions.</p>
     <div className="card-action"><a className="btn" href="/advertiser/apply">Advertise with us</a></div></div>
    <div className="card lift"><div className="icon">🛡️</div><h3>Verified and fair</h3>
     <p className="muted">Progressive verification, admin review of every campaign, report controls and transparent submission tracking. Deceptive campaigns get taken down.</p>
     <div className="card-action"><a className="btn secondary" href="/verification">How verification works</a></div></div>
   </div>
  </section>

  <section className="home-section">
   <h2>Frequently asked questions</h2>
   <div className="faq">
    <details><summary>How do I earn on ReachEarn?</summary><p className="muted">Register, join an approved campaign, share it on your channels, and submit your post link or screenshot. When the creator approves your submission, the reward is recorded to your earnings.</p></details>
    <details><summary>What campaign types are there?</summary><p className="muted">Fixed reward campaigns pay a stated naira amount per result, for example per signup or per sale. Non-monetary campaigns reward things like data or airtime. Free campaigns are voluntary, for community or awareness causes.</p></details>
    <details><summary>Who can advertise?</summary><p className="muted">Businesses and creators who apply and are approved by admin. Every campaign is also reviewed before it goes live in the marketplace.</p></details>
    <details><summary>Why do I need verification?</summary><p className="muted">Verification keeps the platform fair. Email and phone verification unlock joining campaigns, while government ID verification is required for higher-risk actions such as withdrawals.</p></details>
    <details><summary>Can I join my own campaign?</summary><p className="muted">No. Campaign creators cannot join, submit completion for, or approve submissions on their own campaigns.</p></details>
   </div>
  </section>

  <section className="home-cta">
   <h2>Ready to reach people and earn?</h2>
   <p>Join free today, or apply to advertise your business to verified members.</p>
   <div className="hero-actions">
    <a className="btn big" href={user?'/marketplace':'/register'}>{user?'Browse campaigns':'Create free account'}</a>
    <a className="btn secondary big" href="/advertiser/apply">Advertise with us</a>
   </div>
  </section>
 </main>
}
