
'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function JoinButton({campaignId,joinedCode}:{campaignId:string,joinedCode?:string}){
 const [busy,setBusy]=useState(false);const [code,setCode]=useState(joinedCode||'');const [msg,setMsg]=useState('')
 async function join(){if(busy)return;setBusy(true);setMsg('')
  const r=await fetch('/api/campaigns/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({campaignId})})
  const d=await r.json().catch(()=>({}));setBusy(false)
  if(r.ok)setCode(d.referralCode);else setMsg(d.error||'Failed.')}
 if(code)return <p><span className="badge">JOINED</span> Referral code: <b>{code}</b></p>
 return <span><button className="btn" disabled={busy} onClick={join}>{busy?<><Loader/> Joining...</>:'Join campaign'}</button>{msg&&<p className="err">{msg}</p>}</span>
}
