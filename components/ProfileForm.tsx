
'use client'
import { useState } from 'react'
import Loader from './Loader'
const CHANNELS:[string,string][]=[['WhatsApp','💬'],['Facebook','👍'],['Instagram','📸'],['TikTok','🎵'],['X','𝕏'],['Telegram','✈️'],['YouTube','▶️'],['Offline','🤝']]
export default function ProfileForm({p}:{p:any}){
 const [f,setF]=useState({displayName:p?.displayName||'',phone:p?.phone||'',city:p?.city||'',bio:p?.bio||'',idType:p?.idType||'NIN',idNumber:''})
 const [channels,setChannels]=useState<string[]>(p?.channels||[]);const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);const [ok,setOk]=useState(false)
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);setMsg('')
  const r=await fetch('/api/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...f,channels})})
  const d=await r.json().catch(()=>({}));setBusy(false);setOk(r.ok);setMsg(r.ok?'Profile saved successfully.':d.error||'Failed.')
  if(r.ok)setTimeout(()=>{window.location.href='/dashboard'},900)}
 const toggle=(c:string)=>setChannels(channels.includes(c)?channels.filter(x=>x!==c):[...channels,c])
 return <form className="pf" onSubmit={submit}>
  <section className="pf-card">
   <h2>👤 Personal details</h2><p className="muted">How advertisers and members see you on ReachEarn.</p>
   <div className="pf-grid">
    <label>Full name<input className="input" value={f.displayName} onChange={e=>setF({...f,displayName:e.target.value})}/></label>
    <label>Phone<input className="input" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/></label>
    <label>City<input className="input" placeholder="e.g. Lagos" value={f.city} onChange={e=>setF({...f,city:e.target.value})}/></label>
    <label>Email<input className="input" value={p?.email||''} disabled/></label>
   </div>
   <label>Bio<textarea className="input" rows={3} placeholder="Tell advertisers about your audience and reach..." value={f.bio} onChange={e=>setF({...f,bio:e.target.value})}/></label>
  </section>
  <section className="pf-card">
   <h2>📣 Promotion channels</h2><p className="muted">Tap every channel you can promote campaigns on. Advertisers filter by this.</p>
   <div className="chip-row">{CHANNELS.map(([c,icon])=>
    <button type="button" key={c} className={'chip'+(channels.includes(c)?' on':'')} onClick={()=>toggle(c)}>{icon} {c}{channels.includes(c)?' ✓':''}</button>)}</div>
  </section>
  <section className="pf-card">
   <h2>🪪 Identity</h2><p className="muted">Required for withdrawals and higher-value campaigns.</p>
   <div className="pf-grid">
    <label>Government ID type<select className="input" value={f.idType} onChange={e=>setF({...f,idType:e.target.value})}>
     <option>NIN</option><option>BVN</option><option>Driver licence</option><option>International passport</option><option>Voter card</option></select></label>
    <label>Full ID number<input className="input" inputMode="numeric" placeholder={p?.idLast4?'Saved, ending in '+p.idLast4+' — enter only to change':'Enter all 11 digits for NIN'} value={f.idNumber} onChange={e=>setF({...f,idNumber:e.target.value})}/></label>
   </div>
   <p className="help">🔒 We never store your full ID number. It is converted to a secure code used only to prevent duplicate accounts. Only the last 4 digits are shown.</p>
  </section>
  {msg&&<p className={ok?'pf-ok':'err'}>{msg}</p>}
  <button className="btn big pf-save" disabled={busy}>{busy?<><Loader/> Saving...</>:'Save profile'}</button>
 </form>
}
