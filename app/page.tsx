export default function Page(){
 return <main className="wrap">
  <section className="hero">
   <h1>Promote campaigns.<br/>Reach people. Earn rewards.</h1>
   <p>ReachEarn connects advertisers with verified members who share campaigns across their channels and earn for real results.</p>
   <a className="btn" href="/register">Create free account</a>{' '}
   <a className="btn secondary" href="/advertiser/apply">Advertise with us</a>
  </section>
  <section className="grid">
   <div className="card"><h3>For members</h3><p className="muted">Join campaigns, share approved content on your channels, and earn fixed rewards or commission for verified results.</p></div>
   <div className="card"><h3>For advertisers</h3><p className="muted">Launch campaigns, set clear qualifying conditions, and reach real people through trusted personal networks.</p></div>
   <div className="card"><h3>Verified &amp; fair</h3><p className="muted">Progressive verification, quality controls, and transparent tracking on every campaign.</p></div>
  </section>
 </main>
}
