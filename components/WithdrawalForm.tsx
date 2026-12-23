'use client'
import { useState } from 'react'
import Loader from './Loader'
const BANKS=['Access Bank','Citibank','Ecobank','Fidelity Bank','First Bank','First City Monument Bank','Globus Bank','Guaranty Trust Bank','Heritage Bank','Jaiz Bank','Keystone Bank','Kuda Bank','Moniepoint','Opay','PalmPay','Polaris Bank','Providus Bank','Stanbic IBTC','Standard Chartered','Sterling Bank','SunTrust Bank','Titan Trust Bank','Union Bank','United Bank for Africa','Unity Bank','Wema Bank','Zenith Bank']
export default function WithdrawalForm({balance,bank}:{balance:number,bank:any}){
 const [f,setF]=useState({amountNgn:'2100',bankName:bank?.bankName||'',accountNumber:bank?.accountNumber||'',accountName:bank?.accountName||''})
 const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('')
 const amount=Number(f.amountNgn)||0
 async function submit(e:any){e.preventDefault();if(busy)return;setBusy(true);setMsg('')
  const r=await fetch('/api/wallet/withdraw',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)})
  const d=await r.json().catch(()=>({}))
  if(r.ok){window.location.reload();return}
  setBusy(false);setMsg(d.error||'Withdrawal failed.')}
 return <form className="form" onSubmit={submit} style={{display:'flex',flexDirection:'column',gap:14}}>
  <h3 style={{margin:0}}>Request withdrawal</h3>
  <label>Amount (₦)<input className="input" type="number" min={2100} max={balance} value={f.amountNgn} onChange={e=>setF({...f,amountNgn:e.target.value})}/></label>
  <label>Bank<select className="input" value={f.bankName} onChange={e=>setF({...f,bankName:e.target.value})} required>
   <option value="">Select your bank</option>{BANKS.map(b=><option key={b}>{b}</option>)}</select></label>
  <label>Account number<input className="input" inputMode="numeric" maxLength={10} placeholder="10 digits" value={f.accountNumber} onChange={e=>setF({...f,accountNumber:e.target.value.replace(/\D/g,'')})}/></label>
  <label>Account name<input className="input" placeholder="Name on the bank account" value={f.accountName} onChange={e=>setF({...f,accountName:e.target.value})}/></label>
  <div className="qualify">
   <div>Withdrawal amount: <b>₦{amount.toLocaleString()}</b></div>
   <div>Fee: <b>₦100</b></div>
   <div>You will receive: <b>₦{Math.max(0,amount-100).toLocaleString()}</b></div>
  </div>
  {msg&&<p className="err">{msg}</p>}
  <button className="btn" disabled={busy||amount<2100||amount>balance}>{busy?<Loader/>:'Request withdrawal'}</button>
  <p className="muted" style={{margin:0,fontSize:13}}>Minimum ₦2,100. ID verification is required. One pending withdrawal at a time.</p>
 </form>
}
