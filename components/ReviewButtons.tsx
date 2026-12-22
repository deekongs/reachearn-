'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function ReviewButtons({kind,id,options}:{kind:string,id:string,options:string[]}){
 const [busy,setBusy]=useState('')
 async function act(decision:string){if(busy)return;setBusy(decision)
  const r=await fetch('/api/admin/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id,decision})})
  if(r.ok)window.location.reload();else{setBusy('');alert('Action failed.')}}
 return <span style={{display:'flex',gap:6,flexWrap:'wrap'}}>{options.map(o=><button key={o} disabled={!!busy} className="btn secondary" style={{padding:'6px 10px',fontSize:12}} onClick={()=>act(o)}>{busy===o?<Loader/>:o.replace('_',' ')}</button>)}</span>
}
