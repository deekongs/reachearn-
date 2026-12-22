import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import VerificationPanel from '@/components/VerificationPanel'
export const dynamic='force-dynamic'
export default async function Page(){const user=await currentUser();if(!user)redirect('/login')
 const items=await db.memberVerification.findMany({where:{userId:user.id}})
 return <main className="wrap"><h1>Verification</h1><p className="muted">Higher verification unlocks higher-value campaigns and withdrawals.</p>
 <VerificationPanel items={items.map(i=>({step:i.step,status:i.status}))}/></main>}
