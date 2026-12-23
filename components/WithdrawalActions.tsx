'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function WithdrawalActions({id}:{id:string}){
 const [busy,setBusy]=useState('')
 async function act(decision:string){
  if(busy)return
  let note=''
  if(decision==='REJECTED'){note=window.prompt('Why is this withdrawal being rejected? The member will see this.')||'';if(note.trim().length<3)return}
  if(decision==='PAID'&&!window.confirm('Confirm you have sent the money to the member bank account?'))return
  setBusy(decision)
  const r=await fetch('/api/admin/withdrawal-review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,decision,note})})
  if(r.ok)window.location.reload();else{const d=await r.json().catch(()=>({}));setBusy('');alert(d.error||'Action failed.')}
 }
 return <span style={{display:'flex',gap:6,flexWrap:'wrap'}}>
  <button className="btn" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('PAID')}>{busy==='PAID'?<Loader/>:'Mark paid'}</button>
  <button className="btn danger" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('REJECTED')}>{busy==='REJECTED'?<Loader/>:'Reject'}</button>
 </span>
}
