'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function ReviewButtons({kind,id}:{kind:string,id:string}){
 const [busy,setBusy]=useState('');const [asking,setAsking]=useState(false);const [note,setNote]=useState('')
 async function act(decision:string){
  if(busy)return
  if(decision==='INFO_REQUESTED'&&!asking){setAsking(true);return}
  if(decision==='INFO_REQUESTED'&&note.trim().length<5){alert('Write what information you need from the applicant.');return}
  setBusy(decision)
  const r=await fetch('/api/admin/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id,decision,note})})
  if(r.ok)window.location.reload();else{setBusy('');alert('Action failed.')}}
 if(asking)return <span style={{display:'block',minWidth:220}}>
  <textarea className="input" rows={3} placeholder="What information do you need before approval?" value={note} onChange={e=>setNote(e.target.value)}/>
  <span style={{display:'flex',gap:6}}>
   <button className="btn" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('INFO_REQUESTED')}>{busy?<Loader/>:'Send request'}</button>
   <button className="btn secondary" style={{padding:'7px 12px',fontSize:13}} onClick={()=>setAsking(false)}>Cancel</button>
  </span></span>
 return <span style={{display:'flex',gap:6,flexWrap:'wrap'}}>
  <button className="btn" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('APPROVED')}>{busy==='APPROVED'?<Loader/>:'Approve'}</button>
  <button className="btn secondary" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('REJECTED')}>{busy==='REJECTED'?<Loader/>:'Reject'}</button>
  {kind==='application'&&<button className="btn secondary" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('INFO_REQUESTED')}>Request info</button>}
  {kind==='verification'&&<button className="btn secondary" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('WAIVED')}>{busy==='WAIVED'?<Loader/>:'Waive'}</button>}
 </span>
}
