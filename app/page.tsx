
import { currentUser } from '@/lib/auth'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser().catch(()=>null)
 return <main className="wrap">
  <section className="hero">
   <div className="hero-badge">🇳🇬 Nigeria's campaign rewards platform</div>
   <h1>Promote campaigns.<br/><span className="grad">Reach people. Earn rewards.</span></h1>
   <p>ReachEarn connects advertisers with verified members who share campaigns across their channels and earn for real results.</p>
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
    <div><b>Verified</b><span>members &amp; advertisers</span></div>
    <div><b>Real rewards</b><span>fixed or commission</span></div>
    <div><b>Quality control</b><span>every campaign reviewed</span></div>
   </div>
  </section>
  <section className="grid">
   <div className="card lift"><div className="icon">📣</div><h3>For members</h3><p className="muted">Join campaigns, share approved content on your channels, and earn fixed rewards or commission for verified results.</p></div>
   <div className="card lift"><div className="icon">🎯</div><h3>For advertisers</h3><p className="muted">Launch campaigns, set clear qualifying conditions, and reach real people through trusted personal networks.</p></div>
   <div className="card lift"><div className="icon">🛡️</div><h3>Verified &amp; fair</h3><p className="muted">Progressive verification, report controls, and transparent tracking on every campaign. Deceptive campaigns get taken down.</p></div>
  </section>
 </main>
}
