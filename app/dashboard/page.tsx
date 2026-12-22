import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser(); if(!user) redirect('/login')
 const notes=await db.notification.findMany({where:{userId:user.id},orderBy:{createdAt:'desc'},take:10})
 return <main className="wrap"><h1>Hello, {user.profile?.displayName||user.email}</h1>
  <section className="grid">
   <div className="card"><h3>Your role</h3><span className="badge">{user.role}</span></div>
   <div className="card"><h3>Invite code</h3><p className="stat" style={{fontSize:24}}>{user.profile?.inviteCode}</p></div>
   <div className="card"><h3>Quick actions</h3><p><a href="/profile">Edit profile</a></p><p><a href="/verification">Verification</a></p><p><a href="/advertiser/apply">Advertiser application</a></p></div>
  </section>
  {(user.role==='ADMIN'||user.role==='SUPER_ADMIN')&&<p style={{marginTop:24}}><a className="btn" href="/admin">Open admin</a></p>}
  <h2 style={{marginTop:36}}>Notifications</h2>
  {notes.length===0?<p className="muted">No notifications yet.</p>:notes.map(n=><div className="card" key={n.id} style={{marginBottom:10}}><b>{n.title}</b><p className="muted" style={{margin:'4px 0'}}>{n.body}</p></div>)}
  <form action="/api/auth/logout" method="post" style={{marginTop:24}}><button className="btn secondary">Log out</button></form>
 </main>
}
