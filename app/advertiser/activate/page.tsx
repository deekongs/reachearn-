import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import ActivationPay from '@/components/ActivationPay'
export const dynamic='force-dynamic'
export default async function Page(){
 const user:any=await currentUser();if(!user)redirect('/login')
 const exempt=user.role==='ADMIN'||user.role==='SUPER_ADMIN'
 return <main className="wrap">
  <div className="page-hero"><h1>Advertiser activation</h1>
  <p>A one-time ₦1,000 activation fee unlocks campaign submission. Creating and saving drafts is free, and you never pay this again.</p></div>
  <div className="card" style={{maxWidth:560}}>
   {exempt?<><h3>You are exempt</h3><p className="muted">Admin accounts do not pay the activation fee.</p>
    <div className="card-action"><a className="btn" href="/campaigns/new">Create a campaign</a></div></>
   :user.activationPaidAt?<><h3>✓ Activation complete</h3><p className="muted">Your fee is confirmed. You can submit campaigns for review.</p>
    <div className="card-action"><a className="btn" href="/campaigns/new">Create a campaign</a></div></>
   :user.role!=='ADVERTISER'?<><h3>Advertiser approval first</h3><p className="muted">Apply as an advertiser and get approved before paying the activation fee.</p>
    <div className="card-action"><a className="btn" href="/advertiser/apply">Advertise with us</a></div></>
   :<><h3>One-time fee: ₦1,000</h3>
    <p className="muted">Paid securely through Paystack. It filters out unserious advertisers and keeps the marketplace trustworthy for members.</p>
    <div className="card-action"><ActivationPay/></div></>}
  </div>
 </main>
}
