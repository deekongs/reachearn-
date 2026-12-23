
'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function SubmissionActions({id}:{id:string}){
 const [busy,setBusy]=useState('');const [note,setNote]=useState('')
 async function act(decision:string){if(busy)return
  if(decision==='REJECTED'&&note.trim().length<3){alert('Write the rejection reason first.');return}
  setBusy(decision)
  const r=await fetch('/api/admin/submission-review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,decision,note})})
  const d=await r.json().catch(()=>({}))
  if(r.ok)window.location.reload();else{setBusy('');alert(d.error||'Failed. Please refresh to check the current status.')}}
 return <div>
  <input className="input" placeholder="Note / rejection reason" value={note} onChange={e=>setNote(e.target.value)}/>
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
   <button className="btn" disabled={!!busy} onClick={()=>act('APPROVED')}>{busy==='APPROVED'?<Loader/>:'Approve & record earning'}</button>
   <button className="btn danger" disabled={!!busy} onClick={()=>act('REJECTED')}>{busy==='REJECTED'?<Loader/>:'Reject'}</button>
  </div>
 </div>
}
