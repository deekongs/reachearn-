'use client'
import { useState } from 'react'
export default function AdvertiserForm(){
 const [f,setF]=useState<any>({});const [msg,setMsg]=useState('');const [done,setDone]=useState(false)
 async function submit(e:React.FormEvent){e.preventDefault();setMsg('')
  const r=await fetch('/api/advertiser/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)})
  const d=await r.json().catch(()=>({}));if(r.ok)setDone(true);else setMsg(d.error||'Failed.')}
 if(done)return <main className="wrap"><div className="card"><h1>Application submitted</h1><p className="muted">We will review it and notify you on your dashboard.</p><a className="btn" href="/dashboard">Go to dashboard</a></div></main>
 const inp=(k:string,label:string,req=false)=><label key={k}>{label}<input className="input" required={req} value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})}/></label>
 return <form className="form" style={{maxWidth:640}} onSubmit={submit}><h1 style={{marginTop:0}}>Advertiser application</h1>
  {inp('businessName','Business name',true)}{inp('category','Business category',true)}{inp('contactName','Contact person',true)}
  {inp('email','Business email',true)}{inp('phone','Phone',true)}{inp('website','Website or social link')}
  {inp('address','Business address')}{inp('registrationDetails','CAC / registration details')}
  <label>About your business<textarea className="input" rows={4} required value={f.description||''} onChange={e=>setF({...f,description:e.target.value})}/></label>
  {inp('intendedCategories','Campaign categories you intend to run')}
  {msg&&<p className="err">{msg}</p>}<button className="btn" style={{width:'100%'}}>Submit application</button></form>
}
