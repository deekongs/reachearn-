
'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function CampaignReviewButtons({id}:{id:string}){
 const [busy,setBusy]=useState('');const [asking,setAsking]=useState(false);const [note,setNote]=useState('')
 async function act(decision:string){if(busy)return
  if(decision==='INFO_REQUESTED'&&!asking){setAsking(true);return}
  if(decision==='INFO_REQUESTED'&&note.trim().length<5){alert('Write what information you need.');return}
  setBusy(decision)
  const r=await fetch('/api/admin/campaign-review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,decision,note})})
  if(r.ok)window.location.reload();else{setBusy('');alert('Action failed.')}}
 if(asking)return <span style={{display:'block',minWidth:220}}><textarea className="input" rows={3} placeholder="What information do you need?" value={note} onChange={e=>setNote(e.target.value)}/>
  <span style={{display:'flex',gap:6}}><button className="btn" disabled={!!busy} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act('INFO_REQUESTED')}>{busy?<Loader/>:'Send request'}</button>
  <button className="btn secondary" style={{padding:'7px 12px',fontSize:13}} onClick={()=>setAsking(false)}>Cancel</button></span></span>
 const btn=(d:string,label:string,primary=false)=><button key={d} disabled={!!busy} className={primary?'btn':'btn secondary'} style={{padding:'7px 12px',fontSize:13}} onClick={()=>act(d)}>{busy===d?<Loader/>:label}</button>
 return <span style={{display:'flex',gap:6,flexWrap:'wrap'}}>{btn('APPROVED','Approve',true)}{btn('REJECTED','Reject')}{btn('INFO_REQUESTED','Request info')}{btn('PAUSED','Pause')}</span>
}
