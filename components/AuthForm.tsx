'use client'
import { useState } from 'react'
export default function AuthForm({mode}:{mode:'login'|'register'}){
 const [f,setF]=useState({displayName:'',phone:'',email:'',password:''});const [err,setErr]=useState('');const [busy,setBusy]=useState(false)
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setErr('')
  const r=await fetch('/api/auth/'+mode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)})
  const d=await r.json().catch(()=>({}));setBusy(false)
  if(!r.ok){setErr(d.error||'Something went wrong.');return}
  window.location.href='/dashboard'}
 const inp={width:'100%',padding:'12px',margin:'6px 0 14px',border:'1px solid #ccc',borderRadius:8} as React.CSSProperties
 return <form onSubmit={submit} style={{maxWidth:420,margin:'40px auto',padding:24,fontFamily:'system-ui'}}>
  <h1>{mode==='register'?'Create your ReachEarn account':'Welcome back'}</h1>
  {mode==='register'&&<><label>Full name<input style={inp} required value={f.displayName} onChange={e=>setF({...f,displayName:e.target.value})}/></label>
  <label>Phone<input style={inp} required value={f.phone} onChange={e=>setF({...f,phone:e.target.value})} placeholder="0803..."/></label></>}
  <label>Email<input style={inp} type="email" required value={f.email} onChange={e=>setF({...f,email:e.target.value})}/></label>
  <label>Password<input style={inp} type="password" required minLength={8} value={f.password} onChange={e=>setF({...f,password:e.target.value})}/></label>
  {err&&<p style={{color:'crimson'}}>{err}</p>}
  <button disabled={busy} style={{width:'100%',padding:13,border:0,borderRadius:8,background:'#0a7a42',color:'#fff',fontWeight:700}}>{busy?'Please wait...':mode==='register'?'Register':'Log in'}</button>
  <p>{mode==='register'?<>Already registered? <a href="/login">Log in</a></>:<>New here? <a href="/register">Register</a></>}</p>
 </form>
}
