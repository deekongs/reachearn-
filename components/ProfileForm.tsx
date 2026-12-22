'use client'
import { useState } from 'react'
const CHANNELS=['WhatsApp','Facebook','Instagram','TikTok','X','Telegram','YouTube','Offline']
export default function ProfileForm({p}:{p:any}){
 const [f,setF]=useState({displayName:p?.displayName||'',phone:p?.phone||'',city:p?.city||'',bio:p?.bio||'',idType:p?.idType||'',idLast4:p?.idLast4||''})
 const [channels,setChannels]=useState<string[]>(p?.channels||[]);const [msg,setMsg]=useState('')
 async function submit(e:React.FormEvent){e.preventDefault();setMsg('')
  const r=await fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,channels})})
  const d=await r.json().catch(()=>({}));setMsg(r.ok?'Profile saved.':d.error||'Failed.')}
 const inp=(k:string,label:string,ph='')=><label key={k}>{label}<input className="input" placeholder={ph} value={(f as any)[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></label>
 return <form className="form" style={{maxWidth:560}} onSubmit={submit}><h1 style={{marginTop:0}}>Your profile</h1>
  {inp('displayName','Full name')}{inp('phone','Phone')}{inp('city','City')}
  <label>Bio<textarea className="input" rows={3} value={f.bio} onChange={e=>setF({...f,bio:e.target.value})}/></label>
  <p><b>Channels you promote on</b></p>
  <div style={{display:'flex',flexWrap:'wrap',gap:12,marginBottom:16}}>{CHANNELS.map(c=><label key={c} style={{fontWeight:400}}><input type="checkbox" checked={channels.includes(c)} onChange={e=>setChannels(e.target.checked?[...channels,c]:channels.filter(x=>x!==c))}/> {c}</label>)}</div>
  {inp('idType','Government ID type','NIN, BVN, Driver licence...')}{inp('idLast4','ID last 4 digits only')}
  {msg&&<p>{msg}</p>}<button className="btn" style={{width:'100%'}}>Save profile</button></form>
}
