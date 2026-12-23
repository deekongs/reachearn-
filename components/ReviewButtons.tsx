'use client'
import { useState } from 'react'
import Loader from './Loader'
const REASONS = [
  'ID photo is blurry or unreadable. Upload a clear photo.',
  'Name on ID does not tally with account name.',
  'ID number does not match the photo uploaded.',
  'No ID photo uploaded. Add a photo of your ID in your profile.',
  'Wrong ID type selected for the document uploaded.',
  'Document appears expired or invalid.',
]
export default function ReviewButtons({kind,id}:{kind:string,id:string}){
 const [busy,setBusy]=useState('');const [mode,setMode]=useState('');const [note,setNote]=useState('')
 async function act(decision:string){
  if(busy)return
  if((decision==='REJECTED'||decision==='INFO_REQUESTED')&&mode!==decision){setMode(decision);return}
  if((decision==='REJECTED'||decision==='INFO_REQUESTED')&&note.trim().length<5){
   alert(decision==='REJECTED'?'Give a reason so the user knows what to fix.':'Write what information you need.');return}
  setBusy(decision)
  const r=await fetch('/api/admin/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id,decision,note:note.trim()})})
  const d=await r.json().catch(()=>({}))
  if(r.ok)window.location.reload();else{setBusy('');alert(d.error||'Action failed.')}}
 if(mode)return <span style={{display:'block',minWidth:240,maxWidth:420}}>
  <b style={{display:'block',marginBottom:6}}>{mode==='REJECTED'?'Reason for rejection (sent to the user)':'Information needed'}</b>
  {mode==='REJECTED'&&kind==='verification'&&<span style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:8}}>
   {REASONS.map(r=><button type="button" key={r} className="chip" style={{fontSize:12,padding:'5px 10px'}} onClick={()=>setNote(r)}>{r.split('.')[0]}</button>)}
  </span>}
  <textarea className="input" rows={3} placeholder={mode==='REJECTED'?'Tell the user exactly what to correct in their profile...':'What information do you need before approval?'} value={note} onChange={e=>setNote(e.target.value)}/>
  <span style={{display:'flex',gap:6,marginTop:6}}>
   <button className="btn" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act(mode)}>{busy?<Loader/>:(mode==='REJECTED'?'Reject and notify user':'Send request')}</button>
   <button className="btn secondary" style={{padding:'7px 12px',fontSize:13}} onClick={()=>{setMode('');setNote('')}}>Cancel</button>
  </span></span>
 return <span style={{display:'flex',gap:6,flexWrap:'wrap'}}>
  <button className="btn" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('APPROVED')}>{busy==='APPROVED'?<Loader/>:'Approve'}</button>
  <button className="btn secondary" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('REJECTED')}>Reject</button>
  {kind==='application'&&<button className="btn secondary" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('INFO_REQUESTED')}>Request info</button>}
  {kind==='verification'&&<button className="btn secondary" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('WAIVED')}>{busy==='WAIVED'?<Loader/>:'Waive'}</button>}
 </span>
}
