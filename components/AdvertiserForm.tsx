'use client'
import { useState } from 'react'
import Loader from './Loader'
import { BUSINESS_CATEGORIES, CAMPAIGN_CATEGORIES } from '@/lib/categories'
export default function AdvertiserForm(){
 const [f,setF]=useState<any>({category:'',intendedCategories:''});const [msg,setMsg]=useState('');const [done,setDone]=useState(false);const [busy,setBusy]=useState(false)
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);setMsg('')
  const r=await fetch('/api/advertiser/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)})
  const d=await r.json().catch(()=>({}));setBusy(false);if(r.ok)setDone(true);else setMsg(d.error||'Failed.')}
 if(done)return <main className="wrap"><div className="card"><h1>Application submitted</h1><p className="muted">We will review it and notify you on your dashboard.</p><p><a className="btn" href="/dashboard">Go to dashboard</a></p></div></main>
 const inp=(k:string,label:string,req=false,help='')=><div key={k}><label>{label}<input className="input" required={req} value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})}/></label>{help&&<p className="help">{help}</p>}</div>
 return <form className="form" style={{maxWidth:640}} onSubmit={submit}><h1 style={{marginTop:0}}>Advertiser application</h1>
  {inp('businessName','Business name',true)}
  <label>Business category<select className="input" required value={f.category} onChange={e=>setF({...f,category:e.target.value})}>
   <option value="" disabled>Choose a category</option>{BUSINESS_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
  {inp('contactName','Contact person',true,'The person we will speak with about this application and future campaigns.')}
  {inp('email','Business email',true)}{inp('phone','Phone',true)}{inp('website','Website or social link')}
  {inp('address','Business address')}{inp('registrationDetails','CAC / registration details')}
  <label>About your business<textarea className="input" rows={4} required value={f.description||''} onChange={e=>setF({...f,description:e.target.value})}/></label>
  <label>Campaign category you intend to run<select className="input" required value={f.intendedCategories} onChange={e=>setF({...f,intendedCategories:e.target.value})}>
   <option value="" disabled>Choose a campaign category</option>{CAMPAIGN_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
  {msg&&<p className="err">{msg}</p>}
  <button className="btn" disabled={busy} style={{width:'100%'}}>{busy?<><Loader/> Submitting...</>:'Submit application'}</button></form>
}
