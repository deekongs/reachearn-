import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser(); if(!user) redirect('/login')
 return <main className="wrap">
  <h1>Hello, {user.profile?.displayName||user.email}</h1>
  <section className="grid">
   <div className="card"><h3>Your role</h3><span className="badge">{user.role}</span></div>
   <div className="card"><h3>Invite code</h3><p className="stat" style={{fontSize:24}}>{user.profile?.inviteCode}</p><p className="muted">Share this code to invite members.</p></div>
   <div className="card"><h3>Verification</h3><p className="muted">Complete verification to unlock higher-value campaigns and withdrawals.</p></div>
  </section>
  {(user.role==='ADMIN'||user.role==='SUPER_ADMIN')&&<p style={{marginTop:24}}><a className="btn" href="/admin">Open admin</a></p>}
  <form action="/api/auth/logout" method="post" style={{marginTop:24}}><button className="btn secondary">Log out</button></form>
 </main>
}
