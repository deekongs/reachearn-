
'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function CampaignActions({id,status}:{id:string,status:string}){
 const [busy,setBusy]=useState('')
 async function act(action:string){
  if(busy)return
  if(action==='delete'&&!confirm('Delete this campaign permanently? This cannot be undone.'))return
  setBusy(action)
  const r=await fetch('/api/campaigns',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,action})})
  const d=await r.json().catch(()=>({}))
  if(r.ok)window.location.reload()
  else{setBusy('');if(String(d.error||'').includes('/advertiser/activate')){window.location.href='/advertiser/activate';return}alert(d.error||'Failed.')}
 }
 const editable=['DRAFT','REJECTED','INFO_REQUESTED'].includes(status)
 return <div className="campaign-actions">
  {editable&&<a className="btn" href={'/campaigns/'+id+'/edit'}>{status==='DRAFT'?'Continue editing':'Edit and resubmit'}</a>}
  {editable&&<button className="btn secondary" disabled={!!busy} onClick={()=>act('submit')}>{busy==='submit'?<Loader/>:'Submit for review'}</button>}
  {status==='APPROVED'&&<a className="btn secondary" href={'/marketplace/'+id}>View live</a>}
  {['DRAFT','REJECTED'].includes(status)&&<button className="btn danger" disabled={!!busy} onClick={()=>act('delete')}>{busy==='delete'?<Loader/>:'Delete'}</button>}
 </div>
}
