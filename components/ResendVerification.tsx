'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function ResendVerification(){
 const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('')
 async function send(){if(busy)return;setBusy(true)
  const r=await fetch('/api/auth/resend-verification',{method:'POST'})
  const d=await r.json().catch(()=>({}));setBusy(false)
  setMsg(r.ok?(d.sent?'Verification email sent. Check your inbox and spam folder.':'Email service is not configured yet. Contact admin.'):(d.error||'Failed.'))}
 return <span><button className="btn" disabled={busy} onClick={send}>{busy?<><Loader/> Sending...</>:'Resend verification email'}</button>{msg&&<p>{msg}</p>}</span>
}
