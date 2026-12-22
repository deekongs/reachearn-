'use client'
import { useState } from 'react'
import Loader from './Loader'
const CHANNELS=['WhatsApp','Facebook','Instagram','TikTok','X','Telegram','YouTube','Offline']
export default function ProfileForm({p}:{p:any}){
 const [f,setF]=useState({displayName:p?.displayName||'',phone:p?.phone||'',city:p?.city||'',bio:p?.bio||'',idType:p?.idType||'NIN',idNumber:''})
 const [channels,setChannels]=useState<string[]>(p?.channels||[]);const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false)
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);setMsg('')
  const r=await fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,channels})})
  const d=await r.json().catch(()=>({}));setBusy(false);setMsg(r.ok?'Profile saved.':d.error||'Failed.')}
 return <form className="form" style={{maxWidth:560}} onSubmit={submit}><h1 style={{marginTop:0}}>Your profile</h1>
  <label>Email<input className="input" value={p?.email||''} readOnly disabled/></label><p className="help">Email cannot be changed here. Your phone below is the one from registration; edit only if it has changed.</p>
  <label>Full name<input className="input" value={f.displayName} onChange={e=>setF({...f,displayName:e.target.value})}/></label>
  <label>Phone<input className="input" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/></label>
  <label>City<input className="input" value={f.city} onChange={e=>setF({...f,city:e.target.value})}/></label>
  <label>Bio<textarea className="input" rows={3} value={f.bio} onChange={e=>setF({...f,bio:e.target.value})}/></label>
  <p><b>Channels you promote on</b></p>
  <div style={{display:'flex',flexWrap:'wrap',gap:12,marginBottom:16}}>{CHANNELS.map(c=><label key={c} style={{fontWeight:400}}><input type="checkbox" checked={channels.includes(c)} onChange={e=>setChannels(e.target.checked?[...channels,c]:channels.filter(x=>x!==c))}/> {c}</label>)}</div>
  <label>Government ID type<select className="input" value={f.idType} onChange={e=>setF({...f,idType:e.target.value})}>
   <option>NIN</option><option>BVN</option><option>Driver licence</option><option>International passport</option><option>Voter card</option></select></label>
  <label>Full ID number<input className="input" inputMode="numeric" placeholder={p?.idLast4?'Saved, ending in '+p.idLast4+' — enter again only to change it':'Enter all 11 digits for NIN'} value={f.idNumber} onChange={e=>setF({...f,idNumber:e.target.value})}/></label>
  <p className="help">We never store your full ID number. It is converted to a secure code used only to prevent duplicate accounts. Only the last 4 digits are shown.</p>
  {msg&&<p>{msg}</p>}
  <button className="btn" disabled={busy} style={{width:'100%'}}>{busy?<><Loader/> Saving...</>:'Save profile'}</button></form>
}
