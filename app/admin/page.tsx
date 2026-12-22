import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import ReviewButtons from '@/components/ReviewButtons'
export const dynamic='force-dynamic'
export default async function Page(){
 const user=await currentUser(); if(!user) redirect('/login')
 if(user.role!=='ADMIN'&&user.role!=='SUPER_ADMIN') redirect('/dashboard')
 const [members,apps,verifs]=await Promise.all([
  db.user.findMany({include:{profile:true},orderBy:{createdAt:'desc'},take:50}),
  db.advertiserApplication.findMany({orderBy:{createdAt:'desc'},take:50}),
  db.memberVerification.findMany({where:{status:'PENDING'},include:{user:{include:{profile:true}}},orderBy:{createdAt:'asc'}})
 ])
 return <main className="wrap"><h1>Admin</h1>
  <section className="grid">
   <div className="card"><div className="stat">{members.length}</div><p className="muted">Members</p></div>
   <div className="card"><div className="stat">{apps.length}</div><p className="muted">Advertiser applications</p></div>
   <div className="card"><div className="stat">{verifs.length}</div><p className="muted">Pending verifications</p></div>
  </section>
  <h2 style={{marginTop:36}}>Verification queue</h2>
  {verifs.length===0?<p className="muted">Nothing pending.</p>:
  <div className="card" style={{padding:0,overflowX:'auto'}}><table><thead><tr><th>Member</th><th>Step</th><th>ID</th><th>Action</th></tr></thead>
  <tbody>{verifs.map(v=><tr key={v.id}><td>{v.user.profile?.displayName||v.user.email}</td><td>{v.step}</td><td>{v.user.profile?.idType||'-'} {v.user.profile?.idLast4?'••'+v.user.profile.idLast4:''}</td>
  <td><ReviewButtons kind="verification" id={v.id} options={['APPROVED','REJECTED','WAIVED']}/></td></tr>)}</tbody></table></div>}
  <h2 style={{marginTop:36}}>Advertiser applications</h2>
  {apps.length===0?<p className="muted">No applications yet.</p>:
  <div className="card" style={{padding:0,overflowX:'auto'}}><table><thead><tr><th>Business</th><th>Category</th><th>Contact</th><th>Status</th><th>Action</th></tr></thead>
  <tbody>{apps.map(a=><tr key={a.id}><td>{a.businessName}</td><td>{a.category}</td><td>{a.email}</td><td><span className="badge">{a.status}</span></td>
  <td><ReviewButtons kind="application" id={a.id} options={['APPROVED','REJECTED','INFO_REQUESTED']}/></td></tr>)}</tbody></table></div>}
  <h2 style={{marginTop:36}}>Members</h2>
  <div className="card" style={{padding:0,overflowX:'auto'}}><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th></tr></thead>
  <tbody>{members.map(m=><tr key={m.id}><td>{m.profile?.displayName||'-'}</td><td>{m.email}</td><td>{m.profile?.phone||'-'}</td><td><span className="badge">{m.role}</span></td><td>{m.createdAt.toLocaleDateString()}</td></tr>)}</tbody></table></div>
 </main>
}
