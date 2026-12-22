
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import CampaignForm from '@/components/CampaignForm'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser();if(!user)redirect('/login')
 const isAdmin=user.role==='ADMIN'||user.role==='SUPER_ADMIN'
 if(!isAdmin&&user.role!=='ADVERTISER') redirect('/advertiser/apply')
 return <main className="wrap">
  <section className="page-hero"><h1>Create campaign</h1>
  <p>Set your reward, paid-per rule and qualifying conditions clearly. Submitted campaigns are reviewed by admin before they go live in the marketplace.</p></section>
  <CampaignForm/>
 </main>
}
