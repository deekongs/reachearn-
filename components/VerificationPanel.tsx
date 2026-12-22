'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function VerificationPanel({items}:{items:any[]}){
 const [msg,setMsg]=useState('');const [busy,setBusy]=useState('')
 async function submit(step:string){if(busy)return;setBusy(step);setMsg('')
  const r=await fetch('/api/verification',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({step})})
  const d=await r.json().catch(()=>({}))
  if(r.ok)window.location.reload();else{setBusy('');setMsg(d.error||'Failed.')}}
 const steps=[['CONTACT','Contact verification','Confirm your email and phone.'],['IDENTITY','Identity verification','Save your full ID number in your profile, then submit for review.'],['FEE','Verification fee','Declare the one-time ₦1,000 fee for admin confirmation. Payments are not enabled yet.']]
 return <div>{msg&&<p className="err">{msg}</p>}<section className="grid">
  {steps.map(([step,title,desc])=>{const it=items.find(i=>i.step===step);return <div className="card" key={step}><h3>{title}</h3><p className="muted">{desc}</p>
   <p><span className="badge">{it?it.status:'NOT STARTED'}</span></p>
   <div className="card-action">{(!it||it.status==='REJECTED')&&<button className="btn" disabled={!!busy} onClick={()=>submit(step)}>{busy===step?<><Loader/> Submitting...</>:'Submit for review'}</button>}</div>
  </div>})}
 </section></div>
}
