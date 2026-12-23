import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { walletBalance } from '@/lib/wallet'
import WithdrawalForm from '@/components/WithdrawalForm'
import WithdrawalActions from '@/components/WithdrawalActions'
export const dynamic='force-dynamic'
export default async function Page(){
 const user:any=await currentUser();if(!user)redirect('/login')
 const isAdmin=user.role==='ADMIN'||user.role==='SUPER_ADMIN'
 const balance=await walletBalance(user.id)
 const ledger=await (db as any).ledgerEntry.findMany({where:{userId:user.id},orderBy:{createdAt:'desc'},take:50}).catch(()=>[])
 const withdrawals=await (db as any).withdrawal.findMany({where:{userId:user.id},orderBy:{createdAt:'desc'}}).catch(()=>[])
 const bank=await (db as any).bankAccount.findUnique({where:{userId:user.id}}).catch(()=>null)
 const pendingSubs=await (db as any).submission.findMany({where:{userId:user.id,status:'PENDING'},include:{campaign:true}}).catch(()=>[])
 const pendingAmount=pendingSubs.reduce((s:number,x:any)=>s+(x.campaign.rewardAmountNgn||0),0)
 const totalEarned=ledger.filter((l:any)=>l.type==='EARNING').reduce((s:number,l:any)=>s+l.amountNgn,0)
 const queue=isAdmin?await (db as any).withdrawal.findMany({where:{status:'PENDING'},orderBy:{createdAt:'asc'}}).catch(()=>[]):[]
 const queueUsers=isAdmin&&queue.length?await db.user.findMany({where:{id:{in:queue.map((w:any)=>w.userId)}},include:{profile:true}}):[]
 const nameOf=(id:string)=>{const u:any=queueUsers.find((x:any)=>x.id===id);return u?(u.profile?.displayName||u.email):id}
 return <main className="wrap">
  <div className="page-hero"><h1>My wallet</h1><p>Your earnings, balance and withdrawals in one place.</p></div>
  <section className="grid" style={{marginTop:0}}>
   <div className="card"><h3>Available balance</h3><div className="stat">₦{balance.toLocaleString()}</div></div>
   <div className="card"><h3>Pending approval</h3><div className="stat">₦{pendingAmount.toLocaleString()}</div><p className="muted">From submissions awaiting review</p></div>
   <div className="card"><h3>Total earned</h3><div className="stat">₦{totalEarned.toLocaleString()}</div></div>
  </section>
  <section className="grid">
   <WithdrawalForm balance={balance} bank={bank}/>
   <div className="card"><h3>Withdrawal history</h3>
    {withdrawals.length===0?<p className="muted">No withdrawals yet.</p>:withdrawals.map((w:any)=>
     <div key={w.id} style={{borderBottom:'1px solid var(--line)',padding:'10px 0'}}>
      <b>₦{w.amountNgn.toLocaleString()}</b> <span className="badge">{w.status}</span>
      <div className="muted" style={{fontSize:13}}>You receive ₦{w.netNgn.toLocaleString()} after ₦{w.feeNgn} fee · {w.bankName} ····{w.accountNumber.slice(-4)} · {new Date(w.createdAt).toLocaleDateString('en-NG')}</div>
      {w.reviewerNote&&<div className="muted" style={{fontSize:13}}>{w.reviewerNote}</div>}
     </div>)}
   </div>
  </section>
  <h2 style={{marginTop:36}}>Transaction history</h2>
  {ledger.length===0?<p className="muted">No transactions yet. Approved campaign earnings will appear here.</p>:
  <div className="card tablewrap" style={{padding:0}}><table><thead><tr><th>Date</th><th>Description</th><th>Amount</th></tr></thead>
  <tbody>{ledger.map((l:any)=><tr key={l.id}><td>{new Date(l.createdAt).toLocaleDateString('en-NG')}</td><td>{l.description}</td>
  <td style={{color:l.amountNgn>=0?'var(--brand)':'var(--danger)',fontWeight:700}}>{l.amountNgn>=0?'+':'-'}₦{Math.abs(l.amountNgn).toLocaleString()}</td></tr>)}</tbody></table></div>}
  {isAdmin&&<><h2 style={{marginTop:44}}>Admin: withdrawal queue</h2>
   {queue.length===0?<p className="muted">No pending withdrawals.</p>:
   <div className="card tablewrap" style={{padding:0}}><table><thead><tr><th>Member</th><th>Send</th><th>Bank details</th><th>Requested</th><th>Action</th></tr></thead>
   <tbody>{queue.map((w:any)=><tr key={w.id}><td>{nameOf(w.userId)}</td>
    <td><b>₦{w.netNgn.toLocaleString()}</b><div className="muted" style={{fontSize:12}}>of ₦{w.amountNgn.toLocaleString()} less ₦{w.feeNgn} fee</div></td>
    <td>{w.bankName}<div className="muted" style={{fontSize:12}}>{w.accountNumber} · {w.accountName}</div></td>
    <td>{new Date(w.createdAt).toLocaleDateString('en-NG')}</td>
    <td><WithdrawalActions id={w.id}/></td></tr>)}</tbody></table></div>}</>}
 </main>
}
