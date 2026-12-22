import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser(); if(!user) redirect('/login')
 if(user.role!=='ADMIN'&&user.role!=='SUPER_ADMIN') redirect('/dashboard')
 const [members,apps,pendingVerifs]=await Promise.all([
  db.user.findMany({include:{profile:true},orderBy:{createdAt:'desc'},take:50}),
  db.advertiserApplication.findMany({orderBy:{createdAt:'desc'},take:50}),
  db.memberVerification.count({where:{status:'PENDING'}})
 ])
 return <main className="wrap">
  <h1>Admin</h1>
  <section className="grid">
   <div className="card"><div className="stat">{members.length}</div><p className="muted">Members</p></div>
   <div className="card"><div className="stat">{apps.length}</div><p className="muted">Advertiser applications</p></div>
   <div className="card"><div className="stat">{pendingVerifs}</div><p className="muted">Pending verifications</p></div>
  </section>
  <h2 style={{marginTop:36}}>Members</h2>
  <div className="card" style={{padding:0,overflowX:'auto'}}><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
  <tbody>{members.map(m=><tr key={m.id}><td>{m.profile?.displayName||'-'}</td><td>{m.email}</td><td>{m.profile?.phone||'-'}</td><td><span className="badge">{m.role}</span></td><td>{m.createdAt.toLocaleDateString()}</td></tr>)}</tbody></table></div>
  <h2 style={{marginTop:36}}>Advertiser applications</h2>
  {apps.length===0?<p className="muted">No applications yet.</p>:
  <div className="card" style={{padding:0,overflowX:'auto'}}><table><thead><tr><th>Business</th><th>Category</th><th>Contact</th><th>Status</th></tr></thead>
  <tbody>{apps.map(a=><tr key={a.id}><td>{a.businessName}</td><td>{a.category}</td><td>{a.email}</td><td><span className="badge">{a.status}</span></td></tr>)}</tbody></table></div>}
 </main>
}
