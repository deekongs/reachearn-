import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import VerificationPanel from '@/components/VerificationPanel'
export const dynamic='force-dynamic'
export default async function Page(){const user:any=await currentUser();if(!user)redirect('/login')
 const items=await db.memberVerification.findMany({where:{userId:user.id}})
 return <main className="wrap"><div className="page-hero"><h1>Verification</h1><p>Higher verification unlocks higher-value campaigns and withdrawals.</p></div>
 <VerificationPanel items={items.map((i:any)=>({step:i.step,status:i.status,reviewerNote:i.reviewerNote}))} role={user.role} activationPaid={!!user.activationPaidAt}/></main>}
