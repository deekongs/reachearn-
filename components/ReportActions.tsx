
'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function ReportActions({id}:{id:string}){
 const [busy,setBusy]=useState('')
 async function act(decision:string){if(busy)return
  if(decision==='suspend'&&!confirm('Suspend this campaign? It will leave the marketplace.'))return
  setBusy(decision)
  const r=await fetch('/api/admin/report-review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,decision})})
  if(r.ok)window.location.reload();else{setBusy('');alert('Failed.')}}
 return <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
  <button className="btn secondary" disabled={!!busy} onClick={()=>act('dismiss')}>{busy==='dismiss'?<Loader/>:'Dismiss'}</button>
  <button className="btn danger" disabled={!!busy} onClick={()=>act('suspend')}>{busy==='suspend'?<Loader/>:'Suspend campaign'}</button>
 </div>
}
