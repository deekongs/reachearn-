
'use client'
import { useState } from 'react'
import Loader from './Loader'
export default function SubmitCompletion({campaignId}:{campaignId:string}){
 const [linkUrl,setLinkUrl]=useState('');const [note,setNote]=useState('')
 const [imageData,setImageData]=useState('');const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('');const [ok,setOk]=useState(false)
 function pick(file:File){
  const img=new Image();const url=URL.createObjectURL(file)
  img.onload=()=>{const scale=Math.min(1,1200/img.width);const c=document.createElement('canvas')
   c.width=img.width*scale;c.height=img.height*scale
   c.getContext('2d')?.drawImage(img,0,0,c.width,c.height)
   setImageData(c.toDataURL('image/jpeg',0.82));URL.revokeObjectURL(url)}
  img.src=url}
 async function send(){if(busy)return;setBusy(true);setMsg('')
  const r=await fetch('/api/submissions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({campaignId,linkUrl,imageData,note})})
  const d=await r.json().catch(()=>({}));setBusy(false);setOk(r.ok)
  if(r.ok){
 setMsg('Submission sent for review. Redirecting to your submission record...')
 setTimeout(()=>{window.location.href='/dashboard?section=submissions'},1200)
}else if(r.status===409){
 setOk(true)
 setMsg('You have already submitted this campaign. Redirecting to your submission record...')
 setTimeout(()=>{window.location.href='/dashboard?section=submissions'},1200)
}else{
 setMsg(d.error||'Failed.')
}}
 return <section className="pf-card" style={{marginTop:20}}>
  <h2>✅ Submit completion</h2>
  <p className="muted">Paste the link to your post, upload a screenshot, or both. Supported links: Facebook, X, YouTube, LinkedIn, TikTok, Audiomack, WhatsApp, Telegram, Instagram.</p>
  <label>Post link<input className="input" placeholder="https://..." value={linkUrl} onChange={e=>setLinkUrl(e.target.value)}/></label>
  <label>Screenshot image<input className="input" type="file" accept="image/*" onChange={e=>e.target.files?.[0]&&pick(e.target.files[0])}/></label>
  {imageData&&<img src={imageData} alt="Evidence preview" style={{maxWidth:'100%',maxHeight:320,borderRadius:14,marginBottom:14}}/>}
  <label>Note (optional)<textarea className="input" rows={2} placeholder="Anything the reviewer should know" value={note} onChange={e=>setNote(e.target.value)}/></label>
  {msg&&<p className={ok?'pf-ok':'err'}>{msg}</p>}
  <button className="btn big" disabled={busy} onClick={send}>{busy?<><Loader/> Submitting...</>:'Submit for review'}</button>
 </section>
}
