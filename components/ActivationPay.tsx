'use client'
import { useState } from 'react'
import Loader from './Loader'
declare global { interface Window { PaystackPop: any } }
export default function ActivationPay(){
 const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('')
 async function pay(){
  if(busy)return;setBusy(true);setMsg('')
  const r=await fetch('/api/payments/activation/initialize',{method:'POST'})
  const d=await r.json().catch(()=>({}))
  if(!r.ok){setBusy(false);setMsg(d.error||'Could not start payment.');return}
  const verify=async()=>{
   const v=await fetch('/api/payments/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({reference:d.reference})})
   if(v.ok){window.location.href='/campaigns/new';return}
   setBusy(false);setMsg('Payment received but not confirmed yet. Refresh this page in a minute.')
  }
  const open=()=>{
   const popup=new window.PaystackPop()
   popup.resumeTransaction(d.accessCode,{onSuccess:verify,onCancel:()=>{setBusy(false);setMsg('Payment cancelled.')}})
  }
  if(window.PaystackPop){open();return}
  const s=document.createElement('script');s.src='https://js.paystack.co/v2/inline.js'
  s.onload=open;s.onerror=()=>{setBusy(false);setMsg('Could not load Paystack. Check your connection.')}
  document.body.appendChild(s)
 }
 return <div>
  {msg&&<p className="err">{msg}</p>}
  <button className="btn big" disabled={busy} onClick={pay}>{busy?<Loader/>:'Pay ₦1,000 with Paystack'}</button>
 </div>
}
