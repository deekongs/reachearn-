'use client'
import { useState } from 'react'
export default function VerificationPanel({items,role,activationPaid}:{items:any[],role:string,activationPaid:boolean}){
 const [msg,setMsg]=useState('')
 async function submit(step:string){setMsg('')
  const r=await fetch('/api/verification',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({step})})
  const d=await r.json().catch(()=>({}))
  if(r.ok)window.location.reload();else setMsg(d.error||'Failed.')}
 const steps=[['CONTACT','Contact verification','Confirm your email and phone.'],['IDENTITY','Identity verification','Save your full ID number in your profile, then submit for review. Required before withdrawals.']]
 const isAdvertiser=role==='ADVERTISER'||role==='ADMIN'||role==='SUPER_ADMIN'
 const exempt=role==='ADMIN'||role==='SUPER_ADMIN'
 return <div>{msg&&<p className="err">{msg}</p>}<section className="grid">
  {steps.map(([step,title,desc])=>{const it=items.find(i=>i.step===step);return <div className="card" key={step}><h3>{title}</h3><p className="muted">{desc}</p>
   <p><span className="badge">{it?it.status:'NOT STARTED'}</span></p>
   {it?.status==='REJECTED'&&<div className="reject-note"><b>❌ Rejected{it.reviewerNote?':':''}</b>{it.reviewerNote&&<p style={{margin:'6px 0'}}>{it.reviewerNote}</p>}<p style={{margin:'6px 0'}}>Please go to your profile, correct this, then submit again.</p><a className="btn secondary" href="/profile">Update my profile</a></div>}
   {(!it||it.status==='REJECTED')&&<button className="btn" onClick={()=>submit(step)}>{it?.status==='REJECTED'?'Submit again for review':'Submit for review'}</button>}
  </div>})}
  {isAdvertiser&&<div className="card"><h3>Advertiser activation</h3>
   <p className="muted">One-time ₦1,000 fee that unlocks campaign submission. Paid securely through Paystack, confirmed automatically.</p>
   <p><span className="badge">{exempt?'EXEMPT':activationPaid?'APPROVED':'NOT PAID'}</span></p>
   {!exempt&&!activationPaid&&<a className="btn" href="/advertiser/activate">Pay activation fee</a>}
   {activationPaid&&<a className="btn secondary" href="/advertiser/activate">View activation</a>}
  </div>}
 </section></div>
}
