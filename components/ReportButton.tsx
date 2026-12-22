
'use client'
import { useState } from 'react'
import Loader from './Loader'
const REASONS=['Deceptive or false claims','Scam or fraud','Reward not as promised','Offensive content','Spam','Other']
export default function ReportButton({campaignId}:{campaignId:string}){
 const [open,setOpen]=useState(false);const [reason,setReason]=useState(REASONS[0])
 const [details,setDetails]=useState('');const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('')
 async function send(){if(busy)return;setBusy(true);setMsg('')
  const r=await fetch('/api/campaigns/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({campaignId,reason,details})})
  const d=await r.json().catch(()=>({}));setBusy(false)
  if(r.ok){setMsg('Report sent. Admin will review this campaign.');setOpen(false)}
  else setMsg(d.error||'Failed.')}
 if(msg&&!open) return <p className="muted">🚩 {msg}</p>
 return <div>
  <button className="report-link" onClick={()=>setOpen(!open)}>🚩 Report campaign</button>
  {open&&<div className="report-box">
   <label>Reason<select className="input" value={reason} onChange={e=>setReason(e.target.value)}>{REASONS.map(r=><option key={r}>{r}</option>)}</select></label>
   <label>Details<textarea className="input" rows={3} placeholder="What is deceptive or wrong?" value={details} onChange={e=>setDetails(e.target.value)}/></label>
   {msg&&<p className="err">{msg}</p>}
   <button className="btn" disabled={busy} onClick={send}>{busy?<><Loader/> Sending...</>:'Send report'}</button>
  </div>}
 </div>
}
