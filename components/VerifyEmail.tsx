'use client'
import { useEffect,useState } from 'react'
import Loader from './Loader'
export default function VerifyEmail({token}:{token:string}){
 const [state,setState]=useState<'working'|'ok'|'err'>('working');const [msg,setMsg]=useState('')
 useEffect(()=>{fetch('/api/auth/verify-email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})})
  .then(async r=>{const d=await r.json().catch(()=>({}));if(r.ok)setState('ok');else{setState('err');setMsg(d.error||'Verification failed.')}})},[token])
 return <main className="wrap"><div className="card" style={{maxWidth:520,margin:'40px auto',textAlign:'center'}}>
  {state==='working'&&<><p><Loader/></p><h1>Verifying your email...</h1></>}
  {state==='ok'&&<><h1>Email verified</h1><p className="muted">Your account is fully active.</p><p><a className="btn" href="/dashboard">Go to dashboard</a></p></>}
  {state==='err'&&<><h1>Verification failed</h1><p className="err">{msg}</p><p><a className="btn" href="/dashboard">Go to dashboard</a></p></>}
 </div></main>
}
