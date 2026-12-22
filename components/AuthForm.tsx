'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function AuthForm({mode}:{mode:'login'|'register'}){
 const [f,setF]=useState({displayName:'',phone:'',email:'',password:''});const [err,setErr]=useState('');const [busy,setBusy]=useState(false)
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);setErr('')
  const r=await fetch('/api/auth/'+mode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)})
  const d=await r.json().catch(()=>({}))
  if(!r.ok){setBusy(false);setErr(d.error||'Something went wrong.');return}
  window.location.href='/dashboard'}
 return <form className="form" onSubmit={submit}>
  <h1 style={{marginTop:0}}>{mode==='register'?'Create your account':'Welcome back'}</h1>
  {mode==='register'&&<><label>Full name<input className="input" required value={f.displayName} onChange={e=>setF({...f,displayName:e.target.value})}/></label>
  <label>Phone<input className="input" required value={f.phone} onChange={e=>setF({...f,phone:e.target.value})} placeholder="0803..."/></label></>}
  <label>Email<input className="input" type="email" required value={f.email} onChange={e=>setF({...f,email:e.target.value})}/></label>
  <label>Password<input className="input" type="password" required minLength={8} value={f.password} onChange={e=>setF({...f,password:e.target.value})}/></label>
  {err&&<p className="err">{err}</p>}
  <button className="btn" disabled={busy} style={{width:'100%'}}>{busy?<><Loader/> {mode==='register'?'Creating account...':'Logging in...'}</>:mode==='register'?'Register':'Log in'}</button>
  <p className="muted">{mode==='register'?<>Already registered? <a href="/login">Log in</a></>:<>New here? <a href="/register">Register</a></>}</p>
 </form>
}
